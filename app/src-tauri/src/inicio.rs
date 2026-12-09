//! Tela "Início": o que precisa de atenção hoje (ESPECIFICACAO-UX.md, 3.2).
//! Cada pendência só existe se tiver quantidade > 0; o módulo sem nenhuma aparece "Em dia" na tela.

use std::{path::Path, str::FromStr};

use chrono::{Duration, Local, NaiveDate};
use rusqlite::Connection;
use rust_decimal::{Decimal, RoundingStrategy};
use serde::Serialize;

use crate::db;

#[derive(Serialize, Debug, PartialEq)]
pub struct Pendencia {
    /// Módulo que o botão abre: "boletos", "despesas", "comissoes", "notas-compra", "enviar-notas", "ajustes".
    pub modulo: &'static str,
    pub frase: String,
    pub valor: Option<String>,
    /// "perigo" (já passou do prazo) ou "aviso" (precisa de atenção logo).
    pub tom: &'static str,
    pub acao: &'static str,
}

#[derive(Serialize)]
pub struct Inicio {
    pub pendencias: Vec<Pendencia>,
    /// Problemas ao verificar algo (ex.: tabela que não existe num banco antigo). Não impedem o resto.
    pub falhas: Vec<String>,
}

#[tauri::command]
pub async fn pendencias_inicio() -> Result<Inicio, String> {
    tauri::async_runtime::spawn_blocking(|| {
        let con = db::abrir()?;
        Ok(calcular(&con, Local::now().date_naive()))
    })
    .await
    .map_err(|e| format!("A verificação parou no meio: {e}"))?
}

pub fn calcular(con: &Connection, hoje: NaiveDate) -> Inicio {
    let mut p = Vec::new();
    let mut falhas = Vec::new();
    let d = |dias: i64| (hoje + Duration::days(dias)).format("%Y-%m-%d").to_string();
    let h = d(0);

    // Boletos — estado: 0 Aberto, 1 Pago, 2 Cancelado, 3 Protestado (Boleto.cs).
    let mut boletos = |frase: &dyn Fn(i64) -> String, tom, sql: &str, params: &[&str]| {
        match somar(con, sql, params) {
            Ok((n, total)) if n > 0 => p.push(Pendencia { modulo: "boletos", frase: frase(n), valor: Some(reais(total)), tom, acao: "Ver boletos" }),
            Ok(_) => {}
            Err(e) => falhas.push(format!("Boletos: {e}")),
        }
    };
    boletos(&|n| format!("{n} {} vencido{}", plural(n, "boleto", "boletos"), s(n)), "perigo",
        "SELECT valor FROM boletos WHERE estado = 0 AND validade < ?1", &[&h]);
    let ate = (hoje + Duration::days(2)).format("%d/%m").to_string();
    boletos(&|n| format!("{n} {} até {ate}", plural(n, "vence", "vencem")), "aviso",
        "SELECT valor FROM boletos WHERE estado = 0 AND validade BETWEEN ?1 AND ?2", &[&h, &d(2)]);
    boletos(&|n| format!("{n} {}", plural(n, "boleto protestado", "boletos protestados")), "aviso",
        "SELECT valor FROM boletos WHERE estado = 3", &[]);

    // Despesas — situação: 0 Aberto, 1 Pago, 2 Cancelado (Despesa.cs). Qualquer conta, não só a última do item.
    for (sql, params, tom, frase) in [
        ("SELECT valor FROM despesas_lancamentos WHERE situacao = 0 AND vencimento < ?1", vec![h.clone()], "perigo", "vencida"),
        ("SELECT valor FROM despesas_lancamentos WHERE situacao = 0 AND vencimento BETWEEN ?1 AND ?2", vec![h.clone(), d(3)], "aviso", "vence em até 3 dias"),
    ] {
        let params: Vec<&str> = params.iter().map(String::as_str).collect();
        match somar(con, sql, &params) {
            Ok((n, total)) if n > 0 => p.push(Pendencia {
                modulo: "despesas",
                frase: if frase == "vencida" { format!("{n} {} vencida{}", plural(n, "conta", "contas"), s(n)) }
                       else { format!("{n} {} em até 3 dias", plural(n, "conta vence", "contas vencem")) },
                valor: Some(reais(total)), tom, acao: "Ver contas",
            }),
            Ok(_) => {}
            Err(e) => falhas.push(format!("Despesas: {e}")),
        }
    }

    // Comissões — comissão = valor_parcela × percentual / 100, sem arredondar por linha (CLAUDE.md).
    match comissao(con, "paga = 1 AND data_pagamento = ''", &[]) {
        Ok((n, total)) if n > 0 => p.push(Pendencia {
            modulo: "comissoes", frase: format!("A pagar ao vendedor · {n} {}", plural(n, "parcela", "parcelas")),
            valor: Some(reais(total)), tom: "aviso", acao: "Fechar mês",
        }),
        Ok(_) => {}
        Err(e) => falhas.push(format!("Comissões: {e}")),
    }
    for (filtro, params, tom, fim) in [
        ("paga = 0 AND vencimento < ?1", vec![h.clone()], "perigo", "vencida"),
        ("paga = 0 AND vencimento BETWEEN ?1 AND ?2", vec![h.clone(), d(7)], "aviso", "em 7 dias"),
    ] {
        let params: Vec<&str> = params.iter().map(String::as_str).collect();
        match comissao(con, filtro, &params) {
            Ok((n, total)) if n > 0 => p.push(Pendencia {
                modulo: "comissoes",
                frase: if fim == "vencida" { format!("{n} {} vencida{} sem receber", plural(n, "parcela", "parcelas"), s(n)) }
                       else { format!("{n} {} em 7 dias", plural(n, "parcela vence", "parcelas vencem")) },
                valor: Some(format!("comissão {}", reais(total))), tom, acao: "Ver parcelas",
            }),
            Ok(_) => {}
            Err(e) => falhas.push(format!("Comissões: {e}")),
        }
    }

    // Notas de compra — fotos no primeiro nível de "<pasta das notas>\---------- PARA SEPARAR".
    let raiz = db::config(con, "notasentrada_pasta_raiz");
    if !raiz.is_empty() {
        let pasta = Path::new(&raiz).join("---------- PARA SEPARAR");
        if let Some((n, antiga)) = fotos_para_separar(&pasta) && n > 0 {
            p.push(Pendencia {
                modulo: "notas-compra",
                frase: format!("{n} {} para separar", plural(n, "foto", "fotos")),
                valor: antiga.map(|a| format!("a mais antiga é de {}", a.format("%d/%m"))),
                tom: "aviso", acao: "Separar fotos",
            });
        }
    }

    // Avisos do programa.
    if db::config(con, "smtp_servidor").trim().is_empty() || db::config(con, "smtp_remetente").trim().is_empty() {
        p.push(Pendencia { modulo: "ajustes", frase: "O envio de e-mails ainda não foi configurado".into(), valor: None, tom: "aviso", acao: "Configurar envio" });
    }
    for (chave, nome) in [
        ("autoemail_pasta_nfe", "das notas fiscais"),
        ("autoemail_pasta_boletos", "dos boletos para enviar"),
        ("boletos_pasta_pdfs", "dos boletos para importar"),
        ("notasentrada_pasta_raiz", "das notas de compra"),
        ("despesas_pasta_downloads", "das 2ª vias de despesas"),
    ] {
        let v = db::config(con, chave);
        if !v.trim().is_empty() && !Path::new(&v).is_dir() {
            p.push(Pendencia { modulo: "ajustes", frase: format!("A pasta {nome} não está acessível"), valor: Some(v), tom: "perigo", acao: "Ver pastas" });
        }
    }

    Inicio { pendencias: p, falhas }
}

