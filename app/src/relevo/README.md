Relevo é um sistema *soft UI*: controles que parecem moldados no próprio fundo, iluminados de cima à esquerda, com um único destaque — o gradiente laranja → vermelho no tema Claro, ciano → azul no tema Escuro — e superfícies escuras em azul-noite para o que precisa se destacar. Calmo, tátil e direto.

## Princípios

- **O relevo separa, não a cor.** Controles usam `surface` sobre `bg`, quase o mesmo tom; quem desenha o limite é `shadow-raised`. Por isso deixe pelo menos `space-6` entre controles vizinhos — a sombra precisa de ar.
- **Um acento por vez.** O gradiente de ação aparece no que a tela existe para fazer (Entrar, Cadastrar). Todo o resto é neutro e em relevo.
- **Pressionar afunda.** `:active` e "ligado" trocam o relevo por `shadow-pressed` ou acendem o ícone em `accent`. Nada pula, nada brilha.
- **Escuro para dados e listas.** Busca, menus abertos e listas de dados usam `night` e `charcoal`, criando contraste forte no meio da tela clara.

## Conteúdo e voz

- Rótulos de 1 a 2 palavras, verbo primeiro: "Entrar", "Baixar", "Saiba mais". Em português, só a primeira letra maiúscula; o kit original em inglês usa Title Case ("Log In", "Sign Up", "Read More").
- Metadados em CAIXA ALTA pequena com o estilo `caption`: "NEW YORK, USA", "22 JUNE", "FAVORITE".
- Números grandes, leves e com unidade separada por espaço: "$ 18k", "32 Km", "75%".
- Setas comunicam direção: `chevron-right` em "Saiba mais", `chevrons-right` em "Leia mais", `download`/`upload` à direita do rótulo.
- Sem emoji, sem pontos de exclamação.

## Temas

- **Claro** (o primeiro, padrão): cinza-claro, destaque quente (laranja → vermelho), superfícies `night` e `charcoal` para contraste.
- **Escuro (ciano)**: fundo azul-marinho profundo; o destaque vira ciano → azul (`brand-*`, `action-*`, `accent`, `focus-ring`). Erro continua vermelho (`danger`) e sucesso passa a verde, para nenhum dos dois se confundir com o destaque.
- Os mesmos nomes de token valem nos dois temas: escreva `var(--accent)`, nunca a cor, e a troca de tema é automática (`data-theme="light"` ou `"dark"` no `<html>`).

## Cor

- Página em `bg`; controles em `surface`; campos em `field` com contorno `field-line`.
- Texto em `ink`; secundário, placeholders e ícones neutros em `ink-muted`.
- **Dois gradientes, dois usos.** O gradiente da marca (`brand-start` → `brand-end`, 90°) é só decorativo e para dados — blocos, arco do StatCard, ProgressBar, ilustrações. O gradiente de ação (`action-start` → `action-end`, 90°) é o que leva texto: botão primário, Select, teclas cheias, marcadores. No Claro ele é um tom mais fechado que o laranja da marca para que o rótulo `on-action` (branco) leia a 4.5:1; no Escuro o ciano é claro e o rótulo é escuro. Escreva sempre `linear-gradient(90deg, var(--action-start), var(--action-end))`.
- Destaque para texto, ícones ativos e seleção é `accent`; `brand-end` é para preenchimentos (Slider, ProgressBar, marcas do Dial). `accent-soft` é o fundo suave atrás de texto `accent`.
- **Status:** cada um tem um par cor + fundo suave — `success`/`success-soft` (verde-azulado no Claro, verde no Escuro), `warning`/`warning-soft` (âmbar), `danger-text`/`danger-soft` (vermelho). Botões de recusa usam `danger` com rótulo `on-danger`. Sempre com ícone ou palavra: no Claro, vermelho de erro e destaque são vizinhos demais para que só a cor diga "perigo".
- Superfícies escuras: `night` (busca, menu aberto) e `charcoal` (ListCard), com texto `on-night` e secundário `night-muted`.
- O tema Escuro troca o fundo por azul-noite; as cores de ação clareiam e o rótulo `on-action` passa a ser escuro. Nunca escreva branco literal sobre ação.

## Tipografia

- Uma família, `sans` (Montserrat, via Google Fonts: pesos 400, 500, 600). Carregue com `https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap`.
- Pesos leves: `body` 400 para texto; `label` 500 para botões e opções; `metric` 400 para números grandes. 600 só nas iniciais dos marcadores e valores de lista.
- `display` uma vez por tela; `title` e `heading` para seções e cards; `caption` em caixa alta para metadados.

