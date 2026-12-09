import { Alert } from "../relevo";
import type { Modulo } from "../modulos";

export default function EmConstrucao({ modulo }: { modulo: Modulo }) {
  return (
    <div>
      <header className="tela-topo">
        <div>
          <h1 className="display">{modulo.nome}</h1>
          <p className="ink-muted">{modulo.paraQueServe}</p>
        </div>
      </header>
      <Alert tone="info" title="Esta tela ainda vai ser construída">
        Por enquanto, use o programa antigo para {modulo.nome.toLowerCase()}.
      </Alert>
    </div>
  );
}