fn somar(con: &Connection, sql: &str, params: &[&str]) -> Result<(i64, Decimal), String> {
    let mut st = con.prepare(sql).map_err(|e| e.to_string())?;
    let linhas = st.query_map(rusqlite::params_from_iter(params), |r| r.get::<_, String>(0)).map_err(|e| e.to_string())?;
    let (mut n, mut total) = (0, Decimal::ZERO);
    for v in linhas {
        total += dec(&v.map_err(|e| e.to_string())?);
        n += 1;
    }
    Ok((n, total))
}

fn comissao(con: &Connection, filtro: &str, params: &[&str]) -> Result<(i64, Decimal), String> {
    let sql = format!("SELECT valor_parcela, percentual FROM comissoes WHERE {filtro}");
    let mut st = con.prepare(&sql).map_err(|e| e.to_string())?;
    let linhas = st
        .query_map(rusqlite::params_from_iter(params), |r| Ok((r.get::<_, String>(0)?, r.get::<_, String>(1)?)))
        .map_err(|e| e.to_string())?;
    let (mut n, mut total) = (0, Decimal::ZERO);
    for l in linhas {
        let (valor, pct) = l.map_err(|e| e.to_string())?;
        total += dec(&valor) * dec(&pct) / Decimal::ONE_HUNDRED;
        n += 1;
    }
    Ok((n, total))
}

/// Valores ficam no banco em texto invariante ("1325.41"), como o programa antigo grava.
fn dec(texto: &str) -> Decimal {
    Decimal::from_str(texto.trim()).unwrap_or(Decimal::ZERO)
}

fn fotos_para_separar(pasta: &Path) -> Option<(i64, Option<NaiveDate>)> {
    let mut n = 0;
    let mut antiga: Option<std::time::SystemTime> = None;
    for e in std::fs::read_dir(pasta).ok()?.flatten() {
        let caminho = e.path();
        let ext = caminho.extension().and_then(|x| x.to_str()).unwrap_or("").to_ascii_lowercase();
        if caminho.is_file() && (ext == "jpg" || ext == "jpeg") {
            n += 1;
            if let Ok(m) = e.metadata().and_then(|m| m.modified()) {
                antiga = Some(antiga.map_or(m, |a| a.min(m)));
            }
        }
    }
    Some((n, antiga.map(|t| chrono::DateTime::<Local>::from(t).date_naive())))
}

