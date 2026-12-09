use std::path::PathBuf;

use rusqlite::{Connection, OpenFlags, OptionalExtension};

/// Onde fica o `dados.db`.
/// - `LD7_DADOS` (variável de ambiente) vence tudo;
/// - em desenvolvimento, `app/dev-data/dados.db` (uma CÓPIA, nunca o banco em uso);
/// - no programa instalado, ao lado do executável — o programa continua portátil.
pub fn caminho_banco() -> PathBuf {
    if let Ok(p) = std::env::var("LD7_DADOS") {
        return PathBuf::from(p);
    }
    if cfg!(debug_assertions) {
        return PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../dev-data/dados.db");
    }
    std::env::current_exe()
        .ok()
        .and_then(|e| e.parent().map(|d| d.join("dados.db")))
        .unwrap_or_else(|| PathBuf::from("dados.db"))
}

#[tauri::command]
pub fn caminho_dados() -> String {
    caminho_banco().display().to_string()
}

/// shortcut: abre só para leitura enquanto o programa novo não grava nada;
/// trocar por leitura/escrita + migrações quando o primeiro módulo salvar dados.
pub fn abrir() -> Result<Connection, String> {
    let caminho = caminho_banco();
    if !caminho.exists() {
        return Err(format!(
            "Não encontrei os dados do programa em {}. Copie o dados.db para essa pasta.",
            caminho.display()
        ));
    }
    Connection::open_with_flags(&caminho, OpenFlags::SQLITE_OPEN_READ_ONLY)
        .map_err(|e| format!("Não consegui abrir os dados do programa ({}): {e}", caminho.display()))
}

pub fn config(con: &Connection, chave: &str) -> String {
    con.query_row("SELECT valor FROM configuracoes WHERE chave = ?1", [chave], |r| r.get::<_, String>(0))
        .optional()
        .ok()
        .flatten()
        .unwrap_or_default()
}
