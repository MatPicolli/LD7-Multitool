import { useCallback, useEffect, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { AJUSTES, GRUPOS, INICIO, TODOS, porId, type Modulo, type ModuloId } from "./modulos";
import { pendenciasInicio, type Inicio as DadosInicio } from "./api";
import BarraTitulo from "./BarraTitulo";
import Inicio from "./telas/Inicio";
import Ajustes from "./telas/Ajustes";
import EmConstrucao from "./telas/EmConstrucao";
import "./App.css";

export type EstadoInicio = { tipo: "verificando" } | { tipo: "pronto"; dados: DadosInicio } | { tipo: "erro"; mensagem: string };

export default function App() {
  const [ativo, setAtivo] = useState<ModuloId>("inicio");
  // Cada módulo é criado uma vez e guarda o estado ao trocar de tela (ESPECIFICACAO-UX.md, 3.1).
  const [visitados, setVisitados] = useState<Set<ModuloId>>(() => new Set(["inicio"]));
  const [inicio, setInicio] = useState<EstadoInicio>({ tipo: "verificando" });

  const abrir = useCallback((id: ModuloId) => {
    setAtivo(id);
    setVisitados((v) => (v.has(id) ? v : new Set(v).add(id)));
  }, []);

  const verificar = useCallback(() => {
    setInicio({ tipo: "verificando" });
    pendenciasInicio()
      .then((dados) => setInicio({ tipo: "pronto", dados }))
      .catch((e) => setInicio({ tipo: "erro", mensagem: String(e) }));
  }, []);

  useEffect(verificar, [verificar]);

  useEffect(() => {
    const m = porId(ativo);
    getCurrentWindow().setTitle(m.id === "inicio" ? "LD7 Multitool" : `${m.nome} — LD7`).catch(() => {});
  }, [ativo]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.ctrlKey && !e.altKey && !e.shiftKey) {
        const m = TODOS.find((x) => x.tecla === e.key);
        if (m) { e.preventDefault(); abrir(m.id); }
      } else if (e.key === "F5") {
        e.preventDefault();
        verificar();
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [abrir, verificar]);

  const contagem = (id: ModuloId) => (inicio.tipo === "pronto" ? inicio.dados.pendencias.filter((p) => p.modulo === id).length : 0);

  const item = (m: Modulo) => {
    const n = contagem(m.id);
    const atual = m.id === ativo;
    return (
      <li key={m.id}>
        <button
          type="button"
          className={"menu-item" + (atual ? " is-atual" : "")}
          aria-current={atual ? "page" : undefined}
          aria-keyshortcuts={m.atalho.replace("Ctrl+,", "Control+Comma").replace("Ctrl+", "Control+")}
          title={m.atalho}
          onClick={() => abrir(m.id)}
        >
          <span>{m.nome}</span>
          {n > 0 && (
            <span className="menu-contagem" aria-label={`${n} ${n === 1 ? "pendência" : "pendências"}`}>
              {n}
            </span>
          )}
        </button>
      </li>
    );
  };

  return (
    <div className="janela">
    <BarraTitulo titulo="LD7 Multitool" />
    <div className="casco">
      <nav className="menu" aria-label="Módulos">
        <ul className="menu-lista">{item(INICIO)}</ul>
        {GRUPOS.map((g) => (
          <section key={g.nome} aria-labelledby={`grupo-${g.nome}`}>
            <h2 id={`grupo-${g.nome}`} className="menu-grupo">{g.nome}</h2>
            <ul className="menu-lista">{g.modulos.map(item)}</ul>
          </section>
        ))}
        <ul className="menu-lista menu-rodape">{item(AJUSTES)}</ul>
      </nav>

      <main className="conteudo">
        {TODOS.filter((m) => visitados.has(m.id)).map((m) => (
          <div key={m.id} hidden={m.id !== ativo} className="tela">
            {m.id === "inicio" ? (
              <Inicio estado={inicio} verificar={verificar} abrir={abrir} />
            ) : m.id === "ajustes" ? (
              <Ajustes />
            ) : (
              <EmConstrucao modulo={m} />
            )}
          </div>
        ))}
      </main>
    </div>
    </div>
  );
}