/// "R$ 1.234,56", arredondado só no fim (meio para longe do zero, como o decimal do .NET).
pub fn reais(v: Decimal) -> String {
    let v = v.round_dp_with_strategy(2, RoundingStrategy::MidpointAwayFromZero);
    let texto = format!("{:.2}", v.abs());
    let (inteiro, centavos) = texto.split_once('.').unwrap_or((&texto, "00"));
    let mut agrupado = String::new();
    for (i, c) in inteiro.chars().enumerate() {
        if i > 0 && (inteiro.len() - i) % 3 == 0 {
            agrupado.push('.');
        }
        agrupado.push(c);
    }
    format!("{}R$ {agrupado},{centavos}", if v.is_sign_negative() && !v.is_zero() { "-" } else { "" })
}

fn plural<'a>(n: i64, um: &'a str, varios: &'a str) -> &'a str { if n == 1 { um } else { varios } }
fn s(n: i64) -> &'static str { if n == 1 { "" } else { "s" } }

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn formata_reais() {
        assert_eq!(reais(Decimal::from_str("0").unwrap()), "R$ 0,00");
        assert_eq!(reais(Decimal::from_str("1325.41").unwrap()), "R$ 1.325,41");
        assert_eq!(reais(Decimal::from_str("17230.4").unwrap()), "R$ 17.230,40");
        assert_eq!(reais(Decimal::from_str("1234567.005").unwrap()), "R$ 1.234.567,01");
        assert_eq!(reais(Decimal::from_str("-12.5").unwrap()), "-R$ 12,50");
    }

    fn banco() -> Connection {
        let con = Connection::open_in_memory().unwrap();
        con.execute_batch(
            "CREATE TABLE configuracoes (chave TEXT PRIMARY KEY, valor TEXT NOT NULL);
             CREATE TABLE boletos (valor TEXT, validade TEXT, estado INTEGER);
             CREATE TABLE despesas_lancamentos (valor TEXT, vencimento TEXT, situacao INTEGER);
             CREATE TABLE comissoes (valor_parcela TEXT, percentual TEXT, paga INTEGER, data_pagamento TEXT, vencimento TEXT);",
        ).unwrap();
        con
    }

    #[test]
    fn comissao_soma_sem_arredondar_por_linha() {
        let con = banco();
        // 17.230,40 em 13 parcelas: 12 × 1.325,41 + 1.325,48 (GeradorParcelas). Comissão 10% = 1.723,04.
        for i in 0..13 {
            let v = if i == 12 { "1325.48" } else { "1325.41" };
            con.execute("INSERT INTO comissoes VALUES (?1, '10', 1, '', '2026-12-20')", [v]).unwrap();
        }
        // Linha já paga ao vendedor não entra.
        con.execute("INSERT INTO comissoes VALUES ('999', '10', 1, '2026-11-01', '2026-10-01')", []).unwrap();
        // 3 × 0,05 a 10% = 0,015 → arredondar por linha daria 0,03; somando antes dá 0,02.
        let (n, total) = comissao(&con, "paga = 1 AND data_pagamento = ''", &[]).unwrap();
        assert_eq!(n, 13);
        assert_eq!(reais(total), "R$ 1.723,04");
        for _ in 0..3 { con.execute("INSERT INTO comissoes VALUES ('0.05', '10', 0, '', '2026-12-01')", []).unwrap(); }
        let (_, t) = comissao(&con, "paga = 0", &[]).unwrap();
        assert_eq!(reais(t), "R$ 0,02");
    }

    #[test]
    fn pendencias_por_data() {
        let con = banco();
        let hoje = NaiveDate::from_ymd_opt(2026, 12, 9).unwrap();
        con.execute_batch(
            "INSERT INTO boletos VALUES ('100.00', '2026-12-08', 0), ('50.50', '2026-12-08', 0),
                                        ('10', '2026-12-11', 0), ('10', '2026-12-12', 0),
                                        ('300', '2026-01-01', 3), ('999', '2026-01-01', 1);
             INSERT INTO despesas_lancamentos VALUES ('80', '2026-12-01', 0), ('20', '2026-12-12', 0), ('5', '2026-12-01', 1);
             INSERT INTO configuracoes VALUES ('smtp_servidor', 'smtp.exemplo.com'), ('smtp_remetente', 'a@b.c');",
        ).unwrap();
        let r = calcular(&con, hoje);
        assert!(r.falhas.is_empty(), "{:?}", r.falhas);
        let f: Vec<(&str, &str, Option<&str>)> = r.pendencias.iter().map(|p| (p.modulo, p.frase.as_str(), p.valor.as_deref())).collect();
        assert_eq!(f, vec![
            ("boletos", "2 boletos vencidos", Some("R$ 150,50")),
            ("boletos", "1 vence até 11/12", Some("R$ 10,00")),
            ("boletos", "1 boleto protestado", Some("R$ 300,00")),
            ("despesas", "1 conta vencida", Some("R$ 80,00")),
            ("despesas", "1 conta vence em até 3 dias", Some("R$ 20,00")),
        ]);
    }
}
