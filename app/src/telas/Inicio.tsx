import { Alert, Badge, Button, Card, Icon } from "../relevo";
import { GRUPOS, type Modulo, type ModuloId } from "../modulos";
import type { Pendencia } from "../api";
import type { EstadoInicio } from "../App";

// Módulos que ainda não têm nenhuma verificação: não dizemos "Em dia" sem ter olhado (ESPECIFICACAO-UX.md, 3.2).
const SEM_VERIFICACAO: ModuloId[] = ["enviar-notas", "clientes"];

const hoje = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

interface Props {
  estado: EstadoInicio;
  verificar: () => void;
  abrir: (id: ModuloId) => void;
}

export default function Inicio({ estado, verificar, abrir }: Props) {
  const pend = estado.tipo === "pronto" ? estado.dados.pendencias : [];
  const avisos = pend.filter((p) => p.modulo === "ajustes");

  return (
    <div className="inicio">
      <header className="tela-topo">
        <div>
          <p className="caption">{hoje}</p>
          <h1 className="display">Início</h1>
        </div>
        <Button variant="soft" size="sm" onClick={verificar} disabled={estado.tipo === "verificando"} aria-keyshortcuts="F5">
          Verificar de novo
        </Button>
      </header>

      <div aria-live="polite">
        {estado.tipo === "verificando" && <p className="ink-muted">Verificando…</p>}
        {estado.tipo === "erro" && (
          <Alert tone="danger" title="Não consegui verificar as pendências">
            {estado.mensagem}
          </Alert>
        )}
        {estado.tipo === "pronto" && estado.dados.falhas.length > 0 && (
          <Alert tone="warning" title="Algumas verificações não funcionaram">
            {estado.dados.falhas.join(" · ")}
          </Alert>
        )}
      </div>

      {avisos.length > 0 && (
        <section className="inicio-secao" aria-labelledby="sec-avisos">
          <h2 id="sec-avisos" className="title">Avisos do programa</h2>
          <Card actions={<Button variant="soft" size="sm" icon="chevron-right" onClick={() => abrir("ajustes")}>Abrir ajustes</Button>}>
            <Linhas pendencias={avisos} />
          </Card>
        </section>
      )}

      {GRUPOS.map((g) => (
        <section key={g.nome} className="inicio-secao" aria-labelledby={`sec-${g.nome}`}>
          <h2 id={`sec-${g.nome}`} className="title">{g.nome}</h2>
          <div className="inicio-grade">
            {g.modulos.map((m) => (
              <CartaoModulo key={m.id} modulo={m} estado={estado} pendencias={pend.filter((p) => p.modulo === m.id)} abrir={abrir} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function CartaoModulo({ modulo, estado, pendencias, abrir }: { modulo: Modulo; estado: EstadoInicio; pendencias: Pendencia[]; abrir: Props["abrir"] }) {
  const semVerificacao = SEM_VERIFICACAO.includes(modulo.id);
  const perigo = pendencias.some((p) => p.tom === "perigo");
  const selo =
    estado.tipo !== "pronto" || semVerificacao ? null : pendencias.length === 0 ? (
      <Badge tone="success" icon="check">Em dia</Badge>
    ) : (
      <Badge tone={perigo ? "danger" : "warning"} icon="alert">
        {pendencias.length} {pendencias.length === 1 ? "pendência" : "pendências"}
      </Badge>
    );

  return (
    <Card
      title={modulo.nome}
      aside={selo}
      actions={
        <Button variant="soft" size="sm" icon="chevron-right" onClick={() => abrir(modulo.id)} aria-label={`${pendencias[0]?.acao ?? "Abrir"} — ${modulo.nome}`}>
          {pendencias[0]?.acao ?? "Abrir"}
        </Button>
      }
    >
      {estado.tipo === "verificando" && !semVerificacao ? (
        <p className="ink-muted">Verificando…</p>
      ) : semVerificacao ? (
        <p className="ink-muted">Ainda sem verificações automáticas.</p>
      ) : pendencias.length === 0 ? (
        <p className="ink-muted">Nada pendente.</p>
      ) : (
        <Linhas pendencias={pendencias} />
      )}
    </Card>
  );
}

function Linhas({ pendencias }: { pendencias: Pendencia[] }) {
  return (
    <ul className="pendencias">
      {pendencias.map((p, i) => (
        <li key={i} className={"pendencia pendencia-" + p.tom}>
          <Icon name="alert" label={p.tom === "perigo" ? "Atrasado" : "Atenção"} />
          <span className="pendencia-frase">{p.frase}</span>
          {p.valor && <span className="pendencia-valor">{p.valor}</span>}
        </li>
      ))}
    </ul>
  );
}
