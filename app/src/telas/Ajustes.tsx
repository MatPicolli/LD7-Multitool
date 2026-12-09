import { useEffect, useState } from "react";
import { Card } from "../relevo";
import { caminhoDados } from "../api";
import { AJUSTES } from "../modulos";

export default function Ajustes() {
  const [caminho, setCaminho] = useState("…");
  useEffect(() => { caminhoDados().then(setCaminho).catch((e) => setCaminho(String(e))); }, []);

  return (
    <div>
      <header className="tela-topo">
        <div>
          <h1 className="display">Ajustes</h1>
          <p className="ink-muted">{AJUSTES.paraQueServe}</p>
        </div>
      </header>
      <Card title="Onde estão os dados" subtitle="Todos os cadastros ficam neste arquivo. Copiar a pasta do programa leva tudo junto.">
        <p className="caminho">{caminho}</p>
      </Card>
    </div>
  );
}
