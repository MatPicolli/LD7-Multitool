# LD7 Multitool — versão Tauri (em construção)

Reescrita do LD7 Multitool em **Tauri 2 + Rust** (backend) e **React + TypeScript** (tela), com o design system **Relevo**.
O comportamento de cada tela segue [`../docs/ESPECIFICACAO-UX.md`](../docs/ESPECIFICACAO-UX.md) — leia antes de mexer.
O programa C# (`../src/LD7Multitool`) continua no repositório como referência das regras até ser substituído.

## Rodar

Pré-requisitos (Windows): Rust, Node.js, Build Tools do Visual Studio (C++) e WebView2.

```powershell
npm install
npm run tauri dev
```

Em desenvolvimento o programa lê **`app/dev-data/dados.db`** — uma CÓPIA do banco, nunca o arquivo em uso.
Copie o `dados.db` do programa antigo para lá (a pasta está no `.gitignore`: tem dados de clientes).
Para usar outro arquivo, defina a variável `LD7_DADOS` com o caminho.
No programa gerado (`npm run tauri build`), o `dados.db` fica ao lado do executável, como no antigo.

Testes do backend:

```powershell
cd src-tauri; cargo test
```

## Onde fica cada coisa

| Caminho | O que é |
|---|---|
| `src/relevo/` | Design system Relevo: `bundle.js`/`bundle.css` copiados do artifact (sem o `@import` do Google Fonts: o app funciona offline, a fonte Montserrat vem do pacote `@fontsource/montserrat`), `tokens.css` gerado do `tokens.json`, tipos em `types.d.ts` |
| `src/modulos.ts` | Menu: módulos, grupos (Lojão da 7 / MILITARI) e atalhos Ctrl+0…6 |
| `src/telas/` | Telas. Por enquanto: Início, Ajustes (onde estão os dados) e o aviso "ainda vai ser construída" dos módulos |
| `src-tauri/src/db.rs` | Caminho e abertura do `dados.db` (por enquanto **só leitura**) |
| `src-tauri/src/inicio.rs` | Pendências da tela Início (regras da especificação, 3.2), com testes |

## Estado

Pronto: casco (menu, atalhos, título da janela, lembrar tamanho/posição), tela Início lendo o banco real
(boletos vencidos/vencendo/protestados, contas de despesa vencidas/vencendo, comissão a pagar ao vendedor,
parcelas vencidas/vencendo, fotos para separar, envio de e-mail não configurado, pastas fora do ar).

Falta: os seis módulos, o resto das pendências do Início, a primeira execução, gravação no banco (migrações, Lixeira).