## Espaço, forma e sombra

- Grade de 4px: `space-1` … `space-12`. Padding de cards e botões `space-6`; campos `space-4` na horizontal.
- Formas arredondadas: botões, busca, sliders, toggles, Tabs, Badge e Stepper em `radius-full`; botões de mídia, ações circulares, Radio e Avatar são círculos; Checkbox `radius-xs`; campos e Alert `radius-md`; Select e teclas `radius-lg`; cards e BottomNav `radius-xl`.
- Alturas de controle vêm de `size`: `control-sm` (40px), `control-md` (52px), `control-lg` (56px); `icon-button` 64px; `round-action` 120px.
- `shadow-raised` para controles grandes, `shadow-raised-sm` para os pequenos e para o botão primário, `shadow-pressed` para pressionado e trilhos, `shadow-float` para as superfícies escuras. Não invente sombras novas nem misture com bordas grossas.

## Estados e foco

- Hover: botões primários clareiam 5% (`filter: brightness(1.05)`); controles neutros escurecem o ícone para `ink`.
- Pressionado/ativo: `shadow-pressed`, ou ícone em `accent` com `aria-pressed="true"`.
- Foco de teclado: `focus-ring` (2px da cor do fundo + 2px sólidos de `accent`, vermelho no Claro e ciano no Escuro), somado ao relevo: `box-shadow: var(--focus-ring), var(--shadow-raised)`. Nunca remova o foco sem colocar o anel.
- Desabilitado: opacidade 0.5, cursor `not-allowed`, sem sombra de hover.

## Acessibilidade

- Todo texto atinge 4.5:1 sobre os fundos que sua nota cita, nos dois temas; ícones e contornos de campo, 3:1.
- O relevo sozinho fica abaixo de 3:1 contra o fundo — é a natureza do estilo. Compense com rótulo, ícone ou contorno: botões suaves têm texto, campos usam `field-line`, botões de ícone têm `aria-label`.
- O arco do StatCard e o preenchimento da ProgressBar são decorativos; o número em texto é quem informa.
- Checkbox e RadioGroup usam inputs nativos escondidos visualmente; Tabs seguem o padrão `tablist` com setas; Alert de aviso e erro é anunciado como `role="alert"`.

## Iconografia

- Use `Relevo.Icon` (24×24, traço de 2px com pontas redondas, ou glifo cheio), que herda `currentColor`. Os mesmos ícones estão em SVG no grupo de ativos **Icons**, com tinta `#2b2a40`.
- Mídia (play, pause, stop, rewind, forward, back), navegação (chevrons, home, user, bell, heart, settings), transferência (download, upload), status (pin, star, lock, power, check, x, info, alert) e auxiliares (music, moon, dot, search, plus, minus).
- Ícones neutros em `ink-muted`; ativos em `accent`. Tamanho: metade do diâmetro do botão redondo que os contém.
- Os ícones foram desenhados para este sistema a partir da imagem de referência; não há logotipo — escreva o nome do produto em `heading` ou `title`.

## Componentes

Os componentes ficam em `components/bundle.js` como `window.Relevo` e precisam de React 18 na página e de `components/bundle.css`.

- **Ações:** `Button` (primary, soft, danger), `IconButton` (mídia), `KeyTile` (CH+, VOL), `RoundAction` (GPS, Favorito, Cadeado).
- **Formulários:** `TextField`, `SearchField`, `Select`, `Checkbox`, `RadioGroup`, `Toggle`, `Stepper`, `Slider` (vertical), `Dial`.
- **Navegação:** `Tabs` (controle segmentado), `BottomNav`.
- **Superfícies:** `Card`, `Avatar`.
- **Dados:** `ListCard` (lista escura com marcadores), `StatCard` (anel + métrica), `ProgressBar`.
- **Status:** `Badge`, `Alert`.
- **Exemplo:** `Showcase` monta um painel de casa conectada só com estas peças — use como referência de composição e de espaçamento.

## Composição

- Uma tela tem um protagonista em relevo grande (`Dial`, `StatCard`) e o resto em controles menores ao redor.
- Agrupe controles relacionados num `Card`; separe grupos com `space-8` e seções com `space-12`.
- Superfícies escuras (`ListCard`, `SearchField`) no máximo uma ou duas por tela, para que continuem chamando atenção.
- Em telas móveis: cabeçalho com `Avatar` e saudação, `Tabs` logo abaixo, conteúdo em uma coluna, `BottomNav` fixa na base.
