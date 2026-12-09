import { useEffect, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Icon } from "./relevo";

// Barra de título própria (a do Windows foi desligada em tauri.conf.json: "decorations": false).
// Arrastar e duplo clique (maximizar) vêm do atributo data-tauri-drag-region.
export default function BarraTitulo({ titulo }: { titulo: string }) {
  const [janela] = useState(getCurrentWindow);
  const [maximizada, setMaximizada] = useState(false);

  useEffect(() => {
    const atualizar = () => janela.isMaximized().then(setMaximizada).catch(() => {});
    atualizar();
    const parar = janela.onResized(atualizar);
    return () => { parar.then((f) => f()); };
  }, [janela]);

  return (
    <header className="barra-titulo" data-tauri-drag-region>
      <span className="barra-titulo-nome" data-tauri-drag-region>{titulo}</span>
      <div className="barra-titulo-botoes">
        <button type="button" className="barra-btn" aria-label="Minimizar" title="Minimizar" onClick={() => janela.minimize()}>
          <Icon name="minus" />
        </button>
        <button type="button" className="barra-btn" aria-label={maximizada ? "Restaurar" : "Maximizar"} title={maximizada ? "Restaurar" : "Maximizar"} onClick={() => janela.toggleMaximize()}>
          {maximizada ? <IconeRestaurar /> : <IconeMaximizar />}
        </button>
        <button type="button" className="barra-btn barra-btn-fechar" aria-label="Fechar" title="Fechar" onClick={() => janela.close()}>
          <Icon name="x" />
        </button>
      </div>
    </header>
  );
}

// O Relevo não tem ícones de janela; estes seguem o mesmo traço (24×24, 2px, pontas redondas).
const traco = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const IconeMaximizar = () => (
  <svg className="rv-icon" width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="5.5" width="13" height="13" rx="2.5" {...traco} /></svg>
);
const IconeRestaurar = () => (
  <svg className="rv-icon" width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="4.5" y="8.5" width="11" height="11" rx="2.5" {...traco} />
    <path d="M8.5 5.5h7.5a3 3 0 0 1 3 3V16" {...traco} />
  </svg>
);
