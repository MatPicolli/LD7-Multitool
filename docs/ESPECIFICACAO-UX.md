# LD7 Multitool — Especificação de experiência (reescrita em Tauri)

Versão 1 · 09/12/2026 · Base: código atual em C# WinForms, auditorias por módulo, crítica de regras e crítica de linguagem.

Este documento diz o que cada tela faz, com que palavras, em quantos passos e o que não pode se perder. Ele vem **antes** do desenho visual (Relevo). Não trata de cores nem de layout fino.

Convenções deste documento:

- Evidência no formato `src/LD7Multitool/<caminho>:<linha>`, relativa à pasta raiz do código-fonte.
- Rótulos de tela entre aspas simples: 'Enviar nota'.
- "Passos" = ações do usuário (clicar, digitar um campo, escolher, fechar uma caixa). Conferir com os olhos não conta como passo.
- O capítulo 8 registra as decisões do dono (09/12/2026). Não há perguntas em aberto.
- Nenhuma funcionalidade existente é removida. Quando algo some de um lugar, o texto diz para onde vai.

---

## 1. Resumo

**Para quem.** Funcionários de escritório do Lojão da 7 e da MILITARI, não técnicos, em português do Brasil, usando mouse e teclado no Windows. Público deste documento: o dono do programa e quem for implementar.

**O que muda:**

1. **O programa abre numa tela 'Início'** com as pendências do dia das duas empresas (boletos vencendo, contas que faltam, fotos para separar, comissão a pagar ao vendedor) e uma lista 'Para começar' na primeira vez. Hoje é preciso abrir os seis módulos para descobrir o que precisa de atenção (`src/LD7Multitool/MainForm.cs:87-88`).
2. **Nada importante fica escondido.** Tudo o que hoje só existe no clique-direito, no duplo clique, no botão direito ou atrás da engrenagem '⚙' passa a ter botão visível com texto. O clique-direito continua como atalho com o mesmo conjunto de ações.
3. **Situação sempre com palavra e ícone.** Vencido, falta a conta, recebido, inativo deixam de ser só cor de texto.
4. **Configuração técnica vira assistente.** SMTP, IMAP, porta, SSL, máscara de arquivo, roteiro JSON e DPAPI saem da frente: o usuário informa e-mail e senha, escolhe uma pasta ou um arquivo de exemplo, e o programa deduz o resto. O técnico fica em 'Avançado', fechado.
5. **Menos risco de erro.** Enter deixa de salvar formulário pela metade; confirmações dizem o que se perde e têm foco em 'Voltar'; ações reversíveis ganham 'Desfazer'; o programa avisa antes de mandar o PDF de outro cliente, de juntar duas notas diferentes ou de lançar a mesma venda duas vezes.
6. **Mensagens em português simples**, com o que aconteceu, se algo foi perdido e o que fazer. O texto técnico fica em 'Ver detalhes' e num arquivo de registro.
7. **Um vocabulário só.** 'Salvar' (não Gravar), 'Situação' (não Estado/Status), 'A receber/Recebido' para dinheiro que entra, 'A pagar/Paga' para o que sai, 'Excluir' só para apagar, 'Tirar' para retirar de uma lista.
8. **Acessível por teclado e leitor de tela**: todo controle com nome, rótulo ligado ao campo, foco previsível, sem informação só por cor, sem emoji.

**Números das auditorias:** 359 atritos (80 de gravidade alta, 161 média, 118 baixa). Ver capítulo 7 e apêndice.

---

## 2. Princípios de experiência

| # | Princípio | Regra concreta |
|---|-----------|----------------|
| P1 | A tarefa do dia vem primeiro | Cada tela tem um único botão de destaque, para a tarefa mais frequente. O cadastro raro vira botão comum. |
| P2 | Nada só no mouse, nada só no clique-direito | Toda ação tem botão com texto, alcançável por Tab. Clique-direito e Shift+F10 repetem o mesmo conjunto. |
| P3 | Nada só por cor | Situação = ícone + palavra. A cor reforça. Nenhuma mensagem diz "linhas em vermelho". |
| P4 | Enter não surpreende | Enter avança de campo e pula linha em texto longo. Salvar é 'Salvar', Ctrl+S ou F8. Enter numa linha de lista faz a ação principal da tela. |
| P5 | Ver antes de agir | Enviar, mover, importar e gravar em lote mostram antes o que vai acontecer, consultando o estado real (nota já existe, NF repetida, quantos arquivos casam). |
| P6 | Reversível não pergunta, irreversível explica | Marcar recebido, desativar, guardar nota: grava e oferece 'Desfazer'. Enviar, registrar fechamento, esvaziar a Lixeira: confirmação com o que se perde e foco em 'Voltar'. Excluir: confirmação curta que diz o que vai para a Lixeira (5.18). |
| P7 | Nunca perder o que foi digitado | E-mail digitado e não "adicionado" é incluído ao salvar/enviar. Configuração que falta no meio da tarefa é pedida ali mesmo, sem fechar a tela. Fechar com alterações pergunta. |
| P8 | Técnico fica no 'Avançado' | Servidor, porta, segurança, máscara com *, roteiro JSON, dias de busca: escondidos por padrão, preenchidos sozinhos quando possível. Os valores continuam editáveis. |
| P9 | Não preencher sozinho o que define dinheiro ou destino | Data da nota, primeiro vencimento e data de pagamento não vêm com "hoje" escondido. Data de pagamento em Comissões continua opcional e vazia no 'Marcar recebida'. |
| P10 | Uma palavra por conceito | Glossário do capítulo 4 vale para todo o programa. Plural de verdade, sem "(s)". Sem exclamação, sem emoji, sem caixa alta para ênfase. |
| P11 | Estado vazio explica e oferece a saída | Diferenciar: nunca usado, filtro sem resultado, tudo em dia, configuração faltando, recurso fora do ar. Nunca uma grade vazia com "R$ 0,00". |
| P12 | Erro conhecido é traduzido | Senha recusada, sem internet, tempo esgotado, arquivo em uso, pasta fora do ar, disco cheio, .xls antigo, CSV com ';' têm frase própria e um botão de saída. |
| P13 | Senha ilegível é pendência, não dado vazio | Se uma senha salva não abre neste computador, o programa diz isso e pede de novo. Salvar outra coisa nunca apaga a senha guardada. |
| P14 | Regras de negócio são intocáveis | As listas "Regras que não podem mudar" de cada módulo valem mais que qualquer proposta deste documento. |

---

## 3. Mapa do programa

### 3.1 Navegação

```
Menu lateral (sempre visível)
  Início                                   Ctrl+0
  LOJÃO DA 7
    Enviar notas      (hoje: Auto-Email)   Ctrl+1   [contagem de pendências]
    Boletos                                Ctrl+2
    Despesas                               Ctrl+4
    Notas de compra   (hoje: Notas de Entrada) Ctrl+5
  MILITARI
    Clientes                               Ctrl+3
    Comissões                              Ctrl+6
  Ajustes                                  Ctrl+vírgula
  Ajuda                                    F1
```

Regras:

- A ordem e as categorias dos módulos continuam as de hoje (`src/LD7Multitool/MainForm.cs:58-85`, `:106-115`): grupos pela menor Ordem; dentro do grupo, por Ordem e depois Nome. Os atalhos Ctrl+N seguem a Ordem do módulo.
- Os módulos passam a se chamar 'Enviar notas' (hoje 'Auto-Email') e 'Notas de compra' (hoje 'Notas de Entrada') (decidido).
- Item ativo: barra lateral + negrito + estado "atual" para leitor de tela (hoje só cor, `src/LD7Multitool/MainForm.cs:140-147`). Sem espaços na frente do nome (`:121`).
- Ao lado do nome, número de pendências do módulo com palavra na dica ("12 fotos para separar").
- Título da janela segue o módulo: 'Boletos — LD7'.
- Cada módulo é criado uma vez e guarda o estado ao trocar de tela (regra atual, `src/LD7Multitool/MainForm.cs:149-157`). Se houver trabalho em andamento (nota com páginas marcadas, envio aberto), o menu mostra "em andamento".
- O programa lembra o último tamanho/posição da janela. Abre sempre no 'Início', sem opção para mudar (decidido).

### 3.2 Tela 'Início'

Objetivo: em 5 segundos, saber o que precisa ser feito hoje e ir direto para lá.

Estrutura:

1. **Para começar** (só enquanto houver configuração faltando; some quando tudo estiver Feito, pode ser reaberto em Ajustes).
2. **Avisos do programa** (senhas para digitar de novo, pastas fora do ar, dados trazidos de versão anterior).
3. **Lojão da 7** — cartões de Boletos, Despesas, Notas de compra, Enviar notas.
4. **MILITARI** — cartões de Comissões e Clientes.

Cada cartão: ícone + número + frase + valor quando houver + um botão que abre o módulo **já filtrado**. Cartão sem pendência mostra 'Em dia' (ícone de concluído), não some, para o usuário saber que foi verificado. A leitura de pastas e do banco acontece em segundo plano; enquanto isso o cartão diz 'Verificando'.

#### Pendências e regra de detecção

Regras derivadas do código atual. Onde a regra exige dado que hoje não existe, está marcado **[requer dado novo]**.

| Cartão | Texto exemplo | Regra de detecção | Botão |
|--------|---------------|-------------------|-------|
| Boletos vencidos | 'Boletos vencidos: 3 · R$ 1.200,00' | estado = 0 (Aberto) e vencimento < hoje (`src/LD7Multitool/Modulos/Boletos/Boleto.cs:48`) | 'Ver' (filtro Vencidos) |
| Boletos vencendo | 'Vencem até 11/12: 2 · R$ 800,00' | estado = 0 e hoje ≤ vencimento ≤ hoje + 2 dias. Separado dos vencidos (hoje `AlertaVencimento` inclui os vencidos, `Boleto.cs:51-52`) | 'Ver' |
| Boletos protestados | 'Protestados: 1 · R$ 300,00' | estado = 3 | 'Ver' |
| PDFs de boleto novos | 'Há 4 PDFs de boleto para importar' | *.pdf no nível principal de `boletos_pasta_pdfs` cujo caminho não está em `boletos.caminho_arquivo` (comparação sem maiúsculas) (`src/LD7Multitool/Modulos/Boletos/ImportarBoletosForm.cs:30-34`). Após a coluna `pagina` (ver 6.2), conta páginas não importadas só se o usuário pediu 'Reimportar páginas que faltam' | 'Importar PDFs' |
| Boletos para conferir | '2 boletos precisam de conferência' | valor = 0, ou nome igual ao nome do arquivo (leitura falhou, `LeitorBoletoPdf.cs:85-91`), ou vencimento marcado como "não lido" **[requer dado novo: marcar na importação quais campos vieram da leitura]** | 'Conferir' |
| Boletos sem PDF | '1 boleto a receber sem PDF' | estado ∈ {0,3} e (caminho_arquivo vazio ou arquivo inexistente) | 'Ver' |
| Boletos sem nota | '5 boletos sem nota fiscal ligada' | nfe_referente preenchido e caminho_nfe vazio (`VinculadorNfe.cs:123`) | 'Procurar notas' |
| Boleto vencendo não enviado | '2 boletos vencendo ainda não enviados' | **[requer dado novo: "enviado em" no boleto]** | 'Ver' |
| Despesas vencidas | 'Contas vencidas: 2 · R$ 380,00' | **qualquer** conta com situação Aberto e vencimento < hoje, não só a última de cada item (`Despesa.cs:184-185`) | 'Ver' |
| Despesas vencendo | 'Vencem em até 3 dias: 3' | situação Aberto e vencimento ≤ hoje + 3 (`Despesa.cs:187-188`, regra hoje sem uso) | 'Ver' |
| Contas que faltam | 'Faltam 4 contas deste mês' | item ativo sem conta, ou cuja última conta tem competência (ou mês do vencimento, se vazia) anterior ao mês atual (`DespesasControl.cs:288-301`). Ver pergunta Q-D1 sobre a regra do dia 10 | 'Ver' |
| Contas para completar | '1 conta sem valor para completar' | conta vinda da busca com valor 0 e sem linha digitável (chave `arquivo:`, `email:`) (`ColetorPasta.cs:105-111`) | 'Completar' |
| Busca automática parada | '3 itens não estão sendo buscados' | item ativo, método ≠ Nenhum, `MotivoIndisponivel` não nulo (`ColetorPasta.cs:21-31`, `ColetorEmail.cs:33-43`, `ColetorHttp.cs:46-49`) | 'Corrigir' |
| Erro na última busca | '2 itens falharam na última busca' | **[requer dado novo: guardar data e resultado da última busca por item]** | 'Ver' |
| Fotos para separar | '12 fotos para separar · a mais antiga é de 02/12' | *.jpg/*.jpeg (sem maiúsculas) no nível principal de `<pasta das notas>\---------- PARA SEPARAR` (`ServicoSeparacao.cs:28-38`); idade pela data de modificação | 'Separar' |
| Fotos com defeito | '1 foto não abre' | miniatura falhou (`NotasEntradaControl.cs:352-372`) | 'Ver' |
| Notas não enviadas | '5 notas novas ainda não enviadas' | PDF na pasta de notas com `Cliente-{código}` de contato cadastrado, criado depois do último envio registrado para esse contato **[requer dado novo: histórico com contato e nomes dos anexos]** | 'Ver' |
| PDFs sem contato | '3 códigos com PDF e sem contato cadastrado' | código extraído de `Cliente-NNNN` nas pastas sem correspondente em `cadastros_email.codigo` | 'Cadastrar contato' |
| Envios que falharam | '1 envio falhou' | **[requer dado novo: registrar falhas no histórico]**; mostrar as que não tiveram reenvio com sucesso | 'Ver' |
| Contatos com mesmo código | '2 contatos com o código 5551' | dois ou mais `cadastros_email` com o mesmo código (sem espaços) | 'Ver' |
| Comissão a pagar ao vendedor | 'R$ 2.614,16 a pagar ao vendedor · 14 parcelas' | paga = 1 e data_pagamento nula, sobre **todas** as parcelas (não as filtradas), soma de valor_parcela × percentual / 100 sem arredondar por linha (`ComissoesControl.cs:418`) | 'Fechar mês' |
| Fechamento atrasado | 'Último fechamento cobriu até 07/09/2026' | maior vencimento entre parcelas com data_pagamento há mais de 35 dias e existir paga = 1 sem data (Q-C7) | 'Fechar mês' |
| Parcelas vencidas | 'Parcelas vencidas: 6 · comissão R$ 412,30' | paga = 0 e vencimento < hoje (`Comissao.cs:50`) | 'Ver' |
| Parcelas vencendo | 'Vencem em 7 dias: 4' | paga = 0 e hoje ≤ vencimento ≤ hoje + 7 (regra nova; 7 dias decidido) | 'Ver' |
| Recebidas esquecidas | '3 parcelas recebidas de meses anteriores sem pagar o vendedor' | paga = 1, data nula e vencimento < "de" do período sugerido (`FechamentoComissoes.cs:43`) | 'Fechar mês' |
| Representantes incompletos | '3 representantes sem e-mail nem telefone' | e-mail e os dois telefones vazios (`ImportarClientesForm.cs:237`) | 'Ver' |
| CPF/CNPJ em dobro | '2 CNPJs cadastrados em dobro' | dois clientes com os mesmos dígitos em cpf ou cnpj (mesma comparação de `ClienteRepository.BuscarPorDocumento`) | 'Ver' |
| Clientes com cadastro incompleto | condicional, só se o dono confirmar obrigatoriedade (Q-CL2) | ativo e (documento do tipo vazio, ou cep/uf/cidade vazios) | 'Ver' |
| Conta de envio não configurada | 'Envio de e-mail não configurado' | `smtp_servidor` ou `smtp_remetente` vazio (`ConfigSmtp.cs:27-28`). Afeta Enviar notas e Boletos | 'Configurar envio' |
| Senhas para digitar de novo | 'Senhas salvas em outro computador: 12 itens e o e-mail' | `smtp_senha` não vazia e decifragem falha (`ConfigSmtp.cs:76-84`); valores com prefixo `dpapi:` que não abrem (`Core/Segredo.cs:41-57`) em itens de despesa e na senha IMAP | 'Revisar' |
| Pasta fora do ar | 'A pasta das notas fiscais não está acessível' | chave de pasta preenchida e diretório inexistente: `autoemail_pasta_nfe`, `autoemail_pasta_boletos`, `boletos_pasta_pdfs`, `notasentrada_pasta_raiz`, `despesas_pasta_downloads` | 'Tentar de novo' / 'Escolher pasta' |
| Dados trazidos | 'Seus dados da versão anterior foram trazidos (02/03/2026)' — uma vez | a abertura copiou `%AppData%\LD7Multitool\dados.db` (`Database.cs:33-34`) | 'Entendi' |

Visibilidade por empresa: todo computador mostra as duas empresas (decidido, Q-G3). Nada de esconder blocos.

### 3.3 Primeira execução

Sequência na primeira abertura:

1. **Banco.** Se não existe `dados.db` ao lado do programa mas existe em `%AppData%\LD7Multitool`, perguntar antes de copiar: 'Encontramos dados de uma versão anterior (última alteração em 02/03/2026). Usar esses dados?' ['Usar dados anteriores'] ['Começar do zero']. Hoje a cópia é silenciosa (`src/LD7Multitool/Core/Database.cs:30-34`). O original continua lá (regra atual).
2. **Gravação.** Se a pasta do programa não aceita gravação ou o banco está bloqueado: 'O programa precisa gravar os dados na pasta onde está. Mova a pasta do programa para Documentos ou para a Área de Trabalho.' ['Tentar de novo'] ['Abrir pasta']. Hoje o programa cai (`src/LD7Multitool/Program.cs:10-12`).
3. **Início** com 'Para começar', por empresa, cada item com 'Feito' ou 'Falta' (ícone + palavra) e botão que abre o assistente certo:

   Lojão da 7
   - Conta de envio (e-mail e senha) — assistente 'Configurar envio'
   - Pasta das notas fiscais (PDFs dos clientes) — 'Escolher pasta'
   - Pasta dos boletos — 'Escolher pasta' (uma só, usada para enviar e para importar; decidido, Q-G1)
   - Pasta das notas de compra — 'Escolher pasta' (cria a pasta de fotos novas num clique)
   - Despesas: pasta onde você salva as 2ª vias (sugere Downloads) e e-mail das contas (opcional, 'Pular')
   - Primeiro contato de e-mail — 'Cadastrar contato'

   MILITARI
   - Trazer comissões da planilha — 'Importar planilha'
   - Trazer clientes do sistema antigo — 'Importar clientes'

4. Tudo pode ser pulado e retomado. Configuração que falta no meio de uma tarefa é pedida ali e a tarefa continua.
5. **Banco vindo de outro computador**: 'As senhas foram salvas em outro computador. 12 itens e o e-mail precisam da senha de novo.' ['Revisar'] — lista com campo de senha por item.

### 3.4 Ajustes

Hoje cada módulo tem uma '⚙' só com ícone, com conteúdos de natureza diferente (configuração, importação, ação de dados). Proposta: uma tela 'Ajustes' geral e, em cada módulo, um botão 'Ajustes' (ícone + texto) que abre a seção certa. Ações de dados (importar, procurar notas) saem dos Ajustes e vão para o menu 'Mais' da lista e para o estado vazio.

| Seção | Simples (visível) | Avançado (fechado) |
|-------|-------------------|--------------------|
| E-mail › Conta de envio (notas e boletos) | Seu e-mail; Senha (com 'Mostrar'); estado 'Configurado / Não configurado'; 'Testar e salvar'; 'Salvar sem testar' | Servidor, Porta, Segurança (STARTTLS/SSL), Login diferente do e-mail (vazio = sem autenticação) |
| E-mail › E-mail das contas (Despesas) | Seu e-mail; Senha (com 'Mostrar'); 'Testar e salvar' | Servidor IMAP, Porta (993), SSL na conexão / STARTTLS |
| Pastas | Pasta das notas fiscais ('Usada em: Enviar notas, Boletos'); Boletos para enviar; Boletos para importar; Pasta das notas de compra; Pasta das 2ª vias (Despesas). Cada uma com caminho só leitura, 'Escolher pasta', 'Abrir pasta' e contagem do que foi encontrado | — |
| Textos dos e-mails | Texto da nota fiscal; Texto do boleto. Assunto + Mensagem com botões 'Inserir ...', prévia com dado real, 'Restaurar texto padrão' | — |
| Avisos | Boletos: avisar com 2 dias; Despesas: 3 dias; Comissões: 7 dias (se aprovado) | — |
| Comissões | Comissão padrão: 10% ('Vendas já lançadas mantêm o percentual de quando foram lançadas') | — |
| Impressão | Linhas para preencher à mão (50); título padrão 'NOVA MILITARI' | Pasta onde os PDFs são salvos |
| Despesas | — | Olhar arquivos e e-mails dos últimos [60] dias (7 a 730) |
| Programa | — | Onde estão os dados ('Abrir pasta'); arquivo de registro de erros |

Regras de Ajustes:

- Gravação automática por campo nos itens simples (sem 'Salvar'/'Fechar' que descarta em silêncio — hoje `src/LD7Multitool/Modulos/Comissoes/ComissoesConfigForm.cs:79-97`). Exceção: conta de e-mail, que usa 'Testar e salvar' / 'Salvar sem testar'.
- Pasta preenchida precisa existir; pasta vazia é aceita (regra atual, `AutoEmailConfigForm.cs:238-249`, `BoletosConfigForm.cs:177-193`).
- Senha: o campo mostra 'Senha guardada' quando há senha e ela abre; 'Senha salva em outro computador. Digite de novo' quando não abre. A senha só muda se o usuário digitar uma nova.

---

## 4. Glossário e verbos padrão

### 4.1 Glossário

| Termo hoje | Termo novo | Dica (quando houver) |
|------------|------------|----------------------|
| Gravar, Gravar (F8), Salvar parcelas, Usar estes dados | Salvar | Ctrl+S; F8 continua valendo |
| Cancelar (fechar janela) | Voltar | Esc |
| + Novo, + Nova venda, + Lançar conta, Novo item... | Cadastrar \<coisa\> (cadastros) / Lançar \<coisa\> (movimentos com dinheiro) | sem '+' |
| Inserindo / Editando | título com o registro: '0492 · ACME LTDA' | — |
| Excluir / Apagar / Remover | Excluir (apaga do programa) / Tirar (retira de uma lista em montagem) | Tirar nunca apaga arquivo nem cadastro |
| Estado, Status, Status da comissão, Mostrar | Situação | sempre com ícone e palavra. "Estado" fica para UF |
| Aberto, Em aberto, Não pago | A receber (entra dinheiro: boletos, parcelas) / A pagar (sai dinheiro: contas) | valores no banco não mudam |
| Pago (boleto) / Marcar como pago | Recebido / Marcar recebido | — |
| Pago (comissão) / Marcar como pago | Recebida / Marcar recebida | o cliente pagou a parcela; ainda falta pagar o vendedor |
| Pag. comissão, Comissão paga em | Paga ao vendedor em dd/mm/aaaa | acertada num fechamento. O PDF de impressão pode manter 'pag. comissão' |
| A pagar no fechamento | A pagar ao vendedor | — |
| Falta pagar | A receber do cliente | — |
| Pago (despesa) | Paga / Marcar paga | — |
| Vencidas não pagas, Vencido (cor), Atrasada | Vencido(a), com detalhe: 'Vence hoje', 'Vence em 2 dias', 'Vencida há 5 dias' | "Atrasada" não é usado |
| Reabrir boleto / Marcar como não pago | Desfazer recebimento | em Comissões, duas opções (cliente / vendedor) |
| Cancelar boleto / Cancelado | Cancelar boleto / Cancelado | o boleto não será mais cobrado, mas fica no histórico |
| Protestado | Protestado / Marcar protestado | enviado a cartório; continua a receber |
| Nosso número | Nosso número | número que o banco dá ao boleto, impresso nele |
| Linha digitável | Código de barras | os números embaixo do código de barras; colar preenche valor e vencimento |
| NF-e, NF, DANFE, NF-e referente, Notas Fiscais | Nota fiscal; o campo do número vira 'Nº da nota'; em espaço curto 'Nota' | NF-e só entre parênteses na primeira menção |
| Vincular, vinculada, Vincular NF-es agora | Ligar, ligada; ação 'Procurar notas' | liga a nota ao boleto quando o número é igual |
| Competência, Última (coluna) | Mês da conta | mês de consumo; pode ser diferente do mês de vencimento |
| Coleta, Coleta automática, Método, Como obter | 'Como a conta chega' + 'O programa busca sozinho?' (dois níveis, ver 6.5) | busca automática = o programa procura a conta no e-mail ou na pasta |
| Manual / Pasta de downloads / E-mail (IMAP) / Portal (HTTP) | Não / Pela pasta / Pelo e-mail / Consultando o site (Avançado) | valores do banco iguais |
| Origem | Veio por (à mão / pasta / e-mail / site) | — |
| Chave de origem | nunca aparece | o usuário vê só 'Esta conta já foi lançada em dd/mm' |
| SMTP, Servidor, Porta, Usar SSL/TLS, Usuário, E-mail remetente | Conta de envio: 'Seu e-mail' + 'Senha'; resto em Avançado | e-mail de onde saem notas e boletos |
| IMAP, Conta de e-mail lida pela coleta | E-mail das contas | o programa só lê; nunca apaga nem altera |
| SENHA DE APLICATIVO | Senha de app | senha especial que Gmail/Outlook criam para programas; não é a senha de entrar no e-mail |
| DPAPI, gravada cifrada, dados.db | nunca aparece; 'Guardada só neste computador' | — |
| Placeholders {cliente} {codigo} {tipo} {nome} {valor} {vencimento}, Modelo padrão, Corpo | Texto padrão do e-mail: 'Assunto' + 'Mensagem', botões 'Inserir nome do cliente' etc. | aparecem como etiquetas; no banco continuam com chaves |
| Destinatário(s), Para:, Manual: | Para (lista de e-mails com caixas de marcar) | todos recebem o mesmo e-mail |
| Código: (Auto-Email) | Código do cliente | número depois de 'Cliente-' no nome do PDF. Ex.: DANFE Cliente-5551 |
| Cliente (cadastro do Auto-Email) | Contato / Cadastrar contato (decidido) | lista de e-mails dos clientes da loja; separada dos Clientes da MILITARI |
| Pasta raiz / ---------- PARA SEPARAR / Separar (mover) / Separar seleção | Pasta das notas / Fotos novas / Guardar nota / Nova nota | o nome real da pasta no disco não muda |
| Empresa (pasta) | Fornecedor (se confirmado) / Empresa | — |
| folha / foto / página | Página (dentro da nota) / Foto (arquivo ainda não guardado) | — |
| Data de emissão | Data da nota | a data impressa na nota |
| Razão Social * (pessoa física) | Razão social (empresa) / Nome completo (pessoa física) | — |
| Física / Jurídica | Pessoa física (CPF) / Empresa (CNPJ) | — |
| UF, Município, Insc. Estadual, Insc. Municipal | Estado, Cidade, Inscrição estadual, Inscrição municipal | — |
| Comparativo de CNPJ, Consolidado (maioria), Concord., Somente \<fonte\> | Dados encontrados; Resultado mais comum; Iguais: 3 de 4; Usar só esta fonte (em 'Ver fontes') | o programa consulta 4 serviços e usa o que mais se repete |
| Situação (Receita) | Situação na Receita | se não for ATIVA, a empresa pode estar fechada ou irregular |
| (nenhum) | Sem representante | — |
| Fechamento do mês, Registrar pagamento..., SOMA | Fechar mês, Registrar pagamento, Total a pagar | PDF pode manter 'SOMA' |
| Nº b, Nº boleto, Nº do 1º boleto, REF. Pedido, Nº de parcelas ('01/13') | Boleto, Primeiro boleto, Pedido, Parcela ('1 de 13') | PDF de impressão mantém os títulos da planilha |
| UNICA | À vista (só na tela) | no banco continua 'UNICA' |
| Intervalo / Mensal (mesmo dia do mês) | Repetir a cada / Todo mês, no mesmo dia | — |
| Nº (posição) | Nº | posição pela data de vencimento; muda ao lançar venda com vencimento mais antigo |
| Identificador, Portal (endereço), Abrir portal | Código da conta, Site, Abrir site | número do cliente, matrícula ou unidade consumidora |
| Máscara do arquivo | Nome do arquivo contém | a forma com * fica em Avançado |
| Receita de consulta ao portal (JSON) | Roteiro do site (Avançado) | prefira 'Pela pasta' |
| Ativo (caixa) | Desativar / Reativar; situação 'Ativo' / 'Inativo' | inativo sai das pendências e da busca |
| ⚙ / Configurações (...) | Ajustes (ícone + texto) | — |
| CSV, .xlsx, Importar planilha (.xlsx)... | Importar clientes / Importar planilha | extensão só no filtro da janela de arquivo |
| pulado / pulada / Inválido | Não será importado: \<motivo\> | — |
| item(ns), cliente(s), boleto(s), destinatário(s), copiada(o) | plural e gênero corretos | — |
| Clique-direito para mais ações / Ctrl/Shift + clique | sai da tela | — |

### 4.2 Verbos padrão

| Ação | Rótulo | Atalho |
|------|--------|--------|
| Salvar formulário | Salvar | Ctrl+S (F8 onde já existe e em todos daqui em diante) |
| Desistir sem salvar | Voltar | Esc (pergunta se algo mudou) |
| Criar cadastro | Cadastrar \<coisa\> | Ctrl+N |
| Criar movimento com dinheiro | Lançar \<coisa\> | Ctrl+N |
| Abrir para edição | Editar | Enter na linha / duplo clique (salvo onde a ação principal é outra, ver 5.9) |
| Apagar definitivamente | Excluir | Delete (sempre com confirmação, foco em 'Voltar') |
| Retirar de lista em montagem | Tirar | Delete com o item em foco |
| Desligar sem apagar | Desativar / Reativar | — |
| Filtrar a lista | Pesquisar (campo) | Ctrl+F; Esc limpa |
| Trazer dados de fora | Buscar \<coisa\> (Buscar CNPJ, Buscar CEP, Buscar contas) | — |
| Recarregar | Atualizar | F5 |
| Limpar pesquisa e filtros | Limpar filtros | Esc no campo de pesquisa |
| Trazer de arquivo | Importar \<coisa\> | — |
| Enviar e-mail | Enviar nota / Enviar boleto | Ctrl+Enter no painel de envio |
| Cliente pagou | Marcar recebido(a) | — |
| Loja pagou a conta | Marcar paga | — |
| Pagar comissão | Fechar mês / Registrar pagamento | — |
| Reverter última ação | Desfazer | Ctrl+Z enquanto o aviso estiver visível |
| Abrir arquivo ligado | Abrir boleto / Abrir nota / Abrir ficha / Abrir PDF | — |
| Abrir pasta no Explorer | Abrir pasta | — |
| Visualizar | Ver | Espaço/Enter na miniatura |
| Escolher / trocar arquivo ou pasta | Escolher pasta / Escolher arquivo / Trocar | — |
| Copiar dado | Copiar \<dado\> | Ctrl+C no campo em foco |
| Gerar documento | Gerar ficha / Imprimir tabela / Salvar PDF | Ctrl+P |
| Verificar configuração | Testar e salvar / Testar busca | — |
| Repetir após erro | Tentar de novo | Enter na mensagem |
| Ver texto técnico | Ver detalhes | — |
| Configurações | Ajustes | Ctrl+vírgula |
| Ações secundárias | Mais | Shift+F10 / tecla Menu |
| Ação principal do painel (Guardar nota, Enviar) | rótulo da ação | Ctrl+Enter |

---

## 5. Padrões transversais

### 5.1 Mensagem de erro

Modelo em quatro partes, nesta ordem:

1. **O que aconteceu**, uma frase sem jargão.
2. **O que foi preservado**: 'Nada foi enviado.' / 'O que você digitou foi mantido.' / 'Nada foi movido.' (só quando é verdade).
3. **O que fazer**, como botão com verbo: 'Corrigir senha', 'Tentar de novo', 'Escolher pasta'.
4. **'Ver detalhes'**, recolhido, com o texto técnico. O mesmo texto vai para o arquivo de registro.

Regras: sem exclamação; sem 'erro', 'falha' ou 'inválido' no título; mostrar perto do problema (campo, painel); caixa modal só se bloquear tudo.

Tabela única de tradução (usada por todos os módulos):

| Causa técnica | Frase |
|---------------|-------|
| Autenticação SMTP/IMAP recusada | 'O provedor recusou o e-mail ou a senha. No Gmail e no Outlook é preciso uma senha de app.' ['Corrigir senha'] ['Como criar senha de app'] |
| Sem rede / host não encontrado | 'Sem conexão com a internet, ou o servidor não respondeu. Confira a internet e tente de novo.' ['Tentar de novo'] |
| Tempo esgotado | 'Demorou demais e foi interrompido. Nada foi enviado.' ['Tentar de novo'] |
| HTTP 429 | 'O serviço está ocupado. Tente de novo em 1 minuto.' |
| Anexo acima do limite | 'Os anexos passam do limite do provedor (X MB). Envie em partes.' |
| Endereço recusado | 'O endereço fulano@... foi recusado. Corrija o cadastro.' ['Editar contato'] |
| Arquivo em uso | 'O arquivo está aberto em outro programa. Feche e tente de novo.' |
| Pasta sem permissão | 'Sem permissão para gravar em "\<pasta\>". Escolha outra pasta.' |
| Pasta de rede/disco fora | 'A pasta "\<pasta\>" não está acessível agora. Confira se o disco ou a rede está conectado.' ['Tentar de novo'] |
| Disco cheio | 'Não há espaço no disco para salvar.' |
| Planilha .xls | 'Esta planilha está no formato antigo do Excel. Abra no Excel, use Salvar como › Pasta de Trabalho do Excel e importe de novo.' |
| CSV ilegível | 'Este arquivo não parece uma lista de clientes.' ['Como deve ser o arquivo?'] |
| PDF sem leitor associado | 'O PDF foi salvo, mas não há programa para abri-lo neste computador.' ['Abrir pasta'] |
| Área de transferência ocupada | 'Não deu para copiar agora. Tente de novo em alguns segundos.' |
| Qualquer outra (tratamento global) | 'Algo não saiu como esperado. O que você já salvou continua salvo.' ['Continuar'] ['Copiar detalhes'] |

O tratamento global é obrigatório na reescrita (hoje não existe, `src/LD7Multitool/Program.cs:8-13`) e grava um arquivo de registro ao lado do programa.

Exemplo: 'O provedor recusou a senha da conta de envio. Nada foi enviado e o rascunho foi mantido. No Gmail é preciso uma senha de app.' ['Corrigir senha'] ['Ver detalhes']

### 5.2 Validação de formulário

- Validar ao sair do campo e ao salvar. Mensagem embaixo do campo, ligada a ele; foco vai para o primeiro campo com problema.
- Botão de destaque desabilitado com o motivo escrito ao lado quando falta algo obrigatório.
- Explicações que hoje só aparecem no erro viram ajuda fixa (ex.: o que é o código do cliente).
- Dado digitado e não confirmado (e-mail sem 'Adicionar') é validado e incluído ao salvar; nunca descartado em silêncio.
- Campo obrigatório marcado pela palavra 'obrigatório' ou pela validação real; asterisco só se o campo for de fato validado.
- Valor em reais com máscara 'R$', sem setas, sem reação à roda do mouse. Valor zero pede confirmação onde hoje é aceito.

### 5.3 Confirmação destrutiva

Para o que não tem desfazer (excluir de vez na Lixeira, sobrescrever, registrar fechamento, enviar e-mail quando o envio pede confirmação) e para Excluir, que vai para a Lixeira mas some das listas e dos totais.

Texto: identificação completa (código, nome, valor, data) + o que mais se perde, com contagem + se dá ou não para desfazer + alternativa segura quando houver.

Botões: perigo com verbo e objeto ('Excluir 3 parcelas'), alternativa segura quando houver ('Desativar', 'Cancelar boleto'), 'Voltar' com o **foco inicial**. Delete e o botão abrem o mesmo diálogo. Hoje nenhum diálogo define botão padrão e 'Sim' recebe o Enter (`MessageBoxButtons.YesNo` em `src/LD7Multitool/Modulos/Comissoes/ComissoesControl.cs:517`, `Clientes/ClientesControl.cs:194`, `Despesas/DespesasControl.cs:406` e outros).

Exemplo: 'Excluir o cliente 0492 · ACME LTDA? Ele vai para a Lixeira e pode ser restaurado por 30 dias. As 14 comissões com este nome não mudam. Se só não trabalha mais com ele, use Desativar.' ['Desativar'] ['Excluir cliente'] ['Voltar']

Quando a ação atinge itens fora da vista (seleção que sobreviveu a um filtro), a confirmação diz quantos: '2 delas não aparecem no filtro atual.' ['Mostrar selecionadas'].

### 5.4 Desfazer

- Mudança reversível grava na hora e mostra aviso não bloqueante com 'Desfazer' por cerca de 10 segundos (Ctrl+Z enquanto visível): marcar recebido/paga, protestado, desativar, tirar da lista, guardar nota (devolve as fotos à pasta de fotos novas), importação (desfaz o lote da sessão).
- 'Registrar pagamento' do fechamento tem 'Desfazer fechamento' permanente na lista de fechamentos registrados pela nova versão (ver 6.4, regra corrigida).
- Excluir manda para a **Lixeira** (decidido, Q-G2): o item some das listas e pode ser restaurado por 30 dias; depois o programa apaga de vez sozinho. Regras completas em 5.18.

### 5.5 Aviso de conclusão

Depois de salvar, enviar, gerar ou importar: aviso discreto, sem modal, sem exclamação, anunciado ao leitor de tela (região ao vivo). Diz o que foi feito com o objeto concreto e oferece a próxima ação ('Abrir', 'Abrir pasta', 'Imprimir', 'Desfazer'). O registro afetado fica selecionado e visível; se um filtro o esconderia, o filtro é limpo e o aviso diz 'Filtros limpos para mostrar o registro'. Sem caminho de arquivo no texto (vai na dica de 'Abrir pasta').

Exemplo: 'Boleto de ACME LTDA enviado para financeiro@acme.com.br e joao@acme.com.br.' ['Ver enviados']

### 5.6 Estado vazio

Toda lista, painel ou relatório vazio distingue cinco casos e oferece a saída:

| Caso | Modelo |
|------|--------|
| Nunca usado | 'Nenhum boleto ainda. Importe os PDFs ou lance um à mão.' + ação de destaque |
| Filtro/pesquisa sem resultado | 'Nenhum boleto para "xyz" em A receber.' ['Limpar filtros'] e, quando couber, ['Cadastrar "xyz"'] |
| Tudo em dia | 'Nada a pagar ao vendedor neste período.' |
| Configuração faltando | 'A pasta das notas ainda não foi escolhida.' ['Escolher pasta'] |
| Recurso fora do ar | 'A pasta X não está acessível agora.' ['Tentar de novo'] |

Nunca uma grade vazia com 'R$ 0,00' e '0 item(ns)'.

### 5.7 Pesquisa

- Campo 'Pesquisar' no topo de toda lista, com foco ao abrir o módulo e Ctrl+F.
- Um único mecanismo: ignora acento, maiúsculas e pontuação em números, CPF/CNPJ, CEP e valores (1.234,50 = 1234,50 = 1234.50; 12.345.678/0001-90 = 12345678000190).
- Procura nos campos visíveis e nos principais ocultos de cada módulo (listados no capítulo do módulo).
- Filtra enquanto digita, sem travar: leitura de pastas em segundo plano e em cache (hoje o Auto-Email relê a configuração e varre as pastas a cada tecla, `src/LD7Multitool/Modulos/AutoEmail/AutoEmailControl.cs:77`, `:201`, `:251-253`).
- **Nunca seleciona sozinho** um resultado que será alvo de enviar ou excluir.
- Destaca o trecho que casou. Filtros como etiquetas removíveis. Totais dizem 'dos N exibidos'.
- 'Buscar' fica reservado para trazer dados de fora.
- Mantém as ordens de relevância e ordens padrão de cada módulo (ver regras).

### 5.8 Situação com palavra e ícone

Vocabulário único: A receber · Recebido(a) · A pagar · Paga · Vence hoje · Vence em N dias · Vencido(a) há N dias · Protestado · Cancelado(a) · Ativo · Inativo · Falta a conta · Precisa conferir · Enviado em dd/mm · Paga ao vendedor em dd/mm. Prazos de alerta continuam por módulo (Boletos 2 dias, Despesas 3 dias).

### 5.9 Seleção, painel de detalhes e ações

- Clique simples ou setas selecionam e abrem o **painel de detalhes** ao lado (sem janela modal).
- Enter ou duplo clique fazem a **ação principal** da tela, a mesma do botão de destaque quando ela age sobre o registro: Enviar notas → abrir envio; demais → Editar. Hoje o duplo clique faz coisas diferentes em cada módulo (`AutoEmailControl.cs:88`, `DespesasControl.cs:154-157`).
- Listas com ação em lote (Boletos, Comissões, contas de Despesas): caixa de seleção visível por linha e 'Selecionar todos os exibidos'. Ctrl/Shift continuam valendo.
- Com seleção, aparece a barra de ações com contagem e soma ('3 selecionados · R$ 412,30') e só as ações válidas para a situação atual.
- Sem seleção, ações desabilitadas com dica 'Escolha um boleto na lista'. Nunca um botão que não faz nada.
- Ações destrutivas no menu 'Mais', nunca coladas em 'Abrir' ou 'Editar'.
- Clique-direito e Shift+F10 repetem exatamente o mesmo conjunto.
- Seleção que sobrevive a pesquisa/filtro: obrigatório mostrar 'N selecionados, M fora da vista' e 'Mostrar selecionadas'. Ver regra corrigida em 6.4.

### 5.10 Um destaque por tela

| Tela | Botão de destaque |
|------|-------------------|
| Início | nenhum fixo; o cartão mais urgente leva o destaque |
| Enviar notas | 'Enviar nota' |
| Boletos | 'Importar PDFs' |
| Clientes | 'Cadastrar cliente' |
| Comissões | 'Lançar venda' |
| Despesas | 'Buscar contas' |
| Notas de compra | 'Guardar nota' |
| Importações | 'Importar 8 boletos' (com contagem) |

Hoje cinco módulos têm dois destaques (`AutoEmailControl.cs:29-30`, `BoletosControl.cs:32-33`, `ComissoesControl.cs:47-48`, `DespesasControl.cs:37-38`, `NotasEntradaControl.cs:47` e `:208`).

### 5.11 Prévia antes de agir

Ações que gravam em lote, enviam ou movem arquivos mostram antes, em linguagem simples, o que vai acontecer, consultando o estado real. O resumo vai no próprio botão ('Enviar para 2 e-mails, 2 anexos') ou logo acima.

### 5.12 Arquivos e anexos

Nome curto ou descritivo com data ('Nota de 21/07/2026'), nunca caminho completo (caminho na dica de 'Abrir pasta'). Cada anexo com 'Ver', 'Trocar', 'Tirar'. Arrastar e soltar onde houver escolha de arquivo. Arquivo que sumiu vira estado visível ('PDF não encontrado na pasta') com 'Procurar arquivo'.

### 5.13 Datas e valores padrão

Não pré-preencher com hoje uma data que define destino ou dinheiro. Ou fica vazia e obrigatória, ou aparece em destaque 'Hoje, 09/12/2026. Confira.' (decisão do dono, Q-N2/Q-C9). A data de pagamento das Comissões continua opcional e vazia no 'Marcar recebida'.

### 5.14 Ajuda contextual

- Termo do negócio que fica (Nosso número, Protestado, Código de barras, Mês da conta, Senha de app, Código do cliente, Recebida) tem um botão '?' ao lado com a dica de uma linha do glossário. A dica abre com mouse **e** com foco de teclado (hoje ToolTip só no mouse, `src/LD7Multitool/Core/Estilo.cs:57-76`).
- Regras invisíveis importantes viram frase fixa curta perto do ponto de uso: 'Ordem: vencimento, do mais antigo ao mais recente'; 'Clique nas fotos na ordem das páginas'; 'A última parcela leva os centavos que sobram'.
- F1 abre a ajuda do módulo com a lista de atalhos.

### 5.15 Teclado e acessibilidade

| Regra | Origem do problema |
|-------|--------------------|
| Todo controle tem nome acessível; ícone sempre com texto visível | ⚙, 🌐, ▲▼, '...', 📄 sem nome (`Core/Estilo.cs:57-76`, `Clientes/ClienteForm.cs:358-372`, `NotasEntrada/NotasEntradaControl.cs:171-172`) |
| Um rótulo visível por campo, ligado programaticamente | `Clientes/ClienteForm.cs:147-171`, `Despesas/DespesaForm.cs:344-368` |
| Toda função tem caminho por teclado | miniaturas e zoom só por mouse (`NotasEntrada/MiniaturaControl.cs:76-87`), envio pelo ícone de 26 px (`Boletos/BoletosControl.cs:171-180`) |
| Foco na pesquisa ao abrir; erro leva o foco ao campo | `Clientes/ClientesControl.cs:54-60`; `Boletos/BoletoForm.cs:155-160` |
| Escolhas importantes por botões de opção, não por caixinha no seletor de data | `Comissoes/DataPagamentoForm.cs:41-50`; `Clientes/ClienteForm.cs:105-112` |
| Marcação por caixa de seleção real, anunciada | fechamento usa o realce da grade (`Comissoes/FechamentoComissaoForm.cs:365-416`) |
| Avisos em região ao vivo, contraste ≥ 4,5:1 | rodapé cinza (`Core/Estilo.cs:18`, `:20`, `:24`) |
| Progresso visível e anunciado em operação longa, com 'Parar' quando der | só ampulheta (`Clientes/ClienteForm.cs:434-445`, `Boletos/ImportarBoletosForm.cs:55-75`) |
| Layout fluido que aceita 200% de texto; diálogos presos à janela principal | `Boletos/BoletosConfigForm.cs:30-97`; `NotasEntrada/NotasEntradaControl.cs:578-581` |
| Altura de botão que nunca corta texto | regra atual (`Core/Estilo.cs:32-33`, `:85-89`) |
| Seleção com contraste forte inclusive em linhas coloridas | regra atual (`Core/Estilo.cs:133-148`) |

Atalhos globais: Ctrl+0..6 módulos; Ctrl+F pesquisar; Ctrl+N cadastrar/lançar; Ctrl+S/F8 salvar; Esc voltar; F5 atualizar; Delete excluir/tirar; Ctrl+Z desfazer (com aviso visível); Ctrl+Enter ação principal do painel; F1 ajuda; Ctrl+vírgula Ajustes; Shift+F10 menu 'Mais'.

### 5.16 Texto e números

Plural de verdade ('1 boleto', '3 boletos') com uma função comum. Moeda 'R$ 1.325,41'; data 'dd/mm/aaaa'; CPF/CNPJ sempre com máscara na tela e nos PDFs, venha de onde vier. Siglas só entre parênteses na primeira menção. Sem emoji, sem exclamação, sem caixa alta para ênfase.

### 5.17 Senhas

- Nunca em texto puro no banco. Mantêm-se os dois formatos atuais na leitura: `Core/Segredo.cs` (prefixo `dpapi:`) e `AutoEmail/ConfigSmtp.cs` (base64 sem prefixo). Na reescrita, migrar ambos para o cofre do sistema; se não decifrar, pedir de novo.
- Senha ilegível: campo mostra 'Senha salva em outro computador. Digite de novo' e pendência no Início.
- Salvar qualquer outra coisa **não** apaga a senha guardada; ela só muda quando o usuário digita uma nova (hoje Despesas e Auto-Email apagam: `Despesas/DespesaForm.cs:71`, `:299`; `AutoEmail/ConfigSmtp.cs:45-64`, `AutoEmailConfigForm.cs:197`).
- Falha ao cifrar: avisar na hora ('A senha não pôde ser guardada neste computador') — nunca descartar em silêncio nem gravar em texto puro (`Core/Segredo.cs:33-37`).
- Senha copiada sai da área de transferência depois de um tempo (30 s proposto, Q-D5) e o aviso diz isso.


### 5.18 Lixeira (decidido, Q-G2)

Vale para tudo que hoje se exclui: contatos e e-mails, boletos, clientes, representantes, parcelas de comissão, itens e contas de despesa.

- **Excluir** grava a data da exclusão no registro (não apaga). O item some de listas, pesquisas, totais, cartões, fechamento do mês e sugestões. Confirmação curta (5.3) e aviso com 'Desfazer'.
- **Filhos seguem o pai**: excluir um item de despesa leva as contas dele; um contato leva os e-mails; restaurar traz de volta exatamente o que foi junto (não traz o que já estava na Lixeira antes).
- **Lixeira** em Ajustes (e no rodapé do menu, com contagem): lista com o que é, de onde veio, quando foi excluído e quantos dias faltam. Ações: 'Restaurar' e 'Excluir agora' (confirmação, foco em 'Voltar').
- **30 dias depois** o programa apaga de vez, ao abrir, em transação. Aí valem as regras de hoje: cascata de e-mails e contas, representante apagado deixa clientes sem representante (ON DELETE SET NULL).
- **Chaves continuam ocupadas enquanto o item está na Lixeira**: código de cliente (UNIQUE e o próximo código livre), CPF/CNPJ ('Este CNPJ é do cliente 0492, que está na Lixeira.' ['Restaurar']), `chave_origem` das contas de despesa (a busca automática não recria uma conta que está na Lixeira — depois do prazo ela volta, como hoje), `ChaveImportacao` das comissões, vínculo de NF-e do boleto.
- Representante na Lixeira: clientes vinculados mostram o nome com '(na Lixeira)' até restaurar ou até o prazo.
- PDFs e fotos nunca são apagados por Excluir nem pela Lixeira (como hoje).

---

## 6. Módulos

Formato de cada capítulo: para que serve · tarefas (frequência, passos antes → depois, fluxo) · escondido hoje → onde passa a ficar · configurações · mensagens · estados vazios · regras que não podem mudar.

### 6.1 Enviar notas (hoje 'Auto-Email', Lojão da 7)

**Para que serve.** Mandar por e-mail a nota fiscal (e, se quiser, o boleto) de um cliente da loja, achando o PDF certo na pasta sozinho, e guardar os e-mails de cada cliente e o registro do que foi enviado.

#### Tarefas

| Tarefa | Frequência | Passos hoje | Passos propostos |
|--------|-----------|-------------|------------------|
| Enviar a nota de um cliente | diária | 6 (abrir módulo, digitar, 'Enviar e-mail', conferir arquivo, 'Enviar', fechar 'Envio concluído') | 4 (abrir, digitar, Enter, 'Enviar') |
| Enviar nota e boleto | diária | 7 (+ marcar 'NF-e e Boleto') | 4 (o boleto da mesma data vem marcado) |
| Enviar outros arquivos | semanal | 7 (marcar 'Outro', 'Adicionar...', escolher, 'Enviar', fechar) | 5 ('Adicionar arquivo' ou arrastar, 'Enviar') |
| Cadastrar contato | semanal | 5 + 1 por e-mail ('Adicionar') | 4 (colar todos os e-mails de uma vez) |
| Corrigir contato | mensal | 4 | 3 |
| Excluir contato | rara | 3 | 3 (com confirmação que explica) |
| Conferir o que foi enviado | diária | ler 20 linhas cinza, sem busca | aba 'Enviados' com busca e filtro |
| Configurar conta de envio | configuração | 8 (achar ⚙, 6 campos técnicos, testar, salvar) | 3 (e-mail, senha, 'Testar e salvar') |
| Indicar pastas | configuração | 4 | 2 por pasta, com contagem do encontrado |
| Mudar texto padrão | rara | 3, com códigos entre chaves | 3, com botões 'Inserir' e prévia |

**Enviar a nota de um cliente (fluxo proposto)**

1. Abrir 'Enviar notas' (pelo menu, Ctrl+1 ou pelo cartão do Início). O foco já está em 'Pesquisar contato' (nome, código ou e-mail).
2. Digitar. A lista filtra sem selecionar ninguém sozinho (hoje seleciona o primeiro, inclusive por letras fora de ordem: `src/LD7Multitool/Modulos/AutoEmail/AutoEmailControl.cs:193-199`, `:213`). Cada linha mostra nome, código e a situação da última nota ('Nota de 21/07 · não enviada' / 'Enviada em 21/07'), com ícone e palavra.
3. Setas escolhem; Enter ou duplo clique abrem o **painel de envio** ao lado (não 'Editar'). O botão de destaque da tela é 'Enviar nota' e fica desabilitado sem contato escolhido ('Escolha um contato na lista').
4. Painel de envio:
   - Se a conta de envio não estiver pronta, aviso no topo **antes de tudo**: 'O envio de e-mails ainda não foi configurado.' ['Configurar envio']. O assistente abre por cima e, ao terminar, volta ao painel com tudo o que já estava preenchido.
   - 'Para': lista de caixas marcadas com todos os e-mails do contato (pode desmarcar um só para este envio). Nenhum e-mail fica escondido por reticências (hoje `EnviarEmailForm.cs:66-72`).
   - 'Anexos': caixas 'Nota fiscal — Nota de 21/07/2026' e 'Boleto — Boleto de 21/07/2026', cada uma com 'Ver' (abre o PDF), 'Trocar' (lista das anteriores, com data) e 'Tirar'. 'Adicionar arquivo' e arrastar e soltar na mesma lista.
   - **Proteção do código**: se o arquivo sugerido tem no nome um código diferente do código exato do contato (ex.: contato 555, arquivo 'Cliente-5551'), a linha mostra ícone de alerta e 'Este PDF é do código 5551' e vem **desmarcada**. Com a busca pelo código exato (regra 2 abaixo, decidido em Q-AE1) isso só acontece com arquivo escolhido à mão por 'Trocar' ou 'Adicionar arquivo'.
   - 'Assunto' e 'Mensagem' preenchidos pelo texto padrão, recolhidos sob 'Ver mensagem'.
5. 'Enviar' mostra o resumo no próprio botão: 'Enviar para 2 e-mails, 1 anexo' (Ctrl+Enter). Durante o envio: 'Enviando...' visível e 'Voltar' desabilitado (hoje dá para fechar no meio, `EnviarEmailForm.cs:129-130`, `:137`).
6. Ao terminar: aviso discreto 'Nota enviada para fulano@x.com e ciclano@y.com.' e o envio já aparece em 'Enviados'. Nenhuma caixa para fechar.
7. Em erro: mensagem traduzida (5.1), rascunho mantido, ['Tentar de novo'] ou ['Corrigir senha']. A falha é registrada em 'Enviados' com situação 'Falhou'.

**Nota e boleto juntos / só boleto / outros arquivos**

1. No painel, 'Anexos' tem as duas caixas. 'Boleto' vem marcada se existir boleto do mesmo contato com a **mesma data no nome** da nota; se a data for outra, aparece desmarcada com 'Boleto de 15/07, nota de 21/07'; se não houver, 'Nenhum boleto deste contato na pasta dos boletos'.
2. As combinações de hoje continuam possíveis (só nota; nota e boleto; arquivos escolhidos à mão) e passam a existir 'só boleto' e 'nota + arquivo avulso'.
3. Valor de {tipo} por combinação — **regra corrigida** (as três atuais ficam idênticas):

   | Marcado | {tipo} |
   |---------|--------|
   | Só nota | NF-e (igual a hoje) |
   | Nota + boleto | NF-e e Boleto (igual a hoje) |
   | Só arquivos avulsos | Documentos (igual a hoje) |
   | Só boleto | Boleto (novo) |
   | Nota e/ou boleto + avulsos | Documentos (novo; Q-AE7) |

4. Mudar os anexos atualiza o assunto **só se o usuário ainda não editou o texto**. Se editou, aparece 'Atualizar texto pelo modelo' (hoje trocar a opção apaga a edição, `EnviarEmailForm.cs:175-179`).
5. Faltou um arquivo marcado: 'Enviar' bloqueado com o motivo ao lado (ícone + texto) até desmarcar ou escolher outro. Envio sem nenhum anexo continua proibido.
6. Arquivos avulsos convivem com os da pasta; mudar outra opção não apaga a lista (hoje apaga, `EnviarEmailForm.cs:163-165`).

**Cadastrar contato**

1. Botão comum 'Cadastrar contato' (Ctrl+N).
2. 'Código do cliente' com ajuda fixa: 'O número que aparece no nome do PDF, ex.: DANFE Cliente-5551.' Ao sair do campo: 'Encontramos 3 notas e 2 boletos com este código' ou 'Nenhum PDF com este código nas pastas' (ícone + texto).
3. Código já usado: 'Já existe o contato 5551 (NOME). Abrir esse cadastro?' (aviso; bloquear só se o dono decidir, Q-AE6).
4. 'Nome'.
5. 'E-mails': aceita colar vários separados por ';', ',', espaço ou quebra de linha; cada um vira etiqueta editável com 'Tirar'. Enter no campo adiciona.
6. 'Salvar' (Ctrl+S) inclui o e-mail que ficou digitado (validando). Só reclama se não houver nenhum e-mail válido (hoje descarta ou recusa, `CadastroEmailForm.cs:176-185`).
7. Texto fixo no topo: 'Lista de e-mails dos clientes da loja. Não é o cadastro de Clientes da MILITARI.'

**Corrigir contato.** No painel de detalhes do contato, o formulário já está aberto; 'Salvar' aparece quando algo muda. Ao trocar o código, antes de salvar: 'Com o código novo, este contato passa a usar 4 PDFs (antes: 3).' O painel mostra 'Último envio: 21/07/2026 · Nota de 21/07/2026' e 'Usado também para boletos de: NOME DO PAGADOR' (preferência do módulo Boletos, hoje invisível).

**Excluir contato.** Em 'Mais' do painel. Confirmação: 'Excluir NOME (código 5551)? Ele e os 3 e-mails dele vão para a Lixeira e podem ser restaurados por 30 dias. O histórico de envios continua. Ele também deixa de ser sugerido para os boletos de NOME DO PAGADOR.' ['Excluir contato'] ['Voltar'] (foco em Voltar).

**Enviados (histórico)**

1. Aba 'Enviados' no módulo: tabela Data, Contato, Para, Assunto, Anexos (nomes), Veio de ('Notas' / 'Boletos'), Situação ('Enviado' / 'Falhou', ícone + palavra).
2. Pesquisa por contato, e-mail ou nome de arquivo; filtro de período; carregar mais ao rolar.
3. Linha 'Falhou': 'Tentar de novo'. Linha 'Enviado': 'Enviar de novo' (abre o painel já preenchido; envio pede o mesmo resumo).
4. Requer gravar contato, nomes dos anexos, origem e falhas **[dado novo]**. Registros antigos aparecem com o que têm (data, e-mails, assunto, quantidade de anexos).

**Configurar envio (assistente, compartilhado com Boletos)**

1. 'Seu e-mail'. O programa reconhece o provedor pelo domínio (gmail.com, outlook.com/hotmail.com/live.com, yahoo, uol, bol, terra) e preenche servidor, porta e segurança; login = o próprio e-mail.
2. 'Senha'. Para Gmail/Outlook, uma frase sobre senha de app e o link 'Como criar uma senha de app'.
3. 'Testar e salvar' (destaque): envia o e-mail de teste ao próprio remetente e, se passar, salva. 'Salvar sem testar' (secundário, com aviso 'o envio pode falhar') — **regra corrigida**: hoje salvar não depende do teste (`AutoEmailConfigForm.cs:203-256`) e isso continua possível.
4. Domínio desconhecido: 'Não reconhecemos este provedor. Abra Avançado e informe o servidor que seu provedor indica.'
5. Avançado: servidor, porta (padrão 587), segurança, login diferente (vazio = sem autenticação). A reescrita trata 465 (TLS direto) e 587 (STARTTLS) sozinha; hoje 465 com SSL não funciona (`EnvioEmailService.cs:42-46`).
6. Pastas e textos são salvos **separadamente** da conta (hoje um único 'Salvar' grava tudo junto).

**Pastas.** Em Ajustes › Pastas: 'Pasta das notas fiscais' (texto fixo 'Usada também em Boletos') e 'Boletos para enviar'. Depois de escolher: 'Encontramos 128 notas de 47 clientes nesta pasta' ou 'Nenhum PDF com "Cliente-" no nome aqui. Confira se é a pasta certa.' Se houver PDFs em subpastas: 'Há PDFs em subpastas; eles não são lidos.' (regra atual, só a pasta principal).

**Texto padrão.** Em Ajustes › Textos dos e-mails, junto com o texto dos boletos. Botões 'Inserir nome do cliente', 'Inserir código', 'Inserir tipo de documento' (etiquetas, não '{codigo}'); prévia com contato real ('Assunto: NF-e — LOJA EXEMPLO'); 'Restaurar texto padrão' com confirmação; Enter pula linha na mensagem.

#### Escondido hoje → onde passa a ficar

| Função | Hoje | Proposta |
|--------|------|----------|
| Editar contato | duplo clique (`AutoEmailControl.cs:88`) | painel de detalhes; duplo clique/Enter passam a abrir o envio |
| Escolher nota ou boleto mais antigo | caixa que parece rótulo (`EnviarEmailForm.cs:223-237`) | 'Trocar' ao lado do anexo, com datas |
| Abrir o PDF antes de enviar | não existe (`EnviarEmailForm.cs:335-338`) | 'Ver' em cada anexo |
| Busca tolerante (sem acento, trecho, letras em sequência: 'kest' acha 'KEISLI ART ESTOFADOS') | só digitando (`AutoEmailControl.cs:170-227`) | mantida, explicada na ajuda do campo, trecho destacado |
| Conta, pastas e texto | ⚙ sem texto (`AutoEmailControl.cs:33`) | 'Ajustes' com texto + assistente + pendência no Início |
| Testar a conta | dentro do ⚙ | 'Testar e salvar', passo final do assistente |
| Restaurar texto padrão | apagar o campo e salvar (`ModeloEmail.cs:34-38`) | botão 'Restaurar texto padrão' |
| Histórico inclui boletos | implícito | coluna 'Veio de' e filtro |
| Contatos usados pelos Boletos | invisível (`EnviarBoletoForm.cs:268-279`) | 'Usado também para boletos de: ...' no painel |
| Esc fecha janelas | implícito | mantido e indicado na dica de 'Voltar' |

#### Configurações

| Item | Vira automático | Vai para Avançado |
|------|-----------------|-------------------|
| Servidor SMTP | detectado pelo domínio | campo editável |
| Porta (1–65535, padrão 587) | pelo provedor | campo editável |
| SSL/TLS | tentado sozinho (587 STARTTLS, 465 TLS direto) | escolha manual |
| Usuário ≠ remetente | padrão = o próprio e-mail | 'Login diferente' (vazio = sem autenticação) |
| Senha de app | explicada no passo 2 do assistente | — |
| DPAPI | invisível; vira pendência quando não abre | — |
| Padrão 'Cliente-{código}' e pastas separadas | continua igual, explicado em uma frase | — |
| Placeholders | botões 'Inserir' + prévia | — |
| Caminho de pasta digitado | 'Escolher pasta' como forma principal; caminho só leitura | — |
| Conta compartilhada com Boletos | Ajustes gerais › E-mail | — |

#### Mensagens

| Atual | Nova |
|-------|------|
| 'Configure o servidor SMTP antes de enviar (botão de engrenagem ⚙).' (`EnvioEmailService.cs:20-21`) | Mostrado ao abrir o painel, não no fim: 'O envio de e-mails ainda não foi configurado. Informe o e-mail e a senha da conta que vai enviar.' ['Configurar envio'] |
| 'O cadastro não tem nenhum destinatário.' (`EnvioEmailService.cs:24`) | 'Este contato não tem e-mail cadastrado.' ['Adicionar e-mail'] |
| 'Arquivo(s) não encontrado(s):' + caminhos (`EnvioEmailService.cs:26-29`) | 'O arquivo DANFE Cliente-5551 (21-07-2026).pdf não está mais na pasta. Escolha outro arquivo.' ['Trocar'] |
| 'Falha ao enviar o e-mail:' + ex.Message (`EnviarEmailForm.cs:322-325`) | Tradução por tipo (5.1) + 'Nada foi enviado. O rascunho foi mantido.' + 'Ver detalhes' |
| 'Nenhum arquivo para enviar. Verifique as pastas ... "Outro"...' (`EnviarEmailForm.cs:301-304`) | Junto ao botão desabilitado: 'Nenhum arquivo para anexar. Não achamos nota com o código 5551 na pasta das notas.' ['Adicionar arquivo'] |
| 'E-mail enviado para N destinatário(s)!' (`EnviarEmailForm.cs:316-318`) | Aviso discreto: 'Nota enviada para fulano@x.com e ciclano@y.com.' |
| 'Pasta de Boleto não configurada (⚙)' (`EnviarEmailForm.cs:230`) | Ícone de aviso + 'A pasta dos boletos ainda não foi escolhida.' ['Escolher pasta'] |
| 'Boleto: nenhum PDF "Cliente-5551" na pasta' (`EnviarEmailForm.cs:239`) | Ícone de aviso + 'Nenhum boleto deste contato na pasta dos boletos. O nome do arquivo precisa ter "Cliente-5551".' ['Adicionar arquivo'] |
| 'Selecione um cliente para enviar.' (`AutoEmailControl.cs:310-311`) | Sem caixa: botão desabilitado com dica 'Escolha um contato na lista' |
| 'Excluir o cliente "{nome}"?' Sim/Não (`AutoEmailControl.cs:295-299`) | Ver 'Excluir contato' acima |
| 'Nenhum cliente selecionado. Use o botão "+ Novo"...' (`AutoEmailControl.cs:246-247`) | Lista vazia e busca sem resultado separadas (ver estados vazios) |
| '(nenhum e-mail enviado ainda)' (`AutoEmailControl.cs:157-158`) | 'Nenhum e-mail enviado ainda. Os envios daqui e do módulo Boletos aparecem aqui.' |
| '"{email}" não é um e-mail válido.' (`CadastroEmailForm.cs:144-145`) | Embaixo do campo: '"joao@gmail" parece incompleto. Um e-mail tem o formato nome@empresa.com.br.' |
| 'Informe o código do cliente (o mesmo usado nos nomes dos PDFs, ex.: 5551).' (`CadastroEmailForm.cs:165-167`) | Junto ao campo: 'Falta o código do cliente.' (a explicação fica visível sempre) |
| 'Informe o nome do cliente.' (`:172`) | 'Falta o nome.' |
| 'Adicione pelo menos um e-mail.' (`:178`) | Inclui o digitado; se não houver: 'Falta pelo menos um e-mail para onde mandar as notas.' |
| 'Preencha pelo menos o servidor e o e-mail remetente.' (`AutoEmailConfigForm.cs:208-209`) | 'Falta o seu e-mail.' |
| 'Conexão funcionando! Um e-mail de teste foi enviado para {remetente}.' (`:218-220`) | 'Envio configurado. Mandamos um e-mail de teste para fulano@x.com.' (já salvo) |
| 'Falha no teste de conexão:' + ex.Message (`:224-225`) | Tradução por tipo + 'Nada foi salvo. Corrija e teste de novo, ou use Salvar sem testar.' |
| 'A pasta de Notas Fiscais não existe.' (`:240-247`) | 'Não encontramos a pasta "X:\Notas". Se for uma pasta de rede, confira a conexão.' ['Escolher outra pasta'] |
| (silêncio) senha ilegível volta vazia (`ConfigSmtp.cs:76-84`) | 'A senha do e-mail foi salva em outro computador ou usuário do Windows e precisa ser digitada de novo.' ['Digitar senha'] |
| Assunto do teste 'Teste de conexão — LD7 Multitool' (`EnvioEmailService.cs:61-62`) | Ver Q-AE9: mudar para 'Teste de envio — LD7 Multitool' só se o dono aceitar (é regra atual) |

#### Estados vazios

- **Primeira vez**: três passos com 'Feito'/'Falta': 'Configurar envio', 'Escolher pastas' (com contagem), 'Cadastrar primeiro contato'. Pode pular.
- **Sem contatos**: 'Nenhum contato cadastrado ainda. Cadastre o primeiro para enviar notas por e-mail.' ['Cadastrar contato']. Com pastas configuradas: 'Encontramos PDFs de 47 códigos nas pastas.' ['Cadastrar a partir deles'] (pré-preenche o código).
- **Pesquisa sem resultado**: 'Nenhum contato com "xyz".' ['Limpar filtros'] ['Cadastrar "xyz"'] (texto vai para o código se for número).
- **Contato sem arquivos**: separar 'Pasta das notas ainda não escolhida' ['Escolher pasta'] de 'Nenhuma nota com o código 5551' ['Conferir código'] e de 'A pasta das notas não está acessível agora' ['Tentar de novo'] (hoje os três viram '(nenhum encontrado)', `AutoEmailControl.cs:265-266`).
- **Enviados vazio**: texto acima.
- **Painel sem anexo possível**: visível desde a abertura, 'Enviar' desabilitado com motivo e 'Adicionar arquivo'.
- **Lista de anexos avulsos vazia**: 'Arraste arquivos aqui ou clique em Adicionar arquivo.'

#### Regras que não podem mudar

1. Contato = Código (texto obrigatório, gravado sem espaços nas pontas) + Nome (obrigatório) + 1 ou mais e-mails. E-mails validados no formato (hoje `System.Net.Mail.MailAddress`), ordem preservada (ORDER BY id). Duplicata dentro do mesmo contato é barrada **diferenciando maiúsculas** (hoje 'A@x.com' e 'a@x.com' entram os dois — `CadastroEmailForm.cs:149`); passar a ignorar maiúsculas é melhoria a confirmar. `CadastroEmailForm.cs:132-189`; `CadastroEmailRepository.cs:28-39`.
2. PDFs do contato: nome do arquivo contém 'Cliente-{código}' **seguido de algo que não é dígito** (ou do fim do nome), sem diferenciar maiúsculas, só .pdf, só a pasta principal — o contato 555 acha 'Cliente-555 (…)' e não acha 'Cliente-5551' (decidido, Q-AE1; hoje é 'contém', `LocalizadorArquivos.cs:19-33`). Padrões reais: 'DANFE Cliente-0000 (dd-mm-aaaa).pdf' e 'BOLETO Cliente-0000 (dd-mm-aaaa).pdf'. O prefixo DANFE/BOLETO não é usado: a separação vem das duas pastas.
3. Ordem dos arquivos: do mais recente ao mais antigo pela **data escrita no nome** '(dd-mm-aaaa)' (decidido, Q-AE2; hoje é a data de criação, `LocalizadorArquivos.cs:31`). Arquivo sem data válida no nome usa a data de criação; empate na mesma data, o criado por último primeiro. O mais recente vem sugerido e o usuário pode escolher outro.
4. Combinações que precisam continuar possíveis: só nota; nota e boleto; arquivos escolhidos à mão (vários, sem repetir).
5. {tipo}: 'NF-e', 'NF-e e Boleto', 'Documentos' para as três combinações atuais (`EnviarEmailForm.cs:175-177`).
6. Texto padrão: assunto '{tipo} — {cliente}'; mensagem 'Olá,\r\n\r\nSegue(m) em anexo o(s) documento(s).\r\n\r\nAtenciosamente.'; campos {cliente} (nome), {codigo}, {tipo}, substituição literal; campo vazio no banco = usar o padrão; chaves `autoemail_assunto_modelo` e `autoemail_corpo_modelo`. Assunto e mensagem editáveis em cada envio. `ModeloEmail.cs:11-38`.
7. Não se envia daqui sem pelo menos 1 anexo (`EnviarEmailForm.cs:299-306`). Em Boletos o envio sem anexo é permitido hoje — não confundir.
8. Um único e-mail por envio, com todos os e-mails marcados em 'Para' (não CC, não CCO, não um por pessoa). `EnvioEmailService.cs:37-38`.
9. Antes de enviar: conta configurada = servidor e remetente preenchidos; usuário vazio = envio sem autenticação; todos os anexos existem no disco. `EnvioEmailService.cs:19-29`, `:47-48`.
10. Teste: e-mail real ao próprio remetente, assunto 'Teste de conexão — LD7 Multitool', com os valores digitados (mesmo antes de salvar). `EnvioEmailService.cs:57-63`.
11. Histórico: grava envios concluídos com data/hora ISO, e-mails unidos por '; ', assunto e quantidade de anexos; inclui envios do módulo Boletos; mais novo primeiro. Os campos novos (contato, anexos, origem, falhas) são acréscimos, sem mudar os antigos. `HistoricoEmailRepository.cs`.
12. Senha SMTP: nunca em texto puro; hoje DPAPI do usuário atual em base64 **sem** prefixo 'dpapi:' (diferente de `Core/Segredo.cs`). A migração precisa decifrar esse formato; se não der, pedir de novo. Salvar a configuração não pode apagar o valor cifrado quando o campo veio vazio por ilegibilidade (**regra faltante incluída**: hoje apaga, `ConfigSmtp.cs:45-64`, `AutoEmailConfigForm.cs:197`; e `ProtegerSenha` não trata exceção).
13. Chaves: `smtp_servidor`, `smtp_porta` (padrão 587), `smtp_ssl` ('0' = desligado, qualquer outro = ligado; padrão ligado), `smtp_usuario`, `smtp_senha`, `smtp_remetente`, `autoemail_pasta_nfe`, `autoemail_pasta_boletos`. `ConfigSmtp.cs:30-55`.
14. `autoemail_pasta_nfe` é a pasta de notas do programa inteiro, compartilhada com Boletos. `autoemail_pasta_boletos` e `boletos_pasta_pdfs` viram **um ajuste só**, 'Pasta dos boletos' (decidido, Q-G1). Migração: se as duas chaves forem iguais ou só uma estiver preenchida, usa essa; se forem diferentes, a primeira abertura mostra as duas e pergunta qual usar — nunca escolhe sozinha.
15. Conta de envio e contatos são compartilhados com Boletos (busca por código, nome e e-mail; `preferencia_cadastro_boleto` lembra o contato por nome de pagador). `EnviarBoletoForm.cs:37`, `:265-279`, `:371-373`.
16. Salvar configuração: pasta preenchida precisa existir; vazia é aceita. `AutoEmailConfigForm.cs:238-249`.
17. Excluir contato apaga os e-mails dele (cascata), não apaga o histórico. `Database.cs:52`.
18. Pesquisa: sem acento, sem maiúsculas; relevância código exato > código começa com > nome começa com > nome ou código contém > letras do termo em sequência no nome; empate por nome; sem pesquisa, ordem alfabética por nome. `AutoEmailControl.cs:175-240`.
19. Dados em `dados.db` portátil (tabelas `cadastros_email`, `cadastro_email_destinatarios`, `historico_email`); migrar sem supor banco vazio.

---

### 6.2 Boletos (Lojão da 7)

**Para que serve.** Guardar os boletos que a loja emitiu para os clientes, ver o que vence ou venceu, registrar o que foi recebido e mandar o boleto (com a nota) ao cliente.

#### Tarefas

| Tarefa | Frequência | Passos hoje | Passos propostos |
|--------|-----------|-------------|------------------|
| Ver o que vence | diária | 2 + trocar o filtro toda vez | 1 (abre em 'A receber', contadores no topo) |
| Lançar boleto à mão | semanal | 8 (6 campos + '...' + Salvar) | 3 (escolher/arrastar PDF, conferir, 'Salvar boleto') |
| Importar PDFs | semanal | 4 + procurar incompletos um a um | 3 + 'Conferir agora' filtra os incompletos |
| Corrigir boleto | semanal | 3 (janela) | 2 (painel lateral) |
| Marcar recebido / protestado / cancelar / desfazer | diária | 2 por boleto, só no clique-direito | 2 para vários de uma vez, na barra de ações |
| Enviar boleto | diária | 5–7 (achar o ícone de 26 px ou clique-direito, buscar cadastro, 'Adicionar', 'Enviar', fechar) | 2–3 ('Enviar boleto', conferir 'Para', 'Enviar') |
| Abrir boleto/nota | diária | 2 (a nota só no clique-direito) | 1 (no painel) |
| Excluir boleto | rara | 2 | 2 (com confirmação completa) |
| Ligar notas | rara | 3 dentro do ⚙ | 0 (automático) ou 1 ('Procurar notas') |
| Ajustes | configuração | 5 | pastas uma vez nos Ajustes gerais; texto com prévia |

**Ver o que vence**

1. Abrir 'Boletos': lista já em 'A receber' (Aberto + Protestado), ordem por vencimento e nome.
2. Abas: 'A receber', 'Recebidos', 'Cancelados', 'Todos'. Hoje abre em 'Todos' (`src/LD7Multitool/Modulos/Boletos/BoletosControl.cs:82-85`).
3. Contadores clicáveis, com palavra e ícone: 'Vencidos: 3 · R$ 1.200,00', 'Vencem em até 2 dias: 2 · R$ 800,00', 'Protestados: 1 · R$ 300,00'.
4. Coluna 'Situação': 'Vence hoje', 'Vence em 2 dias', 'Vencido há 5 dias', 'Protestado', 'Recebido', 'Cancelado' (ícone + texto). Coluna 'Anexos': 'Boleto', 'Boleto + nota', 'Sem PDF', 'PDF não encontrado'. Coluna 'Enviado' quando houver o dado novo.
5. Rodapé com o que cada total soma (regra atual preservada): 'A receber (sem protestados): R$ X · Protestados: R$ Y' (decidido, Q-B1).
6. Pesquisa aceita valor com ou sem ponto de milhar.
7. Cabeçalho ordenável com seta visível e 'Voltar à ordem por vencimento'.

**Lançar boleto à mão**

1. 'Lançar boleto' (Ctrl+N) abre o painel com 'Escolher PDF' (ou arrastar) e 'Preencher à mão'.
2. Com PDF: lê na hora (mesma leitura da importação) e preenche Cliente, Valor, Vencimento, Nosso número, Nº da nota; campo não lido fica marcado 'Não encontrado no PDF — preencha'. PDF com várias parcelas: 'Este PDF tem 3 boletos. Lançar os 3?'.
3. Linha 'Nota fiscal' mostra a busca automática **antes** de salvar: 'Nota 9028 encontrada' ['Abrir'] ['Trocar'] ['Tirar'] ou 'Nenhuma nota com o número 9028 na pasta de notas'.
4. Validação no campo: Cliente obrigatório; valor zero pede confirmação ('Valor está zerado. Salvar assim?'); vencimento sem valor padrão escondido (5.13).
5. Possível duplicata (mesmo nosso número, ou mesmo cliente + valor + vencimento): 'Já existe um boleto igual: ...' ['Abrir esse'] ['Salvar mesmo assim'].
6. 'Salvar boleto' (Ctrl+S). Aviso 'Boleto salvo' e a linha selecionada.

**Importar PDFs**

1. 'Importar PDFs' (destaque). Sem pasta definida, a própria tela pergunta 'De qual pasta vêm os PDFs dos boletos?' ['Escolher pasta'] e segue (hoje manda para o ⚙ e não retoma, `BoletosControl.cs:412-421`).
2. Topo: 'Pasta: ...\Boletos' ['Trocar']. Progresso 'Lendo 4 de 12 PDFs' com 'Parar'.
3. Tabela editável: Cliente, Valor, Vencimento, Nosso número, Nota, Parcela ('1 de 3'), Arquivo, Situação da leitura. Leitura completa: 'Pronto', marcada. Faltou dado ou PDF ilegível: **desmarcada** com 'Falta: valor, vencimento' (hoje vem marcada, `ImportarBoletosForm.cs:66-68`).
4. Possível duplicata: desmarcada com 'Já cadastrado em dd/mm'. Nosso número é **só aviso**, nunca chave.
5. 'Marcar todos' / 'Desmarcar todos'. Destaque: 'Importar 8 boletos'.
6. Gravação **numa transação**: tudo ou nada (**regra faltante incluída**: hoje grava um a um, `BoletosControl.cs:437-438`).
7. Resultado: '8 boletos importados. 6 já estão com a nota fiscal. 2 precisam de conferência.' ['Conferir agora'] ['Desfazer'].
8. Parcelas desmarcadas de um PDF continuam disponíveis depois — **regra corrigida**: criar coluna `pagina` (nula nos boletos antigos). Arquivos já importados contam como importados por inteiro, como hoje; o usuário pode pedir 'Reimportar páginas que faltam', que compara valor + vencimento com os boletos existentes do arquivo antes de sugerir.

**Corrigir boleto.** Clique na linha abre o painel com os campos editáveis e os anexos ('PDF do boleto: arquivo.pdf' ['Abrir'] ['Trocar']; 'Nota fiscal: nota.pdf' ['Abrir'] ['Trocar'] ['Tirar']). Mudar o Nº da nota procura de novo e mostra o resultado ali (hoje a ligação fica com a nota antiga, `BoletosControl.cs:359-368`). A troca manual nunca é sobrescrita pela busca automática.

**Mudar a situação**

1. Selecionar uma ou várias linhas (caixas visíveis). Barra de ações só com o que vale: 'Marcar recebido' (destaque da barra), 'Marcar protestado', 'Cancelar boleto', 'Desfazer recebimento' / 'Voltar para a receber'.
2. 'Marcar recebido' grava na hora e mostra 'Boleto de FULANO marcado como recebido.' ['Desfazer']. Data do recebimento: **regra corrigida** — se o dono quiser a data (Q-B4), ela é opcional e vem **vazia**, com o mesmo componente de Comissões; exige coluna nova com migração (vazia nos boletos já recebidos).
3. 'Cancelar boleto' pede confirmação curta: 'Cancelar o boleto de FULANO, R$ 1.325,41? Ele sai da lista a receber e fica em Cancelados.' ['Cancelar boleto'] ['Voltar'].
4. Clique-direito com o mesmo conjunto.

**Enviar boleto**

1. 'Enviar boleto' na barra de ações e no painel, para qualquer boleto selecionado. Na lista, a situação 'Vence em 2 dias' tem o link focável 'Enviar' (substitui o ícone de 26 px, `BoletosControl.cs:14`, `:171-180`).
2. Conta de envio não configurada: aviso no topo ao abrir ['Configurar envio'] (abre o assistente geral).
3. Sem PDF do boleto: 'Este boleto não tem o PDF, então o cliente não receberia o boleto.' ['Escolher PDF']. Enviar sem PDF continua possível (regra atual), mas só pelo botão explícito 'Enviar sem o boleto' (Q-B6).
4. Campo único 'Para': digitar nome, código ou e-mail mostra contatos; Enter adiciona como etiqueta. Sem pesquisa nada vem selecionado (hoje o primeiro vem, `EnviarBoletoForm.cs:282-297`). E-mail válido digitado e não confirmado é adicionado ao enviar (hoje ignorado, `:349-355`).
5. Lembrança: 'Usando os e-mails de FULANO (5551), como na última vez.' ['Trocar']. Escolher um contato adiciona todos os e-mails dele (pode tirar um). Se o usuário tira todos os e-mails do contato lembrado, a lembrança não é regravada para ele.
6. 'Anexos': 'Boleto — arquivo.pdf' (marcado se existe), 'Nota fiscal — nota.pdf' (marcado quando existe).
7. Assunto/mensagem pelo texto padrão, recolhidos em 'Ver mensagem'.
8. Destaque: 'Enviar para 2 e-mails'. Resultado: 'Boleto de ACME LTDA enviado para ...' e a linha ganha 'Enviado em 09/12 às 10:42' **[dado novo]**.

**Abrir boleto ou nota.** No painel. Arquivo sumido vira estado visível 'PDF não encontrado na pasta' ['Procurar arquivo']; sem anexo: 'Este boleto ainda não tem o PDF.' ['Escolher PDF'].

**Excluir boleto.** Em 'Mais', separado de 'Abrir'. 'Excluir o boleto de FULANO, R$ 1.325,41, vencimento 10/12/2026? O PDF continua na pasta. Se ele só não vai mais ser cobrado, use Cancelar boleto.' ['Cancelar boleto'] ['Excluir boleto'] ['Voltar']. Delete abre o mesmo diálogo.

**Ligar notas.** Automático ao abrir o módulo, ao importar e ao definir a pasta de notas, só para boletos sem nota e com número (regra atual). Comando visível 'Procurar notas' no 'Mais' da lista, com resultado explicado: '3 boletos ligados. 5 continuam sem nota: 2 sem número de nota, 3 sem nota com o mesmo número na pasta.' ['Ver quais']. Trocar a pasta só acontece ao salvar a pasta (hoje 'Vincular' grava a pasta mesmo com 'Cancelar', `BoletosConfigForm.cs:157-158`).

#### Escondido hoje → onde passa a ficar

| Função | Hoje | Proposta |
|--------|------|----------|
| Marcar pago/protestado/cancelar/reabrir | só clique-direito (`BoletosControl.cs:204-210`) | barra de ações + clique-direito |
| Enviar boleto | ícone de 26 px ou clique-direito | botão na barra e no painel; link 'Enviar' na situação |
| Abrir nota ligada | só clique-direito (`:214`) | painel + coluna 'Anexos' |
| Ligar notas | ⚙ › 'Vincular NF-es agora' | automático + 'Procurar notas' |
| Texto do e-mail | ⚙ | Ajustes › Textos dos e-mails + link 'Mudar texto padrão' na tela de envio |
| Lembrança do contato por nome | invisível (`EnviarBoletoForm.cs:221-233`) | frase 'Usando os e-mails de ...' |
| Ligação automática ao salvar | invisível, depois do OK | resultado no painel antes de salvar |
| Editar com dois cliques | duplo clique | clique simples abre o painel; Enter/duplo clique editam |
| Ordenar por coluna | sem indicação | seta e 'Voltar à ordem por vencimento' |
| 'Aberto' inclui protestados | regra invisível | aba 'A receber' com dica 'inclui protestados' |
| PDF com várias parcelas | só '[parcela i/n]' na importação | coluna 'Parcela' na importação e na lista |
| Enter no 'Manual:' adiciona | não indicado | campo 'Para' com dica 'Enter adiciona' |

#### Configurações

| Item | Vira automático | Vai para Avançado / Ajustes |
|------|-----------------|-----------------------------|
| Pasta dos PDFs (`boletos_pasta_pdfs`) | pedida no primeiro 'Importar PDFs' | Ajustes › Pastas › 'Boletos para importar' |
| Pasta das notas (`autoemail_pasta_nfe`) | pedida na primeira vez que faz falta | Ajustes › Pastas (compartilhada, avisada) |
| Pasta de boletos do Auto-Email | — | é a mesma 'Pasta dos boletos' (Q-G1) |
| Texto do e-mail | padrão atual | Ajustes › Textos, com botões 'Inserir' e prévia |
| Conta de envio | assistente geral | Ajustes › E-mail |
| 'Vincular NF-es agora' | automático | 'Procurar notas' na lista |
| Caminho completo do PDF | só o nome do arquivo | caminho na dica |
| Regras de leitura de PDF/DANFE | invisíveis | — (nunca expor) |
| Aviso com 2 dias | fixo | Ajustes › Avisos, se o dono quiser (Q-B7) |

#### Mensagens

| Atual | Nova |
|-------|------|
| 'Excluir o boleto "{nome}"? (O arquivo PDF não é apagado.)' Sim/Não (`BoletosControl.cs:375-379`) | Ver 'Excluir boleto' |
| 'Configure primeiro a pasta dos PDFs no botão de engrenagem (⚙).' (`:415-418`) | 'De qual pasta vêm os PDFs dos boletos?' ['Escolher pasta'], e a importação segue |
| '{n} boleto(s) importado(s) ({m} com NF-e vinculada). Os dados foram lidos ... dois cliques no boleto.' (`:446-452`) | '8 boletos importados. 6 já estão com a nota fiscal. 2 precisam de conferência.' ['Conferir agora'] |
| 'Este boleto não tem um PDF vinculado.' (`:458`) | 'Este boleto ainda não tem o PDF.' ['Escolher PDF'] |
| 'Este boleto não tem uma NF-e vinculada.' (`:464`) | 'Nenhuma nota ligada. Procuramos a nota 9028 na pasta de notas e não encontramos.' ['Escolher nota'] ['Procurar de novo'] / sem número: 'Informe o número da nota fiscal para o programa procurar.' |
| 'O arquivo não foi encontrado:' + caminho (`:477-480`) | 'O PDF {nome} não está mais na pasta {pasta}. Pode ter sido movido ou renomeado.' ['Procurar arquivo'] |
| 'Informe o nome do boleto.' (`BoletoForm.cs:157-158`) | No campo, com foco: 'Informe o nome do cliente.' |
| 'Informe uma pasta de Notas Fiscais válida antes de vincular.' (`BoletosConfigForm.cs:151-153`) | 'Para procurar as notas, escolha a pasta das notas fiscais.' ['Escolher pasta'] |
| '{n} boleto(s) vinculado(s) à NF-e correspondente...' (`:171-174`) | 'Notas ligadas a 3 boletos. 5 continuam sem nota: ...' ['Ver quais'] |
| 'A pasta de boletos informada não existe.' (`:184-185`) | 'Não encontramos a pasta {caminho}. Pode ter sido renomeada ou estar num disco desconectado.' ['Escolher outra pasta'] |
| 'A pasta de Notas Fiscais informada não existe.' (`:190-191`) | 'Não encontramos a pasta de notas {caminho}.' ['Escolher pasta'] |
| '"{email}" não é um e-mail válido.' (`EnviarBoletoForm.cs:332-333`) | No campo: '"{email}" parece incompleto. Confira se tem @ e o domínio.' |
| 'Adicione pelo menos um destinatário.' (`:352-353`) | Botão 'Enviar' desabilitado: 'Escolha para quem enviar.' |
| 'Boleto enviado para {n} destinatário(s)!' (`:375-376`) | 'Boleto de {cliente} enviado para fulano@x.com.br e financeiro@x.com.br.' |
| 'Falha ao enviar o e-mail:' + ex.Message (`:382-383`) | 'O e-mail não foi enviado. {motivo}. Nada foi registrado; você pode tentar de novo.' ['Tentar de novo'] ['Ver detalhes'] |
| 'Configure o servidor SMTP antes de enviar (botão de engrenagem ⚙).' (chega via ex.Message) | Ao abrir o envio: 'O e-mail de envio ainda não foi configurado.' ['Configurar envio'] |
| '(sem PDF de boleto vinculado — irá sem esse anexo)' (`:83-85`) | 'Este boleto não tem o PDF, então o cliente não receberia o boleto.' ['Escolher PDF'] ['Enviar sem o boleto'] |
| 'Anexar também a NF-e referente (nenhuma vinculada)' (`:98`) | 'Nota fiscal: nenhuma ligada a este boleto.' ['Escolher nota'] |
| 'Nenhum PDF novo encontrado na pasta configurada.' (`ImportarBoletosForm.cs:42`) | 'Nenhum PDF novo em {pasta}. Os {n} PDFs dessa pasta já foram importados.' ['Trocar pasta'] ['Abrir pasta'] |
| '{n} PDF(s) novo(s) encontrado(s)...' (`:43`) | '{n} PDFs novos com {m} boletos. Confira e corrija o que faltar antes de importar.' |
| 'Selecione pelo menos um arquivo.' (`:123-124`) | Botão desabilitado: 'Marque os boletos que quer importar.' |
| '{n} boleto(s) — total em aberto: R$ X | Clique-direito...' (`BoletosControl.cs:302-303`) | '{n} boletos na lista · A receber (sem protestados): R$ X · Protestados: R$ Y' |

#### Estados vazios

- **Nenhum boleto**: 'Nenhum boleto ainda. Importe os PDFs dos boletos ou lance um à mão.' ['Importar PDFs'] ['Lançar boleto'].
- **Pesquisa/aba sem resultado**: 'Nenhum boleto para "…" em A receber.' ['Limpar filtros'] ['Ver todos'].
- **Importar sem pasta**: pergunta a pasta dentro do fluxo.
- **Pasta configurada que sumiu**: 'A pasta {caminho} não foi encontrada.' ['Escolher outra pasta'] ['Tentar de novo'].
- **Sem PDFs novos**: pasta, quantos já importados, 'Abrir pasta', 'Trocar pasta'.
- **Pasta de notas não configurada**: uma vez, 'Para ligar as notas automaticamente, escolha a pasta das notas fiscais.'
- **Envio sem conta configurada**: aviso no topo ao abrir.
- **Envio sem nenhum contato**: 'Nenhum contato com e-mail cadastrado. Digite o e-mail ou cadastre em Enviar notas.'
- **Pesquisa de contato sem resultado**: 'Nenhum contato com "…". Se for um e-mail, pressione Enter para usar.'
- **Ações sem seleção**: desabilitadas com dica.
- **Boleto sem PDF / sem nota / arquivo sumido**: visível na coluna 'Anexos' e no painel.
- **'Procurar notas' sem resultado**: resumo por motivo e 'Ver quais'.

#### Regras que não podem mudar

1. Situações gravadas como inteiro: Aberto = 0, Pago = 1, Cancelado = 2, Protestado = 3 (`Boleto.cs:3-9`). Só os nomes na tela mudam ('A receber', 'Recebido').
2. 'A receber' (antigo filtro 'Aberto') mostra Aberto **e** Protestado; 'Protestado' só protestados; 'Pago' e 'Cancelado' só o próprio (`BoletosControl.cs:262-267`).
3. Total do rodapé: soma o valor dos boletos **visíveis** (após filtro e pesquisa) com estado Aberto apenas; protestados fora, com total próprio (`BoletosControl.cs:299-301`; confirmado, Q-B1).
4. Vencido = Aberto e vencimento < hoje. Pago, Cancelado e Protestado nunca são vencidos (`Boleto.cs:48`); protestado vencido aparece como 'Protestado' (confirmado, Q-B2).
5. Alerta = Aberto e vencimento ≤ hoje + 2 dias, incluindo os vencidos (`Boleto.cs:51-52`). Na tela os dois grupos são mostrados separados, sem mudar a regra.
6. Ordem padrão: vencimento crescente, empate por nome (`BoletoRepository.cs:25`). Ordenação por coluna compara data como data e valor como número.
7. Gravação: valor em texto invariante (ponto decimal), vencimento 'yyyy-MM-dd' (`BoletoRepository.cs:9-10`).
8. Pesquisa sem acento/maiúsculas sobre nome, valor ('1234,50' e '1234.50', passa a aceitar também '1.234,50'), vencimento 'dd/MM/aaaa', nosso número, nº da nota e palavra da situação (`BoletosControl.cs:307-333`).
9. Excluir boleto não apaga o PDF do disco.
10. Nome obrigatório; valor de 0 a 1.000.000.000 com 2 casas; nome, nosso número e nº da nota gravados com Trim (`BoletoForm.cs:43-51`, `:155-160`).
11. Leitura de PDF: cada **página** com linha digitável vira um boleto (parcela); PDF ilegível vira **um** boleto com o nome do arquivo, vencimento = hoje e valor 0 — a leitura nunca falha (`LeitorBoletoPdf.cs:57-91`). A tela passa a marcar esses campos como 'não lidos'.
12. Linha digitável FEBRABAN: dos 14 dígitos finais, 4 = fator de vencimento, 10 = centavos; centavos 0 = valor 0; fator < 1000 ignorado; vencimento = 07/10/1997 + fator e, se der antes de 22/02/2025, 22/02/2025 + (fator − 1000) (`LeitorBoletoPdf.cs:96-115`). Idêntica a `Despesas/Febraban.cs`.
13. Pagador: linha 'nome (4 a 70 caracteres) + CNPJ ou CPF formatado'; CNPJ sozinho na linha (beneficiário) não conta (`LeitorBoletoPdf.cs:26-30`, `:117-119`).
14. Nosso número e nº do documento: linha da ficha 'documento, espécie (1–3 letras), aceite S/N, data, nosso número'; documento vira o nº da nota. Sem isso, nosso número = linha só 'número-dígito' (ex.: 1334-0). Nunca o código cooperativa/beneficiário (ex.: 3069/3673030) (`LeitorBoletoPdf.cs:32-44`, `:121-132`).
15. Importação: só *.pdf da pasta principal, ordenados pelo nome; pula caminhos já usados (sem maiúsculas). A coluna `pagina` é acréscimo; arquivos antigos continuam contando como importados por inteiro (`ImportarBoletosForm.cs:30-34`).
16. Nº da nota no DANFE: primeira página, padrão 'Nº/N°/N.º/No' + número (com pontos de milhar ou 3–12 dígitos) (`LeitorNfePdf.cs:19-43`).
17. Comparação de nº de nota: tira pontos, pega o **primeiro** grupo de dígitos ('9028/001' → '9028') e tira zeros à esquerda; '000.009.028', '9028' e '9.028' casam (`LeitorNfePdf.cs:52-64`).
18. Dois PDFs de nota com o mesmo número: vale o mais recente pela data de criação; só a pasta principal (`LeitorNfePdf.cs:70-88`).
19. Ligação: ao lançar à mão, só se ainda não houver nota; na importação, para todos os importados com um único índice da pasta; no 'Procurar notas', só boletos **sem** nota e **com** número — nunca sobrescreve uma ligação existente (`VinculadorNfe.cs:100-134`).
20. Pasta de notas = `autoemail_pasta_nfe` (a mesma do Auto-Email); pasta de PDFs = `boletos_pasta_pdfs`.
21. Envio usa a conta SMTP do Auto-Email e registra cada envio no histórico do Auto-Email (e-mails separados por '; ', assunto, quantidade de anexos).
22. Anexos: o PDF do boleto vai se existir no disco; a nota vai se marcada (vem marcada quando existe).
23. Lembrança de contato: chave = nome do boleto, sem maiúsculas (`preferencia_cadastro_boleto`, nome COLLATE NOCASE); guarda o id do contato; gravada **só** se o envio der certo e um contato foi escolhido; ao reabrir, adiciona todos os e-mails do contato; contato apagado ou sem e-mail = não faz nada.
24. E-mail digitado à mão é validado e não entra duplicado.
25. Texto padrão: {nome}, {valor} (moeda pt-BR, ex.: R$ 1.325,41), {vencimento} (dd/MM/aaaa); assunto 'Boleto — {nome} (venc. {vencimento})'; mensagem 'Olá, / Segue em anexo o boleto. / Atenciosamente.'; vazio volta ao padrão (`ModeloEmailBoleto.cs:25-49`).
26. Salvar pastas: vazia aceita, preenchida inexistente recusada (`BoletosConfigForm.cs:177-193`).
27. Enter na mensagem do texto padrão pula linha (**regra faltante incluída**: hoje grava e fecha, `BoletosConfigForm.cs:87`, `:130`).


---

### 6.3 Clientes (MILITARI)

**Para que serve.** Guardar a ficha de cada cliente da MILITARI (empresa ou pessoa física), com endereço, contatos e representante, e gerar a ficha em PDF.

#### Tarefas

| Tarefa | Frequência | Passos hoje | Passos propostos |
|--------|-----------|-------------|------------------|
| Encontrar cliente e ver os dados | diária | 3 (pesquisar, duplo clique, ler no formulário de edição) | 2 (pesquisar, ler no painel) |
| Cadastrar empresa pelo CNPJ | semanal | 7 + espera sem aviso + comparativo técnico | 4 (CNPJ, conferir 'Dados encontrados', 'Usar dados', completar e 'Salvar') |
| Cadastrar pessoa física | semanal | 6+ (com caixinha escondida na data) | 5, só com campos do tipo |
| Endereço pelo CEP | semanal | 3 (CEP, emoji, número) | 2 (CEP — busca sozinha —, número) |
| Editar / desativar | semanal | 3, desativar escondido no canto | 2 ('Desativar' no painel, com Desfazer) |
| Excluir | rara | 3 | 3 (com alternativa 'Desativar') |
| Gerar ficha | semanal | 3 (+ ler caminho técnico) | 2 ('Gerar ficha', 'Abrir'/'Imprimir') |
| Representantes | rara | janela modal separada | aba 'Representantes' no módulo |
| Importar clientes (CSV) | rara | 6, escondido no ⚙ | 3 ('Mais › Importar clientes', escolher, 'Importar 120 clientes') |

**Encontrar e consultar**

1. Abrir 'Clientes': foco na pesquisa (Ctrl+F volta para ela).
2. A pesquisa ignora pontuação nos números ('12.345.678/0001-90', '12345678000190' e '0001-90' acham o mesmo cliente) e procura também em cidade, representante, e-mails e telefones (hoje não, `src/LD7Multitool/Modulos/Clientes/ClientesControl.cs:152-153`).
3. Filtro 'Ativos' / 'Inativos' / 'Todos'; coluna 'Situação' com 'Ativo'/'Inativo' e ícone. Padrão 'Todos', como hoje (Q-CL9).
4. Clique ou setas: painel de **leitura** com todos os dados e ações 'Editar', 'Gerar ficha', 'Copiar e-mail', 'Copiar telefone', 'Mais'. Ler não arrisca alterar.
5. Enter ou duplo clique: 'Editar'.
6. CPF/CNPJ sempre com máscara, venha de onde vier.

**Cadastrar empresa (CNPJ)**

1. 'Cadastrar cliente' (destaque, Ctrl+N). Pergunta 'É empresa ou pessoa física?' com 'Empresa (CNPJ)' já escolhida. Só aparecem os campos do tipo.
2. Título: 'Novo cliente · 0492' (código gerado, só leitura).
3. 'CNPJ' com máscara. Ao completar 14 dígitos: confere os dígitos verificadores; se errados, 'CNPJ inválido. Confira os números.' sem ir à internet (bloquear ou só avisar: Q-CL3). Se certos, busca sozinho; o botão 'Buscar CNPJ' (com texto, focável) continua.
4. Durante a busca: 'Buscando dados da empresa...' ao lado do campo, com 'Parar' (até 25 s).
5. Painel 'Dados encontrados': uma linha por campo com 'Atual' e 'Encontrado' e caixa marcada **só** quando o atual está vazio ou igual; 'Os dados batem em 3 dos 4 serviços consultados'; se a situação na Receita não for ATIVA: 'Atenção: empresa com situação BAIXADA na Receita' (ícone + texto).
6. 'Usar dados' aplica só o marcado (hoje sobrescreve tudo, inclusive com vazio, `ClienteForm.cs:467-476`). 'Ver fontes' abre o comparativo completo das 4 fontes, com 'diferente' escrito além da cor, tempos, campos extras (natureza jurídica, CNAE, porte, capital) e 'Usar só esta fonte' por coluna.
7. Completar inscrições e 'Representante'. No campo, a opção 'Cadastrar representante...' abre o mini-formulário sem sair do cliente.
8. Enter avança de campo. 'Salvar' (Ctrl+S, F8). Fechar com alterações: 'Descartar as alterações deste cliente?' ['Descartar'] ['Continuar editando'].
9. Ao salvar: 'Cliente 0492 salvo.' e a lista seleciona e rola até ele (limpando a pesquisa se ela o escondia).
10. CNPJ já usado: 'Este CNPJ já é do cliente 0492 · NOME. Não dá para cadastrar o mesmo CNPJ duas vezes.' ['Abrir 0492'] ['Voltar e corrigir']. Nada no registro muda antes de passar em todas as validações (hoje muda o objeto da lista, `ClienteForm.cs:519-539`).

**Cadastrar pessoa física**

1. 'Pessoa física (CPF)': 'Razão social' vira 'Nome completo' e aparece o grupo 'Dados pessoais' (RG, Estado civil, Sexo, Data de nascimento, Nacionalidade 'BRASILEIRA', Naturalidade). Em empresa, o grupo some.
2. Cada campo com rótulo próprio (hoje 'RG / Insc. Estadual', 'Sexo / Nascimento', 'Telefone / Celular / Site', 'Contato' com 3 caixas, `ClienteForm.cs:147-171`). 'Contato' vira grupo 'Pessoa de contato' (Nome, E-mail, Telefone).
3. 'Data de nascimento' digitável 'dd/mm/aaaa', pode ficar vazia ('Não informado'), sem caixinha escondida.
4. CPF com máscara e dígitos verificadores conferidos.
5. Trocar de tipo com documento digitado: 'Trocar para pessoa física? O CNPJ digitado será apagado.' Grava só o documento do tipo escolhido (hoje grava o escondido também, `ClienteForm.cs:521-522`).

**Endereço pelo CEP**

1. 'CEP' é o primeiro campo do grupo 'Endereço', máscara 00000-000.
2. Ao completar 8 dígitos busca sozinho; 'Buscar CEP' (com texto) continua. 'Buscando endereço...'; ao terminar, foco em 'Número'.
3. Rua ou bairro já preenchidos e diferentes: 'Trocar "Rua A" por "RUA B"?'
4. Mensagens separadas por caso (ver tabela).
5. 'Estado' = lista das 27 UFs (digitável); 'Cidade' texto. Asterisco só se o dono confirmar obrigatoriedade (Q-CL2) e, nesse caso, validado de verdade.

**Editar, desativar, reativar.** Título '0492 · NOME' e selo 'Ativo'/'Inativo'. Ação 'Desativar' / 'Reativar' na lista e no painel, sem confirmação forte: 'Cliente desativado.' ['Desfazer']. Ao mudar a razão social com comissões no nome antigo: 'Há 12 comissões com o nome antigo. Elas não mudam sozinhas.' (Q-CL8).

**Excluir.** Em 'Mais' (e Delete). 'Excluir o cliente 0492 · NOME? Vai para a Lixeira e pode ser restaurado por 30 dias. Se só não trabalha mais com ele, use Desativar.' ['Desativar'] ['Excluir cliente'] ['Voltar'] (foco em Voltar). Sai da barra principal (hoje colado em 'Editar', `ClientesControl.cs:26-27`).

**Gerar ficha.** No painel e no formulário salvo. 'Ficha de NOME pronta.' ['Abrir'] ['Imprimir'] ['Mostrar na pasta'] (caminho na dica). PDF aberto em outro programa: 'Feche a ficha anterior no leitor de PDF e tente de novo.' ['Tentar de novo']. CPF/CNPJ formatado na ficha. Texto longo quebra linha (melhoria; a ficha hoje é uma página só).

**Representantes.** Aba 'Representantes' ao lado de 'Clientes'. Colunas Nome, E-mail, Telefone, Outro telefone, Clientes (quantidade, clicável → filtra clientes) e selo 'Incompleto' (sem e-mail e sem telefones). Excluir: 'Excluir o representante JOÃO? Ele vai para a Lixeira por 30 dias; nesse tempo os 14 clientes dele mostram "JOÃO (na Lixeira)". Depois do prazo, ficam sem representante.' ['Excluir representante'] ['Voltar']. Nome repetido: 'Já existe um representante com esse nome. Salvar mesmo assim?'

**Importar clientes**

1. 'Mais › Importar clientes' e no estado vazio ('Trazer clientes do sistema antigo').
2. Escolher arquivo. Detecta sozinho separador (',' ou ';'), codificação (UTF-8 com/sem BOM ou Windows-1252) e cabeçalho por títulos reconhecidos. Com cabeçalho, colunas pelo título; sem cabeçalho, a ordem fixa das 18 colunas.
3. Prévia com situação por linha (ícone + palavra): 'Novo', 'Novo (código será criado)', 'Já cadastrado (mesmo código)', 'Já cadastrado (mesmo CPF/CNPJ)' (aviso novo, ver Q-CL11), 'Sem nome: não será importado'; e 'Representantes que serão criados: ...'.
4. Destaque 'Importar 110 clientes'. Gravação numa transação.
5. Resumo: 'Importação concluída: 110 clientes novos. 3 representantes foram criados só com o nome: complete os dados deles. 10 linhas não foram importadas (já cadastradas ou sem nome).' ['Ver representantes'] ['Desfazer'].
6. 'Como deve ser o arquivo?' recolhido.

#### Escondido hoje → onde passa a ficar

| Função | Hoje | Proposta |
|--------|------|----------|
| Buscar CNPJ | emoji 🌐 em Label, sem foco (`ClienteForm.cs:90`, `:358-372`) | automático + 'Buscar CNPJ' focável |
| Buscar CEP | emoji 🌐 (`:123`) | automático + 'Buscar CEP' |
| Fonte específica de CNPJ | combo 'Preencher com:' | 'Ver fontes' › 'Usar só esta fonte' |
| Motivo do erro de uma fonte | dica no cabeçalho | texto visível em 'Ver fontes' |
| Situação na Receita | linha do comparativo, não gravada | aviso destacado; gravar só se Q-CL6 |
| Salvar com F8 | só no rótulo 'Gravar (F8)' | mantido + Ctrl+S, na dica de 'Salvar' |
| Enter salva / Esc cancela | implícito | Enter avança; Esc pergunta se houve alteração |
| Editar com duplo clique | duplo clique | mantido + Enter; clique simples abre leitura |
| Desativar | caixa 'Ativo' no canto (`ClienteForm.cs:192`) | ação 'Desativar'/'Reativar' com Desfazer |
| Importar CSV | ⚙ | 'Mais › Importar clientes' e estado vazio |
| Representantes criados na importação | só a contagem final | lista na prévia + selo 'Incompleto' + pendência |
| Ordenar pelo cabeçalho | sem indicação | seta visível; padrão por razão social |
| Clientes sugerem nomes em Comissões | invisível (`ComissaoForm.cs:197-209`) | dica no campo em Comissões: 'Sugestões vêm do cadastro de Clientes' |
| Pesquisa por CPF/CNPJ | só sem pontuação | ignora pontuação |

#### Configurações

| Item | Proposta |
|------|----------|
| Importação na ⚙ | engrenagem sai do módulo; 'Mais › Importar clientes' |
| Formato CSV (18 colunas, vírgula, UTF-8) | detecção automática; ordem fixa como padrão sem cabeçalho; ajuda recolhida |
| Fontes de CNPJ | automático (resultado mais comum); comparativo em 'Ver fontes' |
| Tempos limite (25 s / 10 s) | internos; usuário vê 'Buscando...' e 'Parar' |
| Pasta das fichas (Fichas_Cadastrais ao lado do programa) | mantida; 'Mostrar na pasta' e 'Salvar como...' opcional |
| Data com caixinha | campo de data que pode ficar vazio |
| Máscaras | automáticas ao digitar e exibir, inclusive em dados importados/migrados (só exibição) |
| Código sorteado | **próximo livre** (sequencial), automático, selo no título (decidido, Q-CL4) |
| Representantes automáticos | mantidos, listados na prévia |

#### Mensagens

| Atual | Nova |
|-------|------|
| 'Excluir o cliente "<Razão social>"?' Sim/Não (`ClientesControl.cs:192-194`) | Ver 'Excluir' |
| 'Selecione um cliente para gerar a ficha.' (`:221-222`) | Botão desabilitado com dica 'Selecione um cliente na lista' |
| 'Ficha gerada em: <caminho> Abrir o PDF?' (`:234-236`) | 'Ficha de NOME pronta.' ['Abrir'] ['Imprimir'] ['Mostrar na pasta'] |
| 'Falha ao gerar a ficha:' + ex.Message (`:242-243`) | 'Não foi possível criar a ficha. Se ela estiver aberta no leitor de PDF, feche e tente de novo.' ['Tentar de novo'] ['Ver detalhes'] |
| 'Informe um CNPJ com 14 dígitos para consultar.' (`ClienteForm.cs:429-430`) | Embaixo do campo: 'Faltam números no CNPJ: são 14.' / 'CNPJ inválido. Confira os números.' |
| 'Nenhuma fonte retornou dados...' + lista técnica (`:450-453`) | Não encontrado: 'Não achamos esse CNPJ na Receita. Confira os números ou preencha à mão.' / Rede: 'Sem conexão com a internet, ou os serviços da Receita estão fora do ar. Preencha à mão ou tente de novo daqui a pouco.' ['Tentar de novo'] ['Ver detalhes'] |
| Exceções do HttpClient (`ServicoCnpj.cs:84`, `:104`, `:110`, `:234`) | Traduzidas: não encontrado, sem conexão, serviço ocupado (429), demorou demais |
| 'CEP não encontrado.' para tudo (`ClienteForm.cs:492-493`; `ServicoCep.cs:17-41`) | 'CEP incompleto: digite os 8 números.' / 'Não achamos esse CEP. Confira os números ou preencha o endereço à mão.' / 'Sem conexão com a internet. Preencha o endereço à mão ou tente de novo.' |
| 'Informe a Razão Social.' (`ClienteForm.cs:514-515`) | No campo, com foco: 'Preencha a razão social para salvar.' / 'Preencha o nome completo para salvar.' |
| 'Já existe um cliente cadastrado com esse CNPJ...' (`:532-536`) | 'Este CNPJ já é do cliente 0492 · NOME. Não dá para cadastrar o mesmo CNPJ duas vezes.' ['Abrir 0492'] ['Voltar e corrigir'] |
| 'Falha ao ler o arquivo:' + exceção, seguida de prévia vazia (`ImportarClientesForm.cs:53-54`, `:187-188`) | 'Não foi possível abrir o arquivo. Se ele estiver aberto no Excel, feche e tente de novo.' (sem prévia vazia) / 'O arquivo está vazio: nenhum cliente para importar.' |
| '<n> linha(s) lida(s) — <x> novo(s)..., <y> pulado(s).' (`:189`) | '120 clientes no arquivo: 110 serão importados, 10 já estão cadastrados e ficarão como estão.' |
| '<n> cliente(s) importado(s)...' (`ClientesConfigForm.cs:101-105`) | Ver resumo da importação |
| 'Excluir o representante "<nome>"? Clientes vinculados...' (`RepresentantesForm.cs:102-105`) | Ver 'Representantes' |
| 'Informe o nome do representante.' (`RepresentanteForm.cs:81-82`) | No campo: 'Preencha o nome para salvar.' |
| 'Concordância média entre as fontes: 75% ... Mais rápida: BrasilAPI (230 ms)' (`ComparativoCnpjForm.cs:49-51`) | 'Os dados batem em 3 dos 4 serviços consultados. Confira os campos marcados como diferente.' |
| (silêncio) cliente salvo | 'Cliente 0492 salvo.' com a linha selecionada |
| '0 cliente(s)' (`ClientesControl.cs:149`) | 'Nenhum cliente encontrado para "xyz".' ['Limpar filtros'] |

#### Estados vazios

- **Nenhum cliente**: 'Nenhum cliente cadastrado ainda.' ['Cadastrar cliente'] e link 'Trazer clientes do sistema antigo'.
- **Nenhum representante**: no campo do cliente, 'Cadastrar representante...'; na aba, 'Nenhum representante cadastrado.' ['Cadastrar representante'].
- **Pesquisa sem resultado**: 'Nenhum cliente encontrado para "xyz".' ['Limpar filtros'] ['Cadastrar "xyz" como novo cliente'].
- **Filtro 'Inativos' vazio**: 'Nenhum cliente inativo.'
- **Representante sem clientes**: '0 clientes', sem destaque de erro.
- **Arquivo ilegível ou de formato errado**: 'Este arquivo não parece uma lista de clientes: esperávamos colunas como código, razão social, CNPJ...' ['Como deve ser o arquivo?'].
- **Tudo já cadastrado**: 'Todos os clientes deste arquivo já estão cadastrados. Nada a importar.'
- **Comparativo parcial**: 'Dados de 2 dos 4 serviços (os outros não responderam).'
- **Sem internet**: 'Preencha à mão; dá para buscar depois.' O cadastro funciona sem internet.

#### Regras que não podem mudar

1. Código gerado pelo programa: 4 dígitos com zeros à esquerda (0000–9999), **o menor número livre** (decidido, Q-CL4; hoje é sorteado, `ClienteRepository.cs:113-129`). Um número está ocupado se algum código existente tiver o mesmo valor numérico ('492' ocupa 0492), inclusive de cliente na Lixeira; gerado ao abrir o formulário de novo cliente, nunca editável depois, único no banco ('codigo TEXT NOT NULL UNIQUE', `Database.cs:91`). **Correção**: código vindo do CSV é gravado como veio (qualquer texto, sem completar zeros, `ImportarClientesForm.cs:209-211`). A migração não pode exigir 4 dígitos nem reformatar: '492' e '0492' são clientes diferentes. A prévia da importação compara sem maiúsculas; o UNIQUE do banco diferencia.
2. CPF/CNPJ: o formulário grava só dígitos; máscara só para digitar e exibir (CPF '000.000.000-00', 11 dígitos; CNPJ '00.000.000/0000-00', 14 dígitos; corta o excesso). Comparações sempre **só pelos dígitos**, inclusive contra documentos antigos gravados com pontuação (importação e migração `cpf_cnpj`) — **regra faltante incluída** (`ClienteRepository.cs:95-110`).
3. Duplicidade de documento **bloqueia** o salvamento: documento do tipo escolhido não vazio, com dígitos iguais aos de cpf **ou** cnpj de outro cliente (ignorando o próprio Id). Documento vazio é permitido (`ClienteForm.cs:524-539`).
4. Única validação obrigatória hoje: razão social (cliente) e nome (representante). Campos gravados com Trim.
5. Tipo: Física = 0, Jurídica = 1. Novo cliente começa Jurídica, Ativo e Nacionalidade 'BRASILEIRA'. Física: CPF, RG, estado civil, sexo, nascimento, nacionalidade, naturalidade. Jurídica: CNPJ e busca de CNPJ. Inscrições estadual e municipal valem para os dois.
6. Sexo: '', 'Masculino', 'Feminino'. Estado civil: sugestões 'Solteiro(a)', 'Casado(a)', 'Divorciado(a)', 'Viúvo(a)', 'União Estável', aceitando texto livre. Nascimento opcional, 'yyyy-MM-dd' ou ''.
7. Lista por razão social; inativos continuam na lista (filtro 'Todos'). Pesquisa sem acento e sem maiúsculas sobre código, razão social, nome fantasia, CPF e CNPJ (ampliada, nunca reduzida).
8. Excluir representante não exclui clientes: ficam sem representante (ON DELETE SET NULL, exige conexão com FK). Inserir/atualizar cliente com FK ligada.
9. Consulta de CNPJ: 4 fontes em paralelo (BrasilAPI, ReceitaWS, CNPJ.ws, Minha Receita), 25 s, User-Agent obrigatório, tempo por fonte. HTTP 404 (e, na ReceitaWS, status ERROR com 'não encontrado'/'rejeitado') = 'não encontrado', não falha. Só com 14 dígitos.
10. Consolidação por maioria, campo a campo: ignora vazios; agrupa por valor normalizado (maiúsculas, sem acento, espaços colapsados, Trim); vence o maior grupo; empate pela ordem alfabética da chave normalizada; exibe a primeira grafia original do grupo vencedor; concordância = concordam / não vazios. O consolidado é o recomendado; o usuário pode escolher uma fonte.
11. Ao aplicar CNPJ: razão social e fantasia como vieram; logradouro, complemento, bairro, município e UF em MAIÚSCULAS; número como veio; CEP, telefone e e-mail só se não vierem vazios. Normalizações: CEP só dígitos; telefone o primeiro antes de '/', formatado '(00) 0000-0000' ou '(00) 00000-0000'; data 'dd/MM/yyyy'; capital 'R$ 0.000,00'. A mudança proposta (aplicar só o marcado) mantém essas transformações.
12. CEP: ViaCEP, 8 dígitos, 10 s; preenche logradouro, CEP (00000-000), UF, cidade e bairro em MAIÚSCULAS; não mexe em número nem complemento.
13. CSV: 18 colunas nesta ordem: código, razão social, nome fantasia, CPF/CNPJ, IE, endereço, CEP, UF, cidade, bairro, e-mail 1, e-mail 2, telefone 1, telefone 2, contato, e-mail do contato, telefone do contato, representante. Linhas curtas completadas com vazio; linhas vazias descartadas; aspas RFC 4180 ("" = uma aspa).
14. Importação **nunca sobrescreve**: pula sem razão social; pula código já existente ou repetido no arquivo (sem maiúsculas); código em branco gera código novo; prévia obrigatória.
15. Documento com exatamente 11 dígitos = Física (CPF); outro = Jurídica (CNPJ). 'telefone 2' vira Celular.
16. Representante casado pelo nome sem maiúsculas; inexistente é criado só com o nome e reaproveitado no mesmo arquivo.
17. Ficha PDF: A4, uma página; título 'Ficha Cadastral — <razão social>'; linha 'Código | Pessoa Física/Jurídica | Ativo/Inativo'; seções DADOS DO CLIENTE, DADOS PESSOAIS (só PF), ENDEREÇO, CONTATO, REPRESENTANTE ('(nenhum)' quando vazio — pode virar 'Sem representante' se o dono aceitar); vazio = '-'; rodapé 'Gerado em dd/MM/yyyy HH:mm:ss pelo LD7 Multitool'; arquivo '<código> - <razão social>.pdf' (inválidos → '_') em Fichas_Cadastrais ao lado do programa.
18. Clientes alimenta as sugestões em Comissões (razão social e nome fantasia + nomes já usados lá, sem repetir). Comissões guarda o nome como texto, sem vínculo; renomear ou excluir cliente não muda comissões.
19. Nenhum CPF/CNPJ ou dado de cliente em código, seed ou teste. Bancos com a coluna `cpf_cnpj` continuam sendo migrados.

---

### 6.4 Comissões (MILITARI)

**Para que serve.** Controlar a comissão de cada parcela das vendas: lançar a venda, anotar quando o cliente pagou, somar no fim do mês o que o vendedor tem a receber, pagar e imprimir a tabela.

**Vocabulário do módulo** (resolve o "Pago" ambíguo, `src/LD7Multitool/Modulos/Comissoes/ComissoesControl.cs:134-138`):

| Dado gravado | Situação na tela |
|--------------|------------------|
| paga = 0, vencimento ≥ hoje | A receber ('Vence em N dias' quando perto) |
| paga = 0, vencimento < hoje | Vencida há N dias |
| paga = 1, data_pagamento nula | Recebida (vai para o próximo fechamento) |
| paga = 1, data_pagamento preenchida | Paga ao vendedor em dd/mm/aaaa |

Os nomes 'A receber', 'Recebida' e 'Paga ao vendedor em dd/mm' valem **só na tela**; os PDFs (impressão e fechamento) mantêm os títulos da planilha ('Status da comissão', 'pag. comissão', Pago / Não pago) (decidido, Q-C1).

#### Tarefas

| Tarefa | Frequência | Passos hoje | Passos propostos |
|--------|-----------|-------------|------------------|
| Acompanhar | diária | abrir, filtrar, ler cor | abrir; clicar no total filtra |
| Lançar venda | semanal | 9 campos + 'Salvar parcelas' | 8 campos (% como texto) + 'Salvar venda' |
| Marcar recebidas | semanal | 3 (selecionar com Ctrl, botão, janela com caixinha, confirmar) | 2 (marcar caixas, 'Marcar recebida') |
| Desfazer pagamento | rara | 2, só no clique-direito | 2, na barra, com a escolha cliente/vendedor |
| Corrigir parcela | rara | 3 (janela de 12 campos) | 2 (painel) |
| Excluir parcelas | rara | 2 | 2 (com impacto em valores) |
| Fechar mês | mensal | 5+ (marcar pela cor, janela de data, Sim/Não do PDF) | assistente de 3 passos |
| Imprimir tabela | mensal | 3 + filtrar antes | 2 (escolher o que imprimir, 'Imprimir') |
| Importar planilha | configuração | 6, atrás do ⚙ | 3 (estado vazio/'Mais', abas pré-selecionadas, 'Importar') |
| % padrão | configuração | 3 | 1 (Ajustes, gravação automática) |

**Acompanhar**

1. Topo com os totais, todos clicáveis (filtram a tabela): 'Total de comissões' (antigo 'Comissão total' = SOMA da planilha), 'Recebidas' (antigo 'Pago' = SOMASE 'Pago'), 'A receber do cliente' (antigo 'Falta pagar'), 'Vencidas', 'A pagar ao vendedor' (antigo 'A pagar no fechamento'). **Correção**: Total e Recebidas continuam visíveis porque conferem com o Excel (11.350,18 / 8.736,02 / 2.614,16).
2. Com filtro ou pesquisa, os totais dizem 'Total dos 37 exibidos' e há 'Limpar filtros'. Filtros como etiquetas ('Situação: A pagar ao vendedor ×').
3. Filtro 'Situação' ganha 'Recebida (a pagar ao vendedor)' e 'Paga ao vendedor' além dos atuais.
4. Coluna 'Situação' com palavra + ícone (tabela de vocabulário).
5. Frase fixa: 'Ordem: vencimento, do mais antigo ao mais recente.' Cabeçalho sem seta clicável (regra).
6. Seleção com caixas por linha e contador fixo a partir de 1: '3 selecionadas · comissão R$ 412,30'.
7. Seleção e filtro — **regra corrigida**: a seleção sobrevive a pesquisa/filtro, mas o contador mostra 'M fora da vista' e toda ação em lote diz na confirmação ou no aviso quantas estão fora da vista, com 'Mostrar selecionadas'. Se o dono preferir, manter a regra atual de limpar a seleção ao filtrar.
8. Destaque único: 'Lançar venda'. 'Fechar mês' é botão comum com selo de pendência ('R$ 2.614,16').

**Lançar venda**

1. 'Lançar venda' (Ctrl+N).
2. Uma coluna, na ordem do papel: Cliente (sugestões visíveis, indicando as que vêm do cadastro de Clientes), Nota fiscal, Pedido, Valor total, Parcelas ('1x' = à vista, até 120), Primeiro vencimento (sem data escondida; vazio e obrigatório ou 'Hoje, 09/12/2026. Confira.' — Q-C9), Repetir a cada (30 dias; desabilitado com 1 parcela), Primeiro boleto.
3. 'Comissão de 10%' como texto com 'Alterar' (abre o campo; opção 'usar nas próximas vendas').
4. Ao sair de 'Nota fiscal', se já houver comissão com essa NF: 'A NF 23 já tem 5 parcelas lançadas para ARMEIRO. Lançar de novo?' ['Ver parcelas']. Aviso, não bloqueio (Q-C5).
5. 'Parcelas que serão criadas' abaixo, com 'Soma das parcelas = valor da nota' e a nota discreta 'a última parcela leva os centavos que sobram'. Antes de digitar: 'Preencha o valor e o número de parcelas para ver as parcelas.'
6. Enter avança; 'Salvar venda' (Ctrl+S, Ctrl+Enter). Campos de valor sem setas e sem roda.
7. Ao salvar: filtros que esconderiam as parcelas novas são limpos, as parcelas novas aparecem selecionadas e o aviso diz '13 parcelas lançadas para ARMEIRO.'
8. **Regra corrigida**: cada venda lançada grava um `venda_id` em todas as suas parcelas (coluna nova). Parcelas antigas e importadas ficam sem `venda_id`.

**Marcar recebidas**

1. Marcar as caixas. Barra de ações: 'Marcar recebida', 'Desfazer pagamento', 'Editar', 'Mais › Excluir', total selecionado.
2. 'Marcar recebida' grava direto, sem data (caso comum: vai para o próximo fechamento): '4 parcelas marcadas como recebidas. R$ 530,10 entram no próximo fechamento.' ['Desfazer'].
3. Link 'Já paguei o vendedor' na mesma barra: pede a data (obrigatória nesse caminho) e grava recebida + data.
4. Parcelas do lote que já têm data de pagamento ao vendedor **não são alteradas** e o aviso diz: '2 destas já foram pagas ao vendedor em 07/09 e não foram alteradas.' (hoje a data é apagada, `ComissoesControl.cs:473-484`; ver Q-C3).
5. Sem seleção, a barra não aparece.

**Desfazer pagamento.** Na barra: duas escolhas — 'O cliente ainda não pagou' (volta a A receber e apaga a data) e 'O vendedor ainda não recebeu' (mantém Recebida e só apaga a data). Confirmação com valores: 'Voltar 3 parcelas para A receber? 2 delas já foram pagas ao vendedor (R$ 140,00). A data desse pagamento será apagada e elas voltam para o próximo fechamento.' ['Voltar parcelas'] ['Voltar'] (foco no segundo).

**Corrigir parcela**

1. Clique abre o painel (Enter/duplo clique também).
2. 'Dados da venda' (cliente, NF, pedido, valor da NF) e 'Esta parcela' (boleto, vencimento, parcela, valor, %, comissão calculada).
3. 'Aplicar a todas as parcelas desta venda' — **regra corrigida**: só direto quando a parcela tem `venda_id`. Sem `venda_id`, o programa **sugere** as parcelas com mesma NF + cliente, mostra a lista exata e pede confirmação antes de alterar.
4. Situação com três opções em palavras: 'A receber' / 'Recebida (vai para o fechamento)' / 'Paga ao vendedor em [data]'. A data só é pedida na terceira e **nunca** é preenchida sozinha (hoje a edição põe hoje ao trocar para Pago, `ComissaoForm.cs:77-90`; Q-C2).
5. Com várias linhas selecionadas, 'Editar' só aparece se forem da mesma venda (`venda_id` ou agrupamento confirmado); senão, 'Selecione uma parcela para editar'.
6. Validação em linha: 'Informe o cliente', 'O valor da parcela precisa ser maior que zero' (melhoria; hoje aceita).

**Excluir parcelas**

1. 'Mais › Excluir' ou Delete.
2. 'Excluir 3 parcelas de ARMEIRO (NF 23), comissão R$ 397,62? 1 delas já foi paga ao vendedor em 07/09/2026 e sai do histórico. Vai para a Lixeira por 30 dias.' ['Excluir 3 parcelas'] ['Voltar'] (foco em Voltar). Diz quantas estão fora da vista, se houver.
3. 'Excluir venda inteira (13 parcelas)' no painel: com `venda_id`, direto para a confirmação; sem, mostra a lista sugerida e pede confirmação.

**Fechar mês (assistente)**

1. **Conferir.** Frase-guia: 'Comissões recebidas com vencimento de 08/08/2026 até hoje (o último fechamento cobriu até 07/08/2026).' ['Mudar período']. Tabela com caixas reais em grupos com título:
   - 'Recebidas — entram' (marcadas).
   - 'Recebidas de meses anteriores' (marcadas, ícone + 'De período anterior').
   - 'A receber deste período' (**visíveis e desmarcadas**, como hoje — regra corrigida).
   - 'A receber de meses anteriores (5)' (recolhido; equivale à caixa 'Mostrar também "Não pago" de antes do período').
   Total sempre visível e anunciado: 'Total a pagar: R$ 2.614,16 · 14 parcelas'. Marcar uma 'A receber' mostra: 'Ao registrar, esta parcela também será marcada como recebida.'
2. **Pagar.** 'Data do pagamento' (obrigatória; começa vazia, digitada sempre — decidido) e o destaque 'Registrar pagamento'. Confirmação com valores.
3. **Entregar.** 'Pagamento de R$ 2.614,16 registrado em 09/12/2026 (14 parcelas).' ['Abrir PDF'] ['Copiar tabela'] ['Abrir pasta'] ['Concluir']. Copiar mostra aviso não bloqueante 'Tabela copiada. Cole no Excel ou no WhatsApp.'
4. **Fechamentos registrados** — **regra corrigida**: cada fechamento passa a ser gravado numa tabela própria (data, período, ids das parcelas, total). A área 'Fechamentos' lista só esses, com 'Reabrir PDF' e 'Desfazer fechamento' (apaga a data e mantém Recebida; confirmação com valores). Pagamentos antigos (sem registro) aparecem em 'Pagamentos por data', só para consulta, sem 'Desfazer'.
5. Primeiro fechamento depois de importar: 'Este é o seu primeiro fechamento no programa. Confira se as parcelas antigas já foram pagas ao vendedor.' ['Marcar antigas como já pagas'] (pede data; confirmação com valores).
6. Vazio: 'Nada a pagar ao vendedor neste período. Último pagamento em 07/09/2026.' ['Mudar período'].

**Imprimir tabela**

1. 'Imprimir tabela' (Ctrl+P) abre a prévia com: 'O que imprimir' (Exibidas agora: 143 / Ano 2026 / Todas), 'Título' ('NOVA MILITARI' ou 'NOVA MILITARI (2026)'), 'Linhas para preencher à mão' (último usado, padrão 50).
2. Explica a numeração: 'Numeração da folha: 1 a 143, depois 144 a 193 em branco.' (regra atual; mudar para o Nº da tela só com Q-C4).
3. 'Imprimir' (impressora padrão) e 'Salvar PDF'. Depois: ['Abrir pasta'].
4. Nada exibido: 'Nenhuma parcela no filtro atual. Imprimir só a folha em branco?'

**Importar planilha**

1. No estado vazio ('Importar planilha') e em 'Mais › Importar planilha'.
2. Ao escolher o arquivo, lista de abas com contagem: '2026 (NOVA MILITAR) — 143 novas', '2025 — 210 novas', 'Resumo — sem tabela'. Pré-seleciona a aba com tabela reconhecida e ano mais recente.
3. Várias abas de uma vez — **regra corrigida**: um único conjunto de chaves para o lote inteiro (banco + abas já processadas), com a situação nova 'Repetida em outra aba (2025)'. Gravação numa transação.
4. Prévia com filtros 'Serão importadas' / 'Não serão importadas' e o motivo: 'Já existe no programa', 'Repetida nesta aba', 'Repetida em outra aba', 'Sem data de vencimento (linha 57 do Excel)'. Sem texto cinza de baixo contraste.
5. O % usado é o salvo em Ajustes (não o digitado e não salvo).
6. Resultado: '143 parcelas importadas da aba 2026. 12 não importadas: 10 já existiam, 2 sem data de vencimento.' ['Desfazer'] e as linhas novas destacadas.

**% padrão.** Visível no lançamento ('Comissão de 10% — Alterar') e em Ajustes › Comissões, com gravação automática e a frase 'Vendas já lançadas mantêm o percentual de quando foram lançadas.'

#### Escondido hoje → onde passa a ficar

| Função | Hoje | Proposta |
|--------|------|----------|
| Marcar como não pago | só clique-direito (`ComissoesControl.cs:178-184`) | 'Desfazer pagamento' na barra |
| Seleção múltipla | Ctrl/Shift, dica no rodapé | caixas + 'Selecionar todos os exibidos' |
| Soma das selecionadas | só com 2+ (`:428-432`) | contador a partir de 1 |
| Delete exclui | não indicado | na dica do botão; confirmação com foco em Voltar |
| Editar com dois cliques | duplo clique | painel no clique; Enter |
| Importar planilha | ⚙ | estado vazio + 'Mais' |
| % padrão | ⚙ | lançamento + Ajustes |
| Filtrar 'A pagar no fechamento' | não existe | totais clicáveis |
| Marcar no fechamento | realce da grade, clique alterna | caixas padrão, Espaço alterna |
| Copiar tabela | rodapé do fechamento | passo 'Entregar' |
| PDFs de fechamentos | só no Explorer | 'Fechamentos' e 'Abrir pasta' |
| Autocompletar de cliente | silencioso | lista de sugestões indicando a origem |
| Boleto em sequência | parágrafo de ajuda fixo | coluna 'Boleto' já preenchida na prévia + dica curta |
| Período sugerido | datas sem explicação | frase-guia com o último fechamento |

#### Configurações

| Item | Proposta |
|------|----------|
| % padrão (`comissoes_percentual_padrao`, 10%) | automático, texto no lançamento; Ajustes com gravação automática |
| Aba e arquivo .xlsx | aba detectada, várias abas; .xls explicado |
| Seletor de data com caixinha | opções explícitas ('O vendedor ainda vai receber' / 'Já paguei o vendedor em [data]') |
| Filtro 'Não pago de antes do período' | grupo recolhido |
| Período do fechamento | automático como hoje; 'Mudar período' |
| Pastas dos PDFs (Comissoes_Impressao, Fechamentos_Comissao) | mantidas; 'Abrir pasta'; 'Salvar em...' opcional (Q-C13) |
| Linhas em branco (`comissoes_linhas_em_branco`, 50, 0–1000) | na prévia de impressão |
| Título da impressão | padrão editável na prévia |
| Intervalo (7/14/15/21/28/30/mensal) | 'Repetir a cada', padrão 30 |

#### Mensagens

| Atual | Nova |
|-------|------|
| 'Informe o cliente.' (`NovaVendaForm.cs:221`; `ComissaoForm.cs:136`) | Em linha, com foco: 'Digite o nome do cliente para salvar a venda.' |
| 'Informe o valor da NF.' (`NovaVendaForm.cs:229`) | 'Digite o valor total da nota (maior que zero).' |
| 'Marcar N parcela(s) como não paga(s)?...' (`ComissoesControl.cs:495-498`) | Ver 'Desfazer pagamento' |
| 'Excluir a parcela 01/13 de "CLIENTE"...' / 'Excluir N parcelas?' (`:512-517`) | Ver 'Excluir parcelas' |
| 'Deixe a data desmarcada se o vendedor ainda vai receber...' (`DataPagamentoForm.cs:72-73`) | Opções 'O vendedor ainda vai receber (entra no próximo fechamento)' — padrão — e 'Já paguei o vendedor em [data]' |
| 'Pagamento registrado: N parcela(s)... Gerar o PDF...?' (`FechamentoComissaoForm.cs:312-317`) | Passo 'Entregar' do assistente |
| 'N parcela(s) copiada(s) — é só colar (Ctrl+V).' (`:359-360`) | Aviso: 'Tabela copiada. Cole no Excel ou no WhatsApp.' |
| 'Não foi possível gravar o PDF:' + ex.Message (`:335-336`; `ImprimirComissoesForm.cs:113-114`) | 'Não deu para salvar o PDF. Feche o PDF se estiver aberto ou escolha outra pasta.' ['Escolher pasta'] ['Tentar de novo'] ['Ver detalhes'] |
| (erro não tratado) abrir PDF sem leitor / copiar com área ocupada (`ImprimirComissoesForm.cs:119`; `FechamentoComissaoForm.cs:340`, `:358`) | 'O PDF foi salvo, mas não há programa para abri-lo neste computador.' ['Abrir pasta'] / 'Não deu para copiar agora. Tente de novo em alguns segundos.' |
| 'Não foi possível ler o arquivo como planilha .xlsx... Detalhe:' (`ComissoesConfigForm.cs:144-148`) | 'Este arquivo não abriu como planilha do Excel. Se for antigo (.xls), abra no Excel, use Salvar como e escolha "Pasta de Trabalho do Excel".' ['Ver detalhes'] |
| 'N parcela(s) importada(s). M linha(s) pulada(s)...' (`:158-161`) | Ver resultado da importação |
| 'A planilha não tem abas.' (`ImportarComissoesForm.cs:140`) | 'Esta planilha está vazia. Confira se escolheu o arquivo certo.' |
| 'Não encontrei nesta aba o cabeçalho...' (`PlanilhaComissoes.cs:53-55`) | 'Esta aba não tem a tabela de comissões (colunas Cliente, Vencimento e Valor da parcela). Escolha outra aba.' |
| 'Não foi possível ler esta aba:' + ex.Message / 'Aba sem dados.' (`ImportarComissoesForm.cs:164`, `:169`) | 'Não deu para ler esta aba. Feche a planilha no Excel e tente de novo, ou escolha outra aba.' / 'Esta aba não tem linhas de comissão.' |
| 'Sem vencimento válido — pulada' / 'Inválida — pulada' | 'Não será importada: a data de vencimento está vazia ou não é uma data (linha 57 do Excel).' |
| 'Serão impressas as N parcela(s) exibidas... use os filtros...' (`ImprimirComissoesForm.cs:35-36`) | Seletor 'O que imprimir' |
| 'SOMA: R$ 0,00 (0 de 0 parcela(s))' (`FechamentoComissaoForm.cs:290-296`) | 'Nada a pagar ao vendedor neste período. Último pagamento em 07/09/2026.' |

#### Estados vazios

- **Primeira vez**: 'Nenhuma comissão lançada ainda.' ['Importar planilha'] (traz o histórico do Excel, aba por aba, sem duplicar) ['Lançar venda']. 'Comissão padrão: 10%' como informação.
- **Filtro sem resultado**: 'Nenhuma parcela para "armeiro" em 2025.' ['Limpar filtros'].
- **Fechamento vazio** e **primeiro fechamento**: ver assistente.
- **Impressão sem parcelas**: pergunta da folha em branco.
- **Aba sem tabela**: marcada na lista de abas como 'sem tabela de comissões'.
- **Tudo já importado**: 'Todas as 143 parcelas desta aba já estão no programa.'
- **Lançar venda antes de digitar**: prévia com instrução, não uma parcela de R$ 0,00.
- **Parcela importada Recebida sem data**: mostra 'Vendedor ainda não recebeu', não um seletor com hoje.

#### Regras que não podem mudar

1. Ordem **sempre** por vencimento crescente (DateTime, nunca o texto) e, no mesmo dia, por Id. Vale para tabela, fechamento, prévia de importação e impressão. O cabeçalho não reordena.
2. Nº = posição na ordem de vencimento de **todas** as parcelas; não muda com filtro; é o mesmo no fechamento. Na impressão, o Nº é a numeração da folha (1..n) e continua nas linhas em branco.
3. Comissão = valor_parcela × percentual / 100, **sem arredondar por linha**. Totais somam os valores cheios; só a exibição usa 2 casas.
4. Percentual gravado em **cada** parcela; mudar o padrão (`comissoes_percentual_padrao`, 10% se ausente) não altera o histórico.
5. Divisão: parcela = floor(total/qtd × 100)/100 e a última leva a diferença. Exemplo: 17.230,40 / 13 → 12 × 1.325,41 + 1.325,48.
6. Rótulo da parcela: 'UNICA' com 1 parcela; senão '01/13' (dois dígitos nos dois números). A tela pode mostrar 'À vista' e '1 de 13'; o gravado não muda.
7. Boleto em sequência: se casa ^(\d+)-(\d)$, juntam-se os dígitos, soma-se o deslocamento, mantém-se a quantidade de dígitos e o hífen volta antes do último: 364-6, 364-7 ... 364-9, 365-0. Outro texto (PIX, vazio) se repete.
8. Vencimentos: 7, 14, 15, 21, 28 ou 30 dias (AddDays × i) ou 'Mensal (mesmo dia do mês)' = AddMonths(i). Padrão 30; intervalo desabilitado com 1 parcela; 1 a 120 parcelas.
9. Nova venda: obrigatórios só Cliente e Valor da NF > 0. Parcelas nascem paga = 0, data nula. NF, pedido e boleto opcionais.
10. Dois estados gravados: paga (o cliente pagou) e data_pagamento (dia em que o vendedor recebeu). Data só existe com paga = 1; marcar como não pago apaga a data.
11. 'Marcar recebida' na tela principal: data **opcional e vazia por padrão**. Sem data, a parcela espera o próximo fechamento. O componente de data é o mesmo usado em Boletos (regra corrigida: vazio por padrão nos dois).
12. Período sugerido: 'até' = hoje; 'de' = dia seguinte ao maior vencimento entre as parcelas com data_pagamento; sem nenhuma, dia 1 do mês atual; se 'de' > 'até', 'até' − 1 mês + 1 dia.
13. Candidatas do fechamento: data nula e vencimento ≤ 'até'; de antes de 'de' entram sempre as paga = 1 e as paga = 0 só quando pedidas. Marcadas por padrão as paga = 1.
14. Registrar: data **obrigatória**; grava paga = 1 + data em todas as marcadas, inclusive as A receber marcadas à mão. As acertadas saem da lista.
15. Totais sobre o conjunto filtrado: Total = Σ comissão; Recebidas (antigo Pago) = Σ das paga; A receber = Total − Recebidas; Vencidas = Σ de paga = 0 e vencimento < hoje; A pagar ao vendedor = Σ de paga = 1 e data nula. (O cartão do Início usa todas as parcelas.)
16. Pesquisa sem maiúsculas/acentos em NF, boleto, cliente, pedido, parcela, situação, valor da NF (0,00 pt-BR), valor da parcela (0,00 pt-BR e 0.00 invariante), vencimento e data de pagamento dd/MM/aaaa. A palavra da situação passa a aceitar os termos novos e os antigos.
17. Filtro de ano a partir dos anos de vencimento existentes, do mais recente ao mais antigo, mantendo a escolha.
18. Autocompletar: nomes já usados + razão social e nome fantasia de Clientes, sem repetir (ignorando maiúsculas).
19. Importação — cabeçalho: nas 15 primeiras linhas, a com mais títulos reconhecidos, exigindo Cliente, Vencimento e Valor da parcela; só células de texto; ordem das regras importa (Valor da parcela antes de Parcela; Comissão antes de Pedido); títulos normalizados (º/° → o, sem acento, espaços únicos).
20. Importação — linhas: ignorar em silêncio linhas-modelo (sem cliente, sem NF, valor 0); sem vencimento válido = não importada com motivo; parcela gravada como data serial ≥ 367 → 'dd/MM' = parcela/total; percentual = round(comissão/parcela × 100, 2) se em (0,100], senão o padrão; status 'pago'/'paga' normalizado → paga; data de pagamento lida só se paga.
21. Importação — duplicidade: chave = NF | boleto | parcela normalizados + vencimento yyyy-MM-dd + valor da parcela 0.00 invariante; pula se existe no banco, na mesma aba **ou em outra aba do mesmo lote**. Só .xlsx, arquivo pode estar aberto no Excel. A planilha real nunca é versionada nem usada como seed.
22. Gravação: valores em texto invariante, datas ISO, inserção em lote numa transação.
23. Impressão: A4 deitado, 12 colunas (Nº, Nota fiscal, Nº b, Cliente, REF. Pedido, Valor NF, Vencimento, Nº de parcelas, Valor da parcela, Comissão, Status da comissão, pag. comissão), grade pontilhada (traço 2/3, 0,4 pt) e contorno contínuo, título só na 1ª página, 'Página N'; moeda com 'R$' à esquerda e número à direita; NF/pedido só com dígitos, mais de 3 e sem zero à esquerda, com separador de milhar; linhas em branco continuam a numeração; a última página é completada quando linhas > 0; quantidade lembrada.
24. PDF do fechamento: 9 colunas (sem Nº, Status e data), zebrado, 'SOMA:' no fim, título 'Comissão MILITARI — fechamento', subtítulo com período, quantidade e data/hora; arquivo 'Comissão yyyy-MM-dd a yyyy-MM-dd.pdf' em Fechamentos_Comissao; se estiver aberto, grava ao lado com a hora. (Acrescentar a data do pagamento ao PDF é melhoria a confirmar, Q-C6.)
25. Cópia do fechamento: texto separado por tabulação com cabeçalho 'Nota fiscal, Nº b, Cliente, REF. Pedido, Valor NF, Vencimento, Nº de parcelas, Valor da parcela, Comissão' e última linha com 'SOMA:' e o total.
26. Comissão geral: não há separação por vendedor.
27. `venda_id` e a tabela de fechamentos são acréscimos: nenhuma parcela existente é reagrupada ou alterada pela migração.


---

### 6.5 Despesas (Lojão da 7)

**Para que serve.** Lembrar as contas fixas da loja (água, luz, telefone, cartões, impostos), guardar onde e com que senha tirar cada 2ª via, e mostrar o que já chegou, o que falta e o que venceu.

**Dois níveis para "como a conta chega"** (regra corrigida; mapeia 1:1 os dois campos que já estão no banco, `src/LD7Multitool/Modulos/Despesas/Despesa.cs:5-28`):

| Pergunta | Opções na tela | Campo no banco |
|----------|----------------|----------------|
| 'Como a conta chega?' | 'Pelo site' / 'Por e-mail' / 'Alguém traz' / 'Por telefone' | Forma: Portal / Email / Terceiro / Telefone |
| 'O programa busca sozinho?' | 'Não, eu lanço' / 'Sim, pela pasta onde salvo as 2ª vias' / 'Sim, pelo e-mail das contas' / 'Sim, consultando o site' (em Avançado) | Método: Nenhum / Pasta / Email / Http |

Assim continuam possíveis 'site, mas lanço à mão' e 'chega por e-mail, sem busca', que é o estado de fábrica dos 25 itens (`CatalogoInicial.cs:131-143`).

#### Tarefas

| Tarefa | Frequência | Passos hoje | Passos propostos |
|--------|-----------|-------------|------------------|
| Ver o que falta e o que venceu | diária | 1 + deduzir pela cor | 1 (contadores com palavra) |
| Buscar contas | semanal | 2 (primeira vez não faz nada) | 1 + resultado ao vivo com 'Corrigir' |
| Tirar 2ª via no site | mensal | 5 (3 pelo clique-direito, dados só no 'Editar') | 3 ('Abrir site', 'Copiar login', 'Copiar senha') |
| Lançar conta à mão | mensal | 4–6 (código de barras à mão) | 2 (arrastar PDF, 'Salvar') |
| Marcar paga | mensal | 2, só no clique-direito | 1 ('Marcar paga' na conta, com Desfazer) |
| Histórico do item | mensal | janela separada | seção no painel do item |
| Cadastrar/editar item | configuração | criar só pelo clique-direito | 'Cadastrar item' visível |
| Configurar busca de um item | configuração | máscara com *, JSON, testar fora do formulário | arquivo/e-mail de exemplo + 'Testar busca' |
| Pasta e e-mail das contas | configuração | ⚙, IMAP/porta/SSL, sem teste | Ajustes; e-mail + senha + 'Testar e salvar' |
| Excluir/desativar item | rara | excluir só no clique-direito, desativar escondido | 'Desativar' no painel; excluir em 'Mais' |
| Copiar código de barras | mensal | 1 no clique-direito, só a última conta | 'Copiar código' em cada conta a pagar |

**Ver o que falta e o que venceu**

1. Abrir 'Despesas'. No topo, contadores clicáveis com palavra e ícone: 'Faltam 4 contas', '2 vencidas', '3 vencem em até 3 dias', 'Precisam de atenção: 2'.
2. Coluna 'Situação' sempre com palavra: 'Falta a conta', 'Vencida há 5 dias', 'Vence em 2 dias', 'A pagar', 'Paga', 'Cancelada', 'Inativo', 'Nenhuma conta ainda', 'Precisa completar'. Precedência igual à de hoje (inativo > vencida > falta a conta > situação), com o alerta de 3 dias incluído depois de 'vencida'.
3. **Vencidas e a pagar consideram todas as contas do item**, não só a última (hoje só a última, `DespesasControl.cs:227-228`, `:309-310`); com mais de uma: '2 contas a pagar'.
4. Colunas: 'Mês da conta' (antes 'Última'), 'Vencimento', 'Valor', 'Situação', 'Como chega' ('Por e-mail, busca sozinho' / 'Pelo site, você lança' / 'Alguém traz').
5. Rodapé: 'A pagar: R$ 1.234,00 em 7 contas' (soma de todas as contas a pagar; o número antigo 'último(s) em aberto' pode aparecer como detalhe se o dono quiser, Q-D7).
6. Destaque: 'Buscar contas'. 'Lançar conta' vira ação do item.

**Buscar contas**

1. 'Buscar contas'. Se nenhum item busca sozinho: 'Nenhuma conta está configurada para chegar sozinha. Comece pelas que chegam por e-mail ou que você baixa do site.' ['Configurar busca'] ['Agora não'] (hoje só uma caixa 'Nada a buscar', `DespesasControl.cs:364-371`).
2. Janela/painel com **todos os itens desde o início**, estado ao vivo com palavra e ícone: 'Aguardando', 'Buscando', '2 contas novas', 'Nada novo', 'Precisa configurar', 'Erro'. Progresso 'Buscando contas: 3 de 12 — CELESC'. 'Parar'.
3. 'Precisa configurar' e 'Erro' sobem para o topo, cada um com 'Corrigir' que abre o item (ou Ajustes) no campo certo. Hoje 'precisa configurar' aparece como 'ignorado' em cinza (`ServicoColeta.cs:48-52`).
4. Contas vindas sem valor: 'Conta sem valor — completar' ['Completar'] (abre a conta com o PDF ao lado).
5. Parar: 'Busca interrompida. 8 de 12 itens verificados; as contas encontradas até aqui foram salvas.' e mostra o que já terminou.
6. Fim: 'Pronto: 5 contas novas. 2 itens precisam de atenção.' Sem referência a cor.
7. 'Buscar este item' no painel do item e 'Testar busca' no cadastro.

**Tirar 2ª via no site**

1. Selecionar o item: painel 'Acesso' com 'Site' ['Abrir site'], 'Como tirar a 2ª via' (Observações, sempre visíveis) e linhas 'Login', 'Senha', 'CPF/CNPJ' (com máscara), 'Código da conta', cada uma com ['Copiar'].
2. 'Abrir site' abre o navegador; o painel continua visível para ir e voltar.
3. 'Senha copiada. Ela sai da área de transferência em 30 segundos.' (Q-D5).
4. Senha que não abre: no lugar dela, 'Senha salva em outro computador. Digite de novo.' com campo pronto.

**Lançar conta**

1. No painel do item, 'Lançar conta' (Ctrl+N com item selecionado). Primeiro campo: 'Arraste o PDF aqui ou escolha o arquivo'.
2. Com PDF: preenche Vencimento, Valor, **Código de barras** e Mês da conta, com 'Lido do PDF' ao lado de cada um (hoje a linha digitável não é preenchida, `LancamentoDespesaForm.cs:155-172`, o que gera duplicata com a busca por pasta).
3. 'Código de barras': colar preenche valor e vencimento; código não reconhecido é avisado ali.
4. 'Mês da conta' como seletor mês/ano, sugerido pela regra atual e editável. Texto inválido não é trocado em silêncio.
5. Caixa 'Esta conta já foi paga' (desmarcada) — **regra corrigida**: lançar já paga continua possível em um passo. A lista completa de situações (incluindo 'Cancelada') fica em 'Mais opções' no lançamento, para não perder o que existe hoje.
6. Antes de gravar, se já existe conta do item com o mesmo código de barras: 'Esta conta já foi lançada em 05/11. Lançar de novo mesmo assim?'
7. PDF com várias parcelas: 'Este PDF tem 3 boletos. Lançar os 3?' (hoje usa só o primeiro).
8. Arquivo vinculado pode ser tirado ('Tirar PDF').
9. 'Salvar' (Ctrl+S).

**Marcar paga.** Cada conta a pagar no painel tem 'Marcar paga': 'Conta de 11/2026 marcada como paga.' ['Desfazer']. Contas canceladas não mostram o botão. No histórico, 'Marcar paga' / 'Marcar a pagar' conforme a linha. O clique-direito 'Marcar última conta como paga' continua, mas não age em conta cancelada e avisa quando não há conta.

**Histórico do item.** Seção no painel: contas da mais nova para a mais antiga; situação por palavra; 'Veio por: e-mail / pasta / site / à mão'; 'Abrir PDF' (link de texto); 'Copiar código'. PDF ausente: 'O PDF desta conta não está mais em \<pasta\>.' ['Procurar arquivo']. Excluir conta vinda da busca: 'Apagar esta conta? Ela veio do arquivo X. Para ela não voltar na próxima busca, esse arquivo será ignorado.' (comportamento de ignorar a confirmar, Q-D6; hoje ela volta). Editar o código de barras atualiza também a identidade da conta, sem quebrar a regra de chave única (hoje não, `LancamentoDespesaRepository.cs:89-108`).

**Cadastrar/editar item**

1. 'Cadastrar item' visível na barra e no estado vazio (hoje só no clique-direito, `DespesasControl.cs:195`).
2. Uma página com seções: 'Item' (Nome, Empresa, 'Vence todo dia [__]' / 'Varia'), 'Como a conta chega' (dois níveis), 'Acesso ao site' (Site, Código da conta, CPF/CNPJ com máscara, Login, Senha com 'Mostrar'), 'Como tirar a 2ª via' (texto livre, Enter pula linha).
3. Senha ilegível: aviso no campo; salvar só muda a senha se o usuário digitar uma nova (hoje apaga, `DespesaForm.cs:71`, `:299`).
4. 'Desativar item' / 'Reativar item' como ação, com 'Itens inativos não são buscados nem contados como pendentes.'
5. 'Salvar' (Ctrl+S, F8). Título com o nome do item.
6. Reordenar ('Mover para cima/baixo') só se o dono quiser (Q-D10).

**Configurar a busca de um item**

1. 'Sim, pela pasta': ['Escolher um PDF de exemplo']. O programa propõe 'Arquivos cujo nome contém: celesc, haras' e mostra 'Encontrados agora na pasta: 2 arquivos' com a lista. A máscara com * fica editável em Avançado.
2. 'Sim, pelo e-mail': ['Escolher um e-mail de exemplo'] lista os últimos e-mails com PDF; escolher preenche remetente e assunto (editáveis).
3. 'Sim, consultando o site' (Avançado): roteiro JSON validado **ao salvar**, em português ('O roteiro tem um erro perto da linha X'; 'O roteiro precisa de pelo menos um endereço de site'), e 'Testar roteiro'. Texto recomendando 'pela pasta' para sites difíceis.
4. 'Testar busca' no próprio formulário: 'Achei 1 conta: R$ 189,90, vence 15/12.'
5. Só os campos da opção escolhida aparecem. Para 'pelo e-mail', aviso: 'Os PDFs dos e-mails são guardados na pasta das 2ª vias.'

**Pasta e e-mail das contas (Ajustes › E-mail e Pastas)**

1. Pasta das 2ª vias pré-preenchida com a pasta Downloads do usuário: 'É aqui que você salva as 2ª vias?' ['Trocar pasta'].
2. E-mail das contas: 'Seu e-mail' + 'Senha' (com 'Mostrar'). Servidor, porta (993) e segurança deduzidos pelo domínio; campos em Avançado.
3. ['Testar e salvar'] com resultado simples; senha recusada em Gmail/Outlook mostra o passo a passo da senha de app. ['Salvar sem testar'] também existe.
4. 'Olhar arquivos e e-mails dos últimos [60] dias' em Avançado.
5. 'As senhas ficam guardadas só neste computador e neste usuário do Windows.'

**Excluir item.** 'Mais › Excluir item': 'Excluir CELESC — Lojão e as 14 contas registradas nele? Vai para a Lixeira e pode ser restaurado por 30 dias. Os PDFs continuam na pasta. Se quiser só parar de acompanhar, use Desativar.' ['Desativar'] ['Excluir item'] ['Voltar'].

#### Escondido hoje → onde passa a ficar

| Função | Hoje | Proposta |
|--------|------|----------|
| Cadastrar item | clique-direito | botão + estado vazio |
| Excluir item | clique-direito | 'Mais' do painel, com 'Desativar' sugerido |
| Copiar login/senha | clique-direito (`DespesasControl.cs:187-188`) | 'Copiar' no painel 'Acesso' |
| Copiar código de barras | clique-direito, só a última | 'Copiar código' em cada conta |
| Marcar paga | clique-direito na tela principal | 'Marcar paga' em cada conta, com Desfazer |
| Buscar só este item | clique-direito | 'Buscar este item' e 'Testar busca' |
| Histórico / editar conta por duplo clique | duplo clique | seção no painel; Enter |
| F8 grava | rótulo | dica do 'Salvar', em todos os formulários |
| Enter grava (inclusive em Observações) | AcceptButton | Enter pula linha; Ctrl+S/F8 salvam |
| Pasta, e-mail, dias | ⚙ sem texto | Ajustes + 'Corrigir' no resultado da busca |
| Desativar (Ativo) | caixa no cabeçalho | ação 'Desativar/Reativar' |
| Como tirar a 2ª via | só no 'Editar' ou no aviso 'Sem portal' | sempre visível no painel |
| Ordenar pelo cabeçalho | sem indicação | seta; padrão = ordem do relatório |
| Filtro 'Com coleta automática' | lista 'Mostrar:' | 'Buscam sozinhas', mais 'Vencem em até 3 dias' e 'Precisam de atenção' |
| Pasta dos anexos de e-mail | invisível (`ColetorEmail.cs:189-194`) | 'PDFs guardados em: ...' ['Abrir pasta'] no painel |

#### Configurações

| Item | Vira automático | Avançado |
|------|-----------------|----------|
| Pasta de downloads (`despesas_pasta_downloads`) | Downloads do usuário, com confirmação | — |
| Dias de busca (`despesas_dias_busca`, 7–730, 60) | — | sim |
| Servidor IMAP, porta 993, SSL/STARTTLS | pelo domínio | sim |
| Usuário/senha IMAP, senha de app | assistente com teste | — |
| DPAPI | invisível; pendência quando não abre; nunca apagar ao salvar | — |
| Máscara com curingas | 'PDF de exemplo' gera a regra | máscara crua |
| Filtro de e-mail | 'E-mail de exemplo' | campos editáveis |
| Roteiro JSON | — | sim, validado ao salvar, com teste |
| Forma × Método | dois níveis | — |
| Dia do vencimento (0 = varia) | 'Vence todo dia [__]' / 'Varia' | — |
| Mês da conta em texto | seletor mês/ano | — |

#### Mensagens

| Atual | Nova |
|-------|------|
| 'O item "\<nome\>" não tem coleta automática configurada. Abra "Editar item" → aba...' (`DespesasControl.cs:353-356`) | '\<nome\> ainda não chega sozinho. Escolha como a conta chega e o programa passa a buscá-la.' ['Configurar agora'] ['Agora não'] |
| 'Nenhum item está com coleta automática ligada...' (`:366-370`) | Ver 'Buscar contas', passo 1 |
| 'Excluir o item "\<nome\>" e todas as contas lançadas nele?' (`:404-406`) | Ver 'Excluir item' |
| 'O item "\<nome\>" não tem endereço de portal cadastrado. Observações:...' (`:447-450`) | 'Este item não tem site cadastrado. Como tirar a 2ª via: \<obs\>.' ['Adicionar site'] |
| 'Não foi possível abrir o endereço:' + ex.Message (`:460-461`) | 'Não conseguimos abrir o site deste item. Confira o endereço (precisa começar com https://).' ['Corrigir endereço'] |
| 'Este item não tem {login\|senha\|linha digitável} guardada(o).' (`:487-488`) | Login: 'Este item ainda não tem login.' ['Adicionar login'] / Senha ilegível: 'A senha foi salva em outro computador. Digite de novo.' ['Digitar senha'] / Código: 'A última conta não tem código de barras. Abra a conta e cole o código, ou leia o PDF.' |
| '{Login\|Senha\|Linha digitável} copiada(o) para a área de transferência.' (`:492`) | Junto do botão: 'Senha copiada' / 'Login copiado' / 'Código copiado' |
| 'Informe o nome do item.' (`DespesaForm.cs:282-283`) | Embaixo do campo: 'Dê um nome ao item, por exemplo: Luz — Loja.' |
| 'Não foi possível ler a linha digitável deste PDF...' (`LancamentoDespesaForm.cs:160-164`) | 'Não encontramos o código de barras neste PDF (pode ser uma foto ou uma fatura sem boleto). O arquivo ficou guardado na conta. Digite o valor e o vencimento, ou cole o código de barras.' |
| 'Informe um valor válido (ex.: 189,90).' (`:179-180`) | Embaixo do campo: 'Digite o valor em reais, por exemplo 189,90.' |
| 'Excluir a conta de \<MM/aaaa\> (\<valor\>)? (O arquivo PDF não é apagado.)' (`HistoricoDespesaForm.cs:152-155`) | 'Excluir a conta de \<mês\> (\<valor\>)? O PDF continua na pasta.' + frase do arquivo ignorado quando veio da busca. ['Excluir conta'] ['Voltar'] |
| 'Esta conta não tem um PDF disponível.' (`:166-169`) | Sem PDF: 'Esta conta não tem PDF.' ['Anexar PDF'] / Sumido: 'O PDF desta conta não está mais em \<pasta\>.' ['Procurar arquivo'] |
| 'A pasta informada não existe.' (`DespesasConfigForm.cs:170-171`) | 'Essa pasta não foi encontrada neste computador.' ['Trocar pasta'] |
| 'Preparando a busca de N item(ns)...' / 'Buscando: \<item\>...' | 'Buscando contas: 3 de 12 — \<item\>' |
| 'Busca cancelada.' (`ColetaForm.cs:100`) | 'Busca interrompida. 8 de 12 itens verificados; as contas encontradas até aqui foram salvas.' |
| 'Busca concluída — N conta(s) nova(s)...; K com erro (linhas em vermelho).' (`:124-126`) | 'Pronto: 5 contas novas. 2 itens precisam de atenção (no topo).' |
| 'Sem coleta automática configurada.' (`ServicoColeta.cs:44`) | 'Este item não chega sozinho.' ['Configurar'] |
| 'Nada novo encontrado.' (`:76`) | 'Nenhuma conta nova.' + detalhe ('Nenhum arquivo novo com "celesc" no nome na pasta Downloads' / 'Nenhum e-mail novo de "generation" nos últimos 60 dias') |
| 'Já estava tudo cadastrado.' (`:102`) | 'Nada novo: as contas encontradas já estavam registradas.' |
| 'Falha de conexão com o portal:' + ex.Message (`:116`) | 'Não conseguimos falar com o site da empresa (fora do ar ou endereço mudou). Tente mais tarde ou use "pela pasta".' |
| 'O portal demorou demais para responder.' (`:117`) | 'O site da empresa não respondeu em 45 segundos. Tente de novo mais tarde.' |
| ex.Message cru (MailKit, Regex) (`:118`) | Tabela 5.1; regra inválida: 'O roteiro deste item tem um erro na regra de busca (Avançado).' ['Abrir item'] |
| 'Configure a pasta de downloads no botão ⚙ do módulo.' (`ColetorPasta.cs:25`) | 'Falta escolher a pasta onde você salva as 2ª vias.' ['Escolher pasta'] |
| 'A pasta de downloads não existe: \<pasta\>' (`:27`) | 'A pasta \<pasta\> não existe mais neste computador.' ['Escolher outra pasta'] |
| 'Preencha "Máscara do arquivo" no item...' (`:29`) | 'Falta dizer qual arquivo é deste item.' ['Escolher um PDF de exemplo'] |
| 'Configure a conta de e-mail (IMAP) no botão ⚙ do módulo.' (`ColetorEmail.cs:37`) | 'Falta informar o e-mail onde as contas chegam.' ['Configurar e-mail'] / senha ilegível: 'A senha do e-mail foi salva em outro computador. Digite de novo.' |
| 'Preencha o remetente e/ou o assunto do e-mail no item.' (`:39`) | 'Falta dizer qual e-mail traz esta conta.' ['Escolher um e-mail de exemplo'] |
| 'Configure a pasta de downloads no ⚙ (é onde os anexos são salvos).' (`:41`) | 'Falta escolher a pasta onde os PDFs dos e-mails serão guardados.' ['Escolher pasta'] |
| 'Preencha a receita de consulta (JSON)...' (`ColetorHttp.cs:48`) | 'Este item consulta o site, mas o roteiro está vazio. Prefira "pela pasta".' ['Trocar forma'] |
| 'Receita de consulta inválida (JSON):' + ex.Message (`:61`) | Validado ao salvar; na busca: 'O roteiro deste item tem erro.' ['Abrir item'] |
| 'A receita não tem nenhum passo.' / 'Um dos passos da receita está sem "url".' (`:71`, `:112`) | Validado ao salvar: 'O roteiro precisa de pelo menos um endereço de site.' |

#### Estados vazios

- **Primeira abertura**: faixa 'Seus 25 itens de despesa já estão aqui. Para começar: 1) confirme a pasta onde você salva as 2ª vias, 2) informe o e-mail onde as contas chegam (opcional), 3) preencha login e senha dos sites que você usa.' com progresso '2 de 3 feitos'.
- **Primeiro 'Buscar contas'**: abre o assistente de busca.
- **Item sem conta**: 'Nenhuma conta ainda.' ['Lançar primeira conta'].
- **Filtro sem resultado**: 'Nenhum item com esse filtro.' ['Limpar filtros']; ações do item desabilitadas sem seleção.
- **Todos os itens excluídos**: 'Nenhum item de despesa.' ['Cadastrar item'] e, com aprovação do dono, ['Recarregar a lista padrão de 25 itens'] (Q-D11; hoje o catálogo não volta).
- **Histórico vazio**: 'Nenhuma conta registrada para este item.' ['Lançar conta'] e, com busca configurada, ['Buscar agora'].
- **Configurações nunca preenchidas**: pasta pré-preenchida; e-mail opcional com 'Pular'.
- **Banco de outro computador**: 'As senhas foram salvas em outro computador. 12 itens e o e-mail precisam da senha de novo.' ['Revisar'].
- **Busca sem novidade**: 'Tudo em dia: nenhuma conta nova', com os itens que precisam de configuração à parte.
- **Conta sem valor vinda da busca**: situação 'Precisa completar' até informar o valor.

#### Regras que não podem mudar

1. Item recorrente (Despesa: nome, fornecedor, forma, método, site, identificador, documento, login, senha, dia de vencimento, filtros, roteiro, observações, ativo, ordem) separado da conta do mês (LancamentoDespesa: competência, vencimento, valor, linha digitável, situação, arquivo, origem, coletado_em, chave_origem).
2. Chave de origem nunca vazia, única por item (índice único despesa_id + chave_origem; INSERT OR IGNORE devolve falso se existe). Formatos: 'linha:\<só dígitos\>'; 'arquivo:\<nome em minúsculas\>'; 'email:\<UID\>:\<anexo em minúsculas\>'; 'portal:\<aaaa-MM-dd\>:\<valor invariante\>'; 'manual:\<GUID sem hífens\>'. Comparação das existentes sem maiúsculas. Lançamento manual com código de barras passa a usar 'linha:' (melhoria para evitar duplicata; a confirmar se muda chaves existentes — não muda).
3. Competência presumida: dia do vencimento ≤ 10 → mês anterior; senão o próprio mês. Banco 'aaaa-MM'; tela 'MM/aaaa'. Usuário pode corrigir. Vale para todos os itens, sem exceção por item (decidido, Q-D1).
4. Competência digitada aceita MM/aaaa, M/aaaa, aaaa-MM; inválida ou vazia cai no cálculo pelo vencimento. Na exibição, competência inválida mostra o mês do vencimento.
5. Última conta = maior vencimento, empate pelo maior id.
6. 'Falta a conta do mês': item ativo sem conta, ou cuja última conta tem competência (ou mês do vencimento, se vazia) anterior ao mês atual (comparação de texto aaaa-MM). Inativos nunca faltam.
7. Vencida = Aberto e vencimento < hoje. Alerta = Aberto e vencimento ≤ hoje + 3 dias.
8. Precedência visual: inativo > vencida > falta a conta > situação.
9. FEBRABAN: 14 dígitos finais = 4 de fator + 10 de centavos; fator a partir de 07/10/1997; antes de 22/02/2025 usa 22/02/2025 + (fator − 1000); fator < 1000 = sem vencimento; centavos 0 = valor 0. Idêntica a `Boletos/LeitorBoletoPdf.cs`.
10. Busca por pasta: só a pasta configurada, sem subpastas; máscara sem ponto ganha '.pdf'; só arquivos modificados nos últimos N dias (padrão 60, 7 a 730); do mais antigo ao mais novo; uma conta por página com linha digitável; PDF sem linha (ou ilegível/protegido) gera conta pendente com valor 0 e vencimento = data do arquivo.
11. Busca por e-mail: só a Caixa de Entrada, **somente leitura**; entregues nos últimos N dias E remetente contém E assunto contém (os preenchidos); do mais recente para trás, no máximo 30 mensagens por item; só anexos .pdf; salvos em \<pasta de downloads\>\Despesas\\\<nome do item com inválidos trocados por _\>\\\<UID\>-\<anexo\>, sem sobrescrever; anexo vazio ignorado; vencimento cai na data do e-mail quando a linha não traz; resultado por vencimento.
12. E-mail: porta padrão 993; SSL marcado (padrão) = SSL na conexão; desmarcado = STARTTLS quando houver. Uma conta de e-mail para o módulo.
13. Busca por site: 'passos' como lista ou raiz como passo único; POST se houver 'campos', senão GET; cookies entre passos; User-Agent de navegador; 45 s; cabeçalhos extras opcionais; marcadores {login}, {senha}, {identificador}, {documento} (só dígitos), {ano}, {mes}; só a última resposta, sem tags HTML; primeiro linhas digitáveis (regexLinha ou padrão FEBRABAN) sem repetir; senão regexValor/regexVencimento (grupo 1), datas dd/MM/aaaa ou aaaa-MM-dd, valor pt-BR; sem nada, não lança; HTTP não 2xx é falha.
14. Não embutir raspador fixo de site; para site difícil, recomendar a pasta.
15. A busca nunca derruba o programa; resultado por item (novas / já cadastradas / ignorado com motivo / erro); cancelável; o já gravado fica; só itens ativos com método ≠ Nenhum; coletores plugáveis (`IColetorDespesa` + `ServicoColeta.Coletores`).
16. Senhas dos itens e do e-mail via DPAPI do usuário com prefixo 'dpapi:'; texto sem prefixo aceito como legado; ilegível devolve vazio sem quebrar; se a cifra falhar, não grava (nunca texto puro). Não confundir com a cifra do `AutoEmail/ConfigSmtp.cs`.
17. CPF/CNPJ do item e linha digitável gravados só com dígitos.
18. Valor ≥ 0 (zero permitido); valor em texto invariante; datas ISO (coletado_em 'aaaa-MM-dd HH:mm:ss').
19. Vencimento sugerido: dia do item (limitado ao último dia do mês) no mês atual se ainda não passou, senão no seguinte; dia 0 ou fora de 1–31 = hoje. (Na tela, mostrado como sugestão a conferir.)
20. Ler PDF no lançamento usa o leitor de Boletos e o primeiro boleto; se não ler, o arquivo fica vinculado. (A pergunta 'Lançar os 3?' só acrescenta a opção.)
21. Excluir item apaga as contas em cascata (FK com conexão de FK); excluir conta não apaga o PDF.
22. Catálogo inicial: 25 itens do relatório 'DESPESAS LOJA', ordem 1–25, inseridos uma vez (marca `despesas_catalogo_semeado`) e só com tabela vazia; ativos, sem busca; **nenhum dado sigiloso** no código.
23. Lista pela ordem do relatório e depois nome; item novo = maior ordem + 1.
24. Pesquisa sem acento/maiúsculas sobre nome, fornecedor, forma, identificador, observações, valor (0,00) e vencimento (dd/MM/aaaa) da última conta (ampliável para todas as contas).
25. Ordenação por coluna pelos valores reais; 'Mês da conta' e 'Vencimento' ordenam pelo vencimento.
26. Módulo na categoria Lojão da 7, ordem 4.

---

### 6.6 Notas de compra (hoje 'Notas de Entrada', Lojão da 7)

**Para que serve.** Pegar as fotos das notas de compra que chegam numa pasta e guardar cada uma na pasta do fornecedor, por ano e data, com as páginas na ordem certa.

#### Tarefas

| Tarefa | Frequência | Passos hoje | Passos propostos |
|--------|-----------|-------------|------------------|
| Configurar a pasta (primeira vez) | configuração | 7, incluindo criar no Explorer uma pasta de nome exato | 2 ('Escolher pasta', 'Criar pasta') |
| Guardar nota de uma página | diária | 5 (+ 'Atualizar' se chegaram fotos) | 4 (marcar, fornecedor, data, 'Guardar nota') |
| Guardar nota de várias páginas | diária | 4 + N cliques, corrigir ordem com ▲▼ | igual + 'Subir'/'Descer' com texto ou arrastar |
| Acrescentar página a nota guardada | semanal | igual a uma nota nova, sem aviso | +1 escolha consciente ('Juntar à nota') |
| Ver foto ampliada | diária | botão direito, janela modal | 'Ver'/Enter/Espaço, painel não modal |
| Fornecedor novo | semanal | 3 (Sim/Não) | 2 ('Criar e guardar') com sugestão de parecidos |
| Abrir pasta / buscar foto | diária | 1 | 1 |

**Configurar a pasta**

1. Primeira abertura: cartão central 'Onde ficam as fotos das notas?' ['Escolher pasta'] (destaque). O painel 'Nova nota' fica oculto.
2. Depois de escolher, o programa verifica. Sem a pasta de fotos novas: 'Falta a pasta onde chegam as fotos novas. Criar agora?' ['Criar pasta'] (cria '---------- PARA SEPARAR' com o nome exato).
3. 'Pronto: 12 fotos para separar, 48 fornecedores encontrados.'
4. Troca de pasta fica em 'Ajustes' (texto + ícone).

**Guardar nota**

1. A galeria se atualiza sozinha ao abrir o módulo e quando chegam fotos novas ('Atualizar', F5, continua como botão comum e **preserva** as fotos marcadas que ainda existem).
2. Frase fixa acima da galeria: 'Clique nas fotos na ordem das páginas: primeiro a página 1, depois a 2.'
3. Clique ou Espaço numa foto: entra na nota com selo 'Pág. 1' **por cima** da imagem e contorno grosso (não só cor). Estado 'marcada, página 1' anunciado.
4. Painel 'Nova nota': páginas com miniatura pequena e, em cada linha, 'Subir', 'Descer', 'Tirar' (nomes completos). Arrastar também reordena. 'Desmarcar todas' pede confirmação só com mais de 2 páginas.
5. 'Fornecedor': sugestões em lista, sem completar dentro do texto (hoje SuggestAppend, `src/LD7Multitool/Modulos/NotasEntrada/NotasEntradaControl.cs:135-142`). Nome inexistente: abaixo, 'Você quis dizer ACME LTDA?' (sem acento, sem pontuação, por semelhança) ou 'Fornecedor novo: a pasta será criada' (ícone).
6. 'Data da nota': sem valor escondido; vazia e obrigatória, ou 'Hoje, 09/12/2026. Confira.' (Q-N2). Hoje vem com hoje e a próxima nota herda a anterior (`:145-150`, `:554-567`).
7. Prévia consultando o disco: 'Vai para: ACME LTDA > 2025 > 05/03/2025 (2 páginas)'. Se já existe nota desse fornecedor nessa data: 'Já existe uma nota desta empresa em 05/03/2025 (2 páginas)' com miniatura da página 1 e duas opções: ['Juntar à nota existente'] (as fotos viram páginas 3 e 4 — comportamento atual) ou ['É outra nota'] (decidido, Q-N1): a nota vai para 'dd-MM-aaaa (2)' (ou '(3)'…), regra 13. Se já há mais de uma nota nessa data, a prévia lista todas com miniatura e 'Juntar' pede qual. Nenhuma das duas vem pré-escolhida.
8. Destaque único 'Guardar nota' (Ctrl+Enter), bloqueado com motivo ('Informe a data da nota', 'Escolha o fornecedor', 'Marque pelo menos uma foto').
9. Fornecedor novo: 'Criar o fornecedor "Acme Comércio" e guardar a nota nele?' ['Criar e guardar'] ['Voltar']. Caractere trocado: 'A barra (/) não pode ser usada em nome de pasta; ficou A_B Comércio.'
10. Resultado: 'Nota guardada: ACME LTDA, 05/03/2025, 2 páginas.' ['Abrir pasta'] ['Desfazer'] (devolve as fotos à pasta de fotos novas com os nomes originais). Ao acrescentar: 'A nota agora tem 4 páginas.' Depois: limpar a data; manter o fornecedor só se o dono quiser (Q-N2).

**Ver foto**

1. Botão 'Ver' visível na miniatura (ao passar o mouse e com foco), duplo clique, Enter. O botão direito continua abrindo/fechando.
2. Abre num painel ao lado da galeria (ou janela não modal) com 'Aproximar', 'Afastar', 'Ajustar', 'Girar', 'Anterior', 'Próxima' e 'Usar como página N'.
3. Teclado: + e − zoom, 0 ajusta, setas trocam de foto, Esc fecha. Dica curta: 'Arraste para mover; role para aproximar.'
4. Orientação da foto do celular aplicada sozinha na exibição. Girar e gravar no arquivo só se o dono pedir (Q-N5).

**Abrir pasta / buscar foto.** 'Abrir pasta' (dica 'Abre a pasta onde chegam as fotos novas'). 'Buscar foto' com 'Nenhuma foto com "xyz".' ['Limpar busca']. Outros formatos presentes: '3 arquivos não são fotos JPG e não aparecem aqui.' ['Ver quais'].

#### Escondido hoje → onde passa a ficar

| Função | Hoje | Proposta |
|--------|------|----------|
| Ampliar foto | botão direito (`MiniaturaControl.cs:81-87`) | 'Ver', duplo clique, Enter; botão direito mantido |
| Fechar visualizador | botão direito | 'Fechar' e Esc; botão direito mantido |
| Zoom e arrasto | roda e arrasto, dica no rodapé | botões + teclas |
| Ordem do clique = ordem das páginas | só selo (provavelmente atrás da imagem) e README | frase fixa + selo 'Pág. N' por cima |
| Reordenar/tirar | clicar na lista e usar ▲▼ desabilitados sem explicação | botões com texto em cada linha + arrastar |
| Acrescentar páginas a nota existente | automático, sem aviso | prévia avisa e pede escolha |
| Autocompletar fornecedores | completa dentro do texto | lista de sugestões e parecidos |
| Configuração da pasta | ⚙ sem texto | 'Ajustes' + 'Para começar' |
| Filtro por nome | texto confuso | 'Buscar foto' |
| Estado guardado ao trocar de módulo | invisível | indicador 'nota em andamento' no menu |

#### Configurações

| Item | Proposta |
|------|----------|
| Pasta das notas (`notasentrada_pasta_raiz`) | assistente de um passo; troca em Ajustes |
| Pasta '---------- PARA SEPARAR' | detectada e criada num clique; na tela, 'Fotos novas' |
| Convenção Empresa/aaaa/dd-MM-aaaa | invisível; prévia em linguagem simples |
| Só .jpg/.jpeg | detectar outros e avisar; ampliar formatos só com Q-N4 |

#### Mensagens

| Atual | Nova |
|-------|------|
| 'Configure a pasta raiz no botão ⚙ para começar.' (`NotasEntradaControl.cs:278`) | Cartão: 'Escolha a pasta onde ficam as notas.' ['Escolher pasta'] |
| 'Não encontrei a pasta "---------- PARA SEPARAR"...' (`:284`) | 'Falta a pasta onde chegam as fotos novas.' ['Criar pasta'] / raiz sumida: 'A pasta das notas não está acessível agora. Verifique se o disco ou a rede está conectado.' ['Tentar de novo'] |
| '{n} foto(s) pendente(s) de separação.' (`:300`) | '12 fotos para separar.' / zero: 'Tudo separado. Fotos novas aparecem aqui sozinhas.' |
| 'Nenhuma foto selecionada' (`:450`) | 'Clique nas fotos na ordem das páginas: primeiro a página 1.' |
| 'Informe a empresa (pasta) de destino.' (`:477`, `:505-506`) | Junto ao campo, com foco: 'Escolha o fornecedor da nota.' |
| 'Configure primeiro a pasta raiz no botão de engrenagem (⚙).' (`:494-495`) | Não acontece: sem pasta, o cartão 'Escolher pasta' substitui o painel |
| 'Nome de empresa inválido.' (`:524-525`) | 'Este nome só tem caracteres que o Windows não aceita em pastas (\ / : * ? " < > \|). Use letras ou números.' |
| 'A pasta "{empresa}" ainda não existe. Criar agora?' (`:530-531`) | 'Criar o fornecedor "Acme Comércio" e guardar a nota nele?' ['Criar e guardar'] ['Voltar'] |
| 'Nenhum arquivo selecionado.' (`ServicoSeparacao.cs:80`) | 'Marque pelo menos uma foto.' (botão bloqueado) |
| 'O arquivo não existe mais (foi movido ou apagado?):' + caminho (`:84`) | 'A foto IMG_123.jpg não está mais na pasta. Ela saiu da nota; confira as outras páginas e guarde de novo.' (galeria atualizada) |
| 'Já existe uma nota de folha única E uma pasta... Resolva manualmente pelo Explorer...' (`:97-100`) | 'A nota de ACME LTDA em 05/03/2025 está guardada duas vezes (uma foto solta e uma pasta). Abra a pasta e deixe só uma versão; depois tente de novo.' ['Abrir pasta'] |
| 'Já existe um arquivo em "{destino}".' (`:161`) | Evitado pelo próximo número livre; se acontecer: 'Já existe uma página com esse número nessa nota. Nada foi movido.' |
| 'Não foi possível separar: {ex.Message} Nada foi alterado.' (`:176`) | Causas comuns traduzidas (5.1). 'Nada foi movido' só se o desfazer funcionou; se não, lista onde cada foto ficou ['Abrir pasta'] |
| 'Nota separada (N folhas). → {caminho} \| N foto(s)...' (`:180`; `NotasEntradaControl.cs:566-567`) | 'Nota guardada: ACME LTDA, 05/03/2025, 2 páginas.' ['Abrir pasta'] ['Desfazer'] |
| 'Configure a pasta raiz no botão ⚙ e confira se a pasta "---------- PARA SEPARAR" existe...' (`:578-581`) | 'A pasta de fotos novas ainda não existe.' ['Criar pasta'] (diálogo preso à janela) |
| '⚠ Esta pasta não existe.' (`NotasEntradaConfigForm.cs:101`) | Ícone + 'Não encontramos esta pasta. Use Escolher pasta.' |
| '⚠ Não encontrei a pasta "---------- PARA SEPARAR"...' (`:107-108`) | 'Falta a pasta de fotos novas.' ['Criar pasta'] |
| '✓ {n} foto(s) pendente(s) — {n} empresa(s) cadastrada(s).' (`:115`) | Ícone + 'Pasta certa: 12 fotos para separar, 48 fornecedores.' |
| 'A pasta informada não existe.' (`:135-136`) | Junto ao campo; 'Salvar' bloqueado |
| 'Selecione a pasta raiz das notas fiscais de entrada' (`:122`) | 'Escolha a pasta onde ficam as notas de compra' |
| '⚠ {arquivo} (não abriu)' (`MiniaturaControl.cs:96`) | Ícone + 'Com defeito: esta foto não abre.' ['Abrir pasta']; incluir numa nota pede confirmação |
| 'Não foi possível abrir esta imagem:' + ex.Message (`VisualizadorImagemForm.cs:90-91`) | 'Não conseguimos mostrar esta foto. Ela pode estar danificada ou ter sido movida.' ['Abrir pasta'] ['Fechar'] |
| 'Botão direito ou Esc para fechar • Arraste... • Roda...' (`:54`) | Botões visíveis + dica curta |

#### Estados vazios

- **Sem pasta**: cartão 'Escolher pasta'.
- **Sem pasta de fotos novas**: 'Criar pasta'.
- **Pasta sumida**: diferente da anterior: 'não está acessível agora' ['Tentar de novo'].
- **Nenhuma foto**: 'Tudo separado. Fotos novas colocadas na pasta aparecem aqui sozinhas.' ['Abrir pasta'].
- **Busca sem resultado**: 'Nenhuma foto com "xyz".' ['Limpar busca'].
- **Nada marcado**: instrução + botão bloqueado com motivo.
- **Nenhum fornecedor ainda**: 'Digite o nome do fornecedor; a pasta será criada.'
- **Miniaturas carregando**: espaço reservado 'Carregando' em cada quadrado.
- **Foto que não abre**: 'Com defeito'.
- **Outros formatos**: aviso com contagem.

#### Regras que não podem mudar

1. Destino exato: \<raiz\>\\\<Empresa\>\\\<aaaa\>\\dd-MM-aaaa.\<ext\> para uma página; \<raiz\>\\\<Empresa\>\\\<aaaa\>\\dd-MM-aaaa\\01.\<ext\>, 02.\<ext\>... para várias. Ano = ano da data da nota; data 'dd-MM-yyyy' com hífens; páginas com 2 dígitos.
2. Pasta de fotos novas: '---------- PARA SEPARAR' (10 hífens, um espaço, PARA SEPARAR) dentro da raiz; só o primeiro nível; ordem pelo nome sem maiúsculas. O nome pode sumir da tela, não do disco.
3. Extensões .jpg e .jpeg sem maiúsculas; destino em minúsculas preservando .jpeg.
4. Fornecedores = subpastas da raiz, exceto a de fotos novas, ordenadas sem maiúsculas; nome digitado igual a uma pasta (ignorando maiúsculas) usa a grafia existente.
5. Fornecedor novo: inválidos do Windows viram '_', Trim, sem ponto/espaço final; vazio recusado; criação sempre confirmada.
6. Ordem de clique = ordem das páginas; reordenar e tirar antes de guardar; tirar nunca apaga o arquivo.
7. Página que chega depois: pasta da data existe → próximas páginas; nota de página única existe → vira pasta, a antiga vira '01' com a extensão dela e as novas seguem do '02'; as duas formas existem → recusa. Melhoria aceita sem mudar o resultado: próximo número = maior número existente + 1, ignorando arquivos ocultos (hoje conta arquivos, `ServicoSeparacao.cs:111`).
8. Nunca sobrescrever; tudo ou nada (verifica antes que todas as fotos existem; falha no meio devolve em ordem inversa).
9. Visualizador e miniaturas leem a imagem para a memória e soltam o arquivo na hora.
10. Visualizador: abre ajustado e centralizado; zoom de 5% a 1000% em passos de 1,15×, centrado no ponteiro; janela com 80% da área útil do monitor do programa, mínimo 360×260 (se continuar janela).
11. Miniaturas em segundo plano, canceladas ao recarregar ou fechar.
12. Chave `notasentrada_pasta_raiz` na tabela de configurações.
13. Segunda nota do mesmo fornecedor na mesma data (decidido, Q-N1): nome base 'dd-MM-aaaa (N)', com N = menor número a partir de 2 que não existe nem como arquivo nem como pasta; uma página → 'dd-MM-aaaa (2).jpg', várias → pasta 'dd-MM-aaaa (2)\01.jpg'… A regra 7 (páginas que chegam depois) vale para cada nota numerada do mesmo jeito. A nota original nunca é renomeada para '(1)'.

---

### 6.7 Casco do programa (abertura, menu, erros, dados)

**Para que serve.** Abrir o programa, mostrar o que precisa de atenção, levar ao módulo certo e não assustar quando algo dá errado.

#### Tarefas

| Tarefa | Frequência | Hoje | Proposta |
|--------|-----------|------|----------|
| Abrir e ir ao módulo certo | diária | abre em Auto-Email; abrir cada módulo para saber o que há | abre no Início com pendências; cartão leva ao módulo filtrado |
| Primeira execução / outro computador | rara | cópia silenciosa do banco antigo; senhas vazias sem aviso; queda se a pasta não grava | pergunta única; pendência de senhas; mensagem com saída |
| Erro inesperado | rara | janela padrão do .NET em inglês ou programa fecha | tratamento global em português + registro |

Fluxos: ver 3.2 (Início), 3.3 (primeira execução), 5.1 (erros).

#### Escondido hoje → onde passa a ficar

| Função | Hoje | Proposta |
|--------|------|----------|
| Migração do banco antigo | silenciosa (`Database.cs:30-34`) | pergunta única + aviso no Início |
| Senhas que não abrem | campo vazio (`Segredo.cs:53-57`) | pendência no Início com lista |
| Estado guardado por módulo | invisível | indicador 'em andamento' |
| Onde estão os dados | invisível | Ajustes › Avançado › 'Abrir pasta' |

#### Mensagens

| Atual | Nova |
|-------|------|
| (nenhuma) erro não tratado (`Program.cs:8-13`) | 'Algo não saiu como esperado. O que você já salvou continua salvo.' ['Continuar'] ['Copiar detalhes'] |
| (nenhuma) falha ao abrir `dados.db` (`Program.cs:11`) | 'Não foi possível abrir os dados do programa. A pasta "..." pode estar protegida contra gravação ou o arquivo pode estar aberto em outro computador.' ['Tentar de novo'] ['Abrir pasta'] |
| 'O arquivo não é uma planilha .xlsx válida.' (`LeitorXlsx.cs:31`) | 'Este arquivo não é uma planilha do Excel que o programa consiga ler.' / .xls: frase da tabela 5.1 |
| 'A aba "{nome}" não foi encontrada...' e erro em inglês (`LeitorXlsx.cs:64-66`) | 'A página "2026" não existe nesta planilha. Escolha outra na lista.' |

#### Regras que não podem mudar

1. `dados.db` na pasta do executável (portátil). Sem ele e com `%AppData%\LD7Multitool\dados.db`, este é **copiado** e o original fica como backup (agora com pergunta antes).
2. Migrações idempotentes e não destrutivas: adicionar colunas que faltam; `cpf_cnpj` migrada uma vez (11 dígitos = CPF / Física 0; senão CNPJ / Jurídica 1) e mantida sem uso; `cadastro_email_arquivos` descartada; FKs ligadas por conexão. Nunca supor banco vazio. Antes de migração destrutiva, cópia de segurança do `dados.db`.
3. Menu: Lojão da 7 (Auto-Email 1, Boletos 2, Despesas 4, Notas de Entrada 5) e MILITARI (Clientes 3, Comissões 6); grupos pela menor Ordem; dentro, Ordem e Nome. Não misturar categorias.
4. Cada módulo criado uma vez, estado mantido ao alternar.
5. Segredos: prefixo 'dpapi:', escopo do usuário; sem prefixo = texto antigo devolvido como está; falha ao decifrar = vazio sem derrubar; falha ao cifrar não grava em texto puro. SMTP do Auto-Email com cifra própria sem prefixo; não misturar sem migrar.
6. Leitor de planilha: abre mesmo aberto no Excel; só valores; datas seriais entre 1 e 2958466 viram datas; datas em texto dd/MM/yyyy, d/M/yyyy, dd/MM/yy, d/M/yy, yyyy-MM-dd (pt-BR); números arredondados a 2 casas; texto com 'R$' e espaços (inclusive não separável) lido em pt-BR; inteiros sem '.0'; linhas/colunas sem endereço seguem a posição; sem .xls.
7. Altura fixa de botão para nunca cortar texto; seleção com contraste forte inclusive em linhas coloridas.
8. O módulo Consulta NF-e/CT-e foi removido a pedido do dono e não volta sem pedido explícito.
9. Nada de segredo versionado (senhas, CPF/CNPJ, unidade consumidora, links com token).


---

## 7. Prioridades

Ordem de implementação sugerida. Critério: quanto erro evita (dinheiro, e-mail para a pessoa errada, dado perdido) vezes quantas vezes por semana acontece.

| # | O quê | Módulos | Por quê |
|---|-------|---------|---------|
| 1 | Tela Início com pendências do dia (3.2) e tratamento global de erros (5.1) | Casco | Hoje é preciso abrir cada módulo para saber o que há (`src/LD7Multitool/MainForm.cs:87-88`) e um erro não tratado fecha o programa (`src/LD7Multitool/Program.cs:8-13`). Uma tela resolve a rotina diária de todos os módulos. |
| 2 | Situação sempre com palavra e ícone (vencido, falta, protestado, recebida) | Boletos, Comissões, Despesas | Vencido e falta hoje são só cor (`BoletosControl.cs:293-296`; `ComissoesControl.cs:401-404`; `DespesasControl.cs:262-269`). Quem não distingue a cor perde cobrança. |
| 3 | Ações tiradas do clique-direito para barra de ações e painel | Boletos, Despesas, Comissões, Notas | 'Marcar pago', 'Enviar', 'Copiar senha', 'Cadastrar item', 'Ver foto' só existem no botão direito; são tarefas diárias. |
| 4 | Enter não salva formulário nem apaga quebra de linha; Esc pergunta antes de descartar | Clientes, Comissões, Despesas, Enviar notas, Boletos | Enter grava cliente pela metade, venda incompleta e corta textos de e-mail (`ClienteForm.cs:216`; `NovaVendaForm.cs:167`; `DespesaForm.cs:164`; `AutoEmailConfigForm.cs:111`; `BoletosConfigForm.cs:130`). |
| 5 | Conta de envio única com assistente (e-mail + senha + 'Testar e salvar') e checagem ao abrir o envio, não no fim | Enviar notas, Boletos | Hoje o erro de configuração só aparece depois de montar o e-mail e manda para a ⚙ errada (`EnvioEmailService.cs:19-21`). |
| 6 | Envio seguro: e-mail digitado não se perde, nada pré-selecionado, anexo faltando bloqueia, aviso '555 × 5551' | Enviar notas, Boletos | Evita nota ou boleto para o cliente errado (`LocalizadorArquivos.cs:29-30`; `EnviarBoletoForm.cs:282-297`, `:349-355`; `CadastroEmailForm.cs:176-185`). |
| 7 | Comissões: nomes 'A receber / Recebida / Paga ao vendedor', lote que não apaga data já paga, edição que não preenche data sozinha, fechamento com caixas | Comissões | É dinheiro do vendedor. Hoje o lote apaga a data de pagamento (`ComissoesControl.cs:473-484`) e a edição põe hoje (`ComissaoForm.cs:77-90`). |
| 8 | Senhas ilegíveis detectadas, avisadas e nunca apagadas ao salvar | Casco, Enviar notas, Despesas | Copiar a pasta para outro computador apaga senhas em silêncio ao salvar (`ConfigSmtp.cs:45-64`; `DespesaForm.cs:71`, `:299`; `Segredo.cs:53-57`). |
| 9 | Notas de compra: data sem valor herdado, aviso de nota já guardada na mesma data, fornecedor parecido | Notas de compra | Hoje duas notas diferentes do mesmo dia viram uma só sem aviso (`ServicoSeparacao.cs:90-125`) e a data herdada guarda nota no dia errado (`NotasEntradaControl.cs:554-567`). |
| 10 | Conferência na importação de boletos (ilegível desmarcado, campos 'não lidos', transação) e mensagens traduzidas (5.1) | Boletos, todos | PDF ilegível hoje entra marcado com valor 0 e vencimento hoje (`ImportarBoletosForm.cs:66-68`; `LeitorBoletoPdf.cs:85-91`), e gera alerta falso. |

Depois destas: Despesas (contas a pagar além da última, busca com 'Corrigir', configuração por exemplo), Clientes (pesquisa por CNPJ com pontuação, 'Usar dados' seletivo), histórico 'Enviados' completo.

---

## 8. Decisões do dono

Respondidas em 09/12/2026. Os capítulos acima já estão atualizados com elas; onde um capítulo e esta lista divergirem, vale esta lista.

### Decididas pelo dono

| Pergunta | Decisão | Onde está |
|---|---|---|
| Q-G1 Pasta de boletos do Auto-Email e de importação são a mesma? | Sim: um ajuste só, 'Pasta dos boletos'. Migração pergunta se as duas chaves antigas forem diferentes | 3.4; 6.1 regra 14 |
| Q-G2 Excluir: lixeira ou definitivo? | Lixeira por 30 dias, para tudo que se exclui | 5.4; 5.18 |
| Q-G3 Esconder uma empresa por computador? | Não: sempre as duas | 3.2 |
| Q-AE1 Contato 555 vê arquivos de 'Cliente-5551'? | Não: só o código exato (depois do código vem algo que não é dígito) | 6.1 regra 2 |
| Q-AE2 'Mais recente' por qual data? | Pela data no nome do arquivo; sem data no nome, data de criação | 6.1 regra 3 |
| Q-B1 'A receber' soma protestados? | Não: protestados com total próprio (como hoje) | 6.2 |
| Q-B2 Protestado vencido aparece como 'Vencido'? | Não: aparece como 'Protestado' (como hoje) | 6.2 regra 4 |
| Q-CL4 Código do cliente novo | Próximo livre (menor número livre), não mais sorteado | 6.3 regra 1 |
| Q-C1 Nomes 'A receber / Recebida / Paga ao vendedor em dd/mm' | Servem, só na tela; PDFs mantêm os títulos da planilha | 6.4 |
| Q-C3 Marcar recebidas em lote com parcelas já pagas ao vendedor | Ficam intocadas, com aviso de quantas foram puladas (corrige bug atual, `ComissaoRepository.cs:74-89`) | 6.4 Marcar recebidas, passo 4 |
| Q-D1 Regra 'vence até o dia 10 = mês anterior' | Vale para todos os itens, sem exceção por item | 6.5 regra 3 |
| Q-N1 Duas notas diferentes do mesmo fornecedor no mesmo dia | Pasta/arquivo numerado 'dd-MM-aaaa (2)'; ao guardar, o programa pergunta 'Juntar à nota existente' ou 'É outra nota' | 6.6 passo 7; regra 13 |

### Aceitas com o padrão sugerido

O dono aceitou a resposta padrão de todas as outras. Cada uma pode ser revista depois sem mudar a estrutura do programa.

| Pergunta | Fica assim |
|---|---|
| Q-AE6 Dois contatos com o mesmo código | Só avisa |
| Q-AE7 Nota/boleto + arquivo avulso | {tipo} = 'Documentos' |
| Q-AE9 Assunto do e-mail de teste | 'Teste de envio — LD7 Multitool' |
| Q-B4 Data em que o boleto foi recebido | Registrada, opcional, começa vazia |
| Q-B6 Enviar sem o PDF do boleto | Possível, só pelo botão 'Enviar sem o boleto' |
| Q-B7 Aviso antes do vencimento | Fixo em 2 dias |
| Q-CL2 Campos obrigatórios do cliente | Só razão social |
| Q-CL3 CPF/CNPJ com dígito verificador errado | Só avisa |
| Q-CL6 Situação na Receita (ATIVA, BAIXADA) | Só mostrada na consulta, não guardada |
| Q-CL8 Renomear cliente e as comissões | Só avisa que as comissões mantêm o nome antigo |
| Q-CL9 Lista de clientes ao abrir | Todos (ativos e inativos) |
| Q-CL11 Importação com CPF/CNPJ já cadastrado sob outro código | Aviso na prévia, não pula |
| Q-C2 Data de 'paga ao vendedor' ao editar uma parcela | Digitada sempre; campo vazio, obrigatório só nessa opção |
| Q-C4 Nº na impressão | Numeração da folha (1..n) |
| Q-C5 NF já lançada em Comissões | Só avisa |
| Q-C6 Data do pagamento no PDF do fechamento | Não incluída |
| Q-C7 'Fechamento atrasado' no Início | Depois de 35 dias sem fechamento |
| Q-C9 'Primeiro vencimento' em Nova venda | Começa com hoje e o aviso 'Confira' |
| Q-C13 Onde salvar os PDFs de impressão e fechamento | Pastas atuais ao lado do programa |
| Q-D5 Senha copiada na área de transferência | Some depois de 30 segundos |
| Q-D6 Conta excluída que veio da busca | Não volta enquanto estiver na Lixeira; depois do prazo volta, como hoje (5.18) |
| Q-D7 Total do rodapé de Despesas | Só a última conta de cada item, como hoje |
| Q-D10 Ordem dos itens de despesa | Ordem do relatório, sem reordenar à mão |
| Q-D11 Recarregar a lista padrão de 25 itens | Não oferecido |
| Q-N2 Data da nota de compra / fornecedor da próxima nota | Data começa com hoje e 'Confira'; fornecedor volta vazio |
| Q-N4 Formatos de foto aceitos | Só JPG/JPEG |
| Q-N5 'Girar' a foto | Só na exibição, não grava no arquivo |

### Pontos finais (decididos)

| Ponto | Decisão | Onde está |
|---|---|---|
| Nomes dos módulos | 'Enviar notas' e 'Notas de compra' | 3.1 |
| Cadastro do Enviar notas | 'Contato' / 'Cadastrar contato' | 4.1 |
| Tela de abertura | Sempre o Início, sem opção em Ajustes | 3.1 |
| Aviso de parcelas vencendo no Início | 7 dias antes | 3.2 |
| Data do pagamento no fechamento | Começa vazia, digitada sempre | 6.4 |

Não há mais perguntas em aberto.

---

## Apêndice — atritos de gravidade alta

Totais da auditoria: **359 atritos — 80 altos, 161 médios, 118 baixos**.

| Módulo | Alta | Média | Baixa |
|--------|------|-------|-------|
| Enviar notas (Auto-Email) | 13 | 24 | 22 |
| Boletos | 14 | 29 | 19 |
| Clientes | 10 | 27 | 23 |
| Comissões | 11 | 28 | 21 |
| Despesas | 18 | 33 | 15 |
| Notas de compra + casco | 12 | 19 | 18 |
| Crítica de regras (acréscimos) | 2 | 1 | 0 |
| **Total** | **80** | **161** | **118** |

Os 2 altos da crítica estão nas tabelas abaixo, marcados [crítica] (AE-14 e B-15). Caminhos relativos a `src/LD7Multitool/Modulos/<Módulo>/` salvo indicação.

### Enviar notas (AutoEmail/)

| # | Atrito | Evidência | Onde se resolve |
|---|--------|-----------|-----------------|
| AE-1 | Código 555 acha arquivos de 5551 e envia a nota de outro cliente | `LocalizadorArquivos.cs:29-30`; `EnviarEmailForm.cs:236-237` | 6.1 Proteção do código; Q-AE1 |
| AE-2 | "Mais recente" pela data de criação, não pela data da nota | `LocalizadorArquivos.cs:31` | 6.1 'Trocar' com datas; Q-AE2 |
| AE-3 | Conta SMTP verificada só no fim do envio | `EnvioEmailService.cs:19-21`; `EnviarEmailForm.cs:324` | 6.1 passo 4 |
| AE-4 | Erro técnico cru (ex.Message) ao falhar | `EnviarEmailForm.cs:322-325` | 5.1 |
| AE-5 | Trocar a opção reescreve assunto e mensagem editados | `EnviarEmailForm.cs:175-179` | 6.1 'Atualizar texto pelo modelo' |
| AE-6 | Falta o boleto e o envio segue só com a nota, sem aviso claro | `EnviarEmailForm.cs:238-239`, `:289-293`, `:296-306` | 6.1 anexo faltando bloqueia |
| AE-7 | E-mail digitado e não adicionado é perdido ao salvar o contato | `CadastroEmailForm.cs:176-185` | 6.1 Cadastrar contato passo 6 |
| AE-8 | Histórico mostra só os 20 últimos | `AutoEmailControl.cs:151`; `HistoricoEmailRepository.cs:27-36` | 6.1 Enviados |
| AE-9 | Histórico sem contato nem nomes dos arquivos | `HistoricoEmailRepository.cs:7`, `:12-24`; `Core/Database.cs:56-62` | 6.1 Enviados [dado novo] |
| AE-10 | Configuração SMTP técnica (servidor, porta, SSL) | `AutoEmailConfigForm.cs:54`, `:69-75`; `README.md:40-41` | 6.1 assistente |
| AE-11 | Senha some em outro PC sem aviso | `ConfigSmtp.cs:66-85` | 5.17; pendência no Início |
| AE-12 | Boletos manda configurar na ⚙ errada | `EnvioEmailService.cs:20-21`; `Boletos/EnviarBoletoForm.cs:37`, `:367`; `Boletos/BoletosControl.cs:37` | Ajustes › E-mail compartilhado |
| AE-13 | Enter no corpo grava e fecha | `AutoEmailConfigForm.cs:61-67`, `:111` | 5.15 |
| AE-14 | [crítica] Salvar a configuração apaga a senha ilegível; cifra sem tratamento de erro | `ConfigSmtp.cs:45-64`; `AutoEmailConfigForm.cs:197` | 6.1 regra 12 |

### Boletos (Boletos/)

| # | Atrito | Evidência | Onde se resolve |
|---|--------|-----------|-----------------|
| B-1 | Vencido indicado só por cor | `BoletosControl.cs:293-296` | 5.8; 6.2 coluna Situação |
| B-2 | Ícone de alerta sem texto | `BoletosControl.cs:156-168` | 6.2 link 'Enviar' com situação |
| B-3 | Escolher PDF no lançamento não lê o PDF | `BoletoForm.cs:140-151` | 6.2 Lançar boleto passo 2 |
| B-4 | PDF ilegível entra marcado na importação | `ImportarBoletosForm.cs:66-68`, `:105-107`; `LeitorBoletoPdf.cs:85-91` | 6.2 Importar passo 3 |
| B-5 | Vencimento = hoje em PDF ilegível gera alerta falso | `LeitorBoletoPdf.cs:88`, `:108-114`; `Boleto.cs:51-52` | 6.2 campos 'não lidos' |
| B-6 | Parcelas desmarcadas de um PDF somem para sempre | `ImportarBoletosForm.cs:30-34`; `BoletoRepository.cs:110-120` | 6.2 coluna `pagina` |
| B-7 | Editar o nº da nota não religa a nota | `BoletosControl.cs:359-368` | 6.2 Corrigir boleto |
| B-8 | Marcar pago só no clique-direito | `BoletosControl.cs:204-210` | 6.2 barra de ações |
| B-9 | Enviar só por ícone de 26 px | `BoletosControl.cs:14`, `:171-180`, `:212` | 6.2 Enviar boleto |
| B-10 | Conta SMTP checada só ao enviar | `EnvioEmailService.cs:19-21`; `EnviarBoletoForm.cs:37` | 6.2 Enviar passo 2 |
| B-11 | Envia sem o PDF do boleto | `EnviarBoletoForm.cs:73-88`, `:357-359` | 6.2 'Enviar sem o boleto'; Q-B6 |
| B-12 | E-mail digitado em 'Manual' ignorado | `EnviarBoletoForm.cs:349-355` | 6.2 campo 'Para' |
| B-13 | Primeiro contato vem pré-selecionado | `EnviarBoletoForm.cs:282-297` | 6.2 Enviar passo 4 |
| B-14 | Códigos {nome}/{valor} sem prévia | `ModeloEmailBoleto.cs:32`, `:40-43`; `BoletosConfigForm.cs:91-97` | Ajustes › Textos |
| B-15 | [crítica] Enter no corpo do texto grava e fecha | `BoletosConfigForm.cs:87`, `:130` | 6.2 regra 27 |

### Clientes (Clientes/)

| # | Atrito | Evidência | Onde se resolve |
|---|--------|-----------|-----------------|
| CL-1 | Pesquisa por CNPJ com pontuação não acha | `ClientesControl.cs:126`, `:152-153`; `ClienteForm.cs:521-522` | 6.3 Encontrar passo 2 |
| CL-2 | Busca de CNPJ é emoji sem foco nem nome | `ClienteForm.cs:358-372`, `:90` | 6.3 'Buscar CNPJ' |
| CL-3 | Dados da Receita sobrescrevem tudo, até com vazio | `ClienteForm.cs:467-476` | 6.3 'Usar dados' seletivo |
| CL-4 | Enter grava o cliente | `ClienteForm.cs:216` | 5.15 |
| CL-5 | Esc fecha sem perguntar | `ClienteForm.cs:197-198`, `:217` | 6.3 passo 8 |
| CL-6 | Campos sem rótulo próprio | `ClienteForm.cs:147`, `:150`, `:168`, `:171`, `:338-355` | 6.3 pessoa física passo 2 |
| CL-7 | Busca de CEP é emoji | `ClienteForm.cs:123`, `:358-372` | 6.3 Endereço |
| CL-8 | Enter no CEP grava em vez de buscar | `ClienteForm.cs:216` | 6.3 Endereço |
| CL-9 | Excluir é definitivo, sem alternativa | `ClienteRepository.cs:81-88`; `ClientesControl.cs:192-198` | 6.3 Excluir; Q-G2 |
| CL-10 | CSV com ';' ou ANSI vira lixo | `LeitorCsv.cs:14`, `:64`; `ImportarClientesForm.cs:152-155` | 6.3 Importar passo 2 |

### Comissões (Comissoes/)

| # | Atrito | Evidência | Onde se resolve |
|---|--------|-----------|-----------------|
| C-1 | "Pago" ambíguo (cliente pagou × vendedor recebeu) | `ComissoesControl.cs:134-138`, `:413-418`; `Comissao.cs:38-47`; `ComissaoForm.cs:110-111` | 6.4 vocabulário; Q-C1 |
| C-2 | Vencida indicada só por cor | `ComissoesControl.cs:396`, `:401-404`; `Comissao.cs:47-50` | 6.4 coluna Situação |
| C-3 | Enter salva a venda incompleta | `NovaVendaForm.cs:167`, `:226` | 6.4 Lançar passo 6 |
| C-4 | NF repetida lançada sem aviso | `NovaVendaForm.cs:217-238` | 6.4 Lançar passo 4; Q-C5 |
| C-5 | Parcelas novas somem atrás do filtro | `ComissoesControl.cs:453-460`, `:318-326` | 6.4 Lançar passo 7 |
| C-6 | Marcar em lote apaga a data já paga ao vendedor | `ComissoesControl.cs:473-484`; `ComissaoRepository.cs:74-86` | 6.4 Marcar recebidas passo 4; Q-C3 |
| C-7 | Data do pagamento em caixinha do DateTimePicker | `DataPagamentoForm.cs:41-50`, `:70-74` | 6.4 opções explícitas |
| C-8 | Edição põe 'hoje' sozinha ao marcar Pago | `ComissaoForm.cs:77-90` | 6.4 Corrigir passo 4; Q-C2 |
| C-9 | Exclusão sem mostrar impacto em valores | `ComissoesControl.cs:507-521`; `ComissaoRepository.cs:92-105` | 6.4 Excluir |
| C-10 | Fechamento marca pelo realce da grade | `FechamentoComissaoForm.cs:104-106`, `:134-139`, `:365-416` | 6.4 assistente com caixas |
| C-11 | Importação escondida na ⚙ | `ComissoesControl.cs:53`, `:543-549`; `ComissoesConfigForm.cs:52-72` | 6.4 Importar planilha |

### Despesas (Despesas/)

| # | Atrito | Evidência | Onde se resolve |
|---|--------|-----------|-----------------|
| D-1 | Falta e vencida indicadas só por cor | `DespesasControl.cs:256`, `:262-269` | 6.5 coluna Situação |
| D-2 | Só a última conta conta como a pagar/vencida | `DespesasControl.cs:227-228`, `:272-276`, `:309-310`; `LancamentoDespesaRepository.cs:40-58` | 6.5 Ver passo 3; Q-D7 |
| D-3 | 'Buscar contas' não faz nada na primeira vez | `CatalogoInicial.cs:142`; `DespesasControl.cs:364-371` | 6.5 Buscar passo 1 |
| D-4 | 'Precisa configurar' aparece como 'ignorado' | `ServicoColeta.cs:48-52`; `ColetaForm.cs:114-119` | 6.5 Buscar passo 3 |
| D-5 | Erros crus de rede/e-mail | `ServicoColeta.cs:114-119`; `ColetorHttp.cs:61`, `:148`, `:197` | 6.5 mensagens |
| D-6 | PDF sem linha digitável vira conta de R$ 0 | `ColetorPasta.cs:83-87`, `:105-111`; `ColetorEmail.cs:133-141` | 6.5 'Precisa completar' |
| D-7 | Copiar login/senha só no clique-direito | `DespesasControl.cs:187-189` | 6.5 painel 'Acesso' |
| D-8 | Senha ilegível parece vazia | `Core/Segredo.cs:41-57`; `DespesasControl.cs:483-490` | 6.5 Tirar 2ª via passo 4 |
| D-9 | 'Ler PDF' não preenche a linha e gera duplicata na busca | `LancamentoDespesaForm.cs:155-172`; `LancamentoDespesaRepository.cs:67-68`; `ColetorPasta.cs:79` | 6.5 Lançar passo 2 |
| D-10 | Conta excluída vinda da busca volta | `HistoricoDespesaForm.cs:148-160`; `ServicoColeta.cs:78-90` | 6.5 Histórico; Q-D6 |
| D-11 | Cadastrar item só pelo clique-direito | `DespesasControl.cs:195`; `CatalogoInicial.cs:21-34` | 6.5 Cadastrar passo 1 |
| D-12 | Enter em Observações grava | `DespesaForm.cs:81-86`, `:110-117`, `:164` | 5.15 |
| D-13 | Salvar o item apaga a senha ilegível | `DespesaForm.cs:71`, `:299`; `Core/Segredo.cs:53-57` | 6.5 Cadastrar passo 3 |
| D-14 | Máscara com curingas exigida do usuário | `DespesaForm.cs:95-99`, `:218`; `ColetorPasta.cs:36-47` | 6.5 'PDF de exemplo' |
| D-15 | Roteiro JSON exposto e sem validação | `DespesaForm.cs:110-117`, `:225`; `ColetorHttp.cs:6-39`, `:55-62` | 6.5 Avançado |
| D-16 | Configuração IMAP técnica | `DespesasConfigForm.cs:62-76`, `:90-96` | 6.5 Ajustes › E-mail |
| D-17 | Sem teste da conta de e-mail | `DespesasConfigForm.cs:165-185`; `ColetorEmail.cs:52-56` | 6.5 'Testar e salvar' |
| D-18 | Excluir item apaga o histórico sem dizer quanto | `DespesasControl.cs:196`, `:400-411`; `DespesaRepository.cs:76-84` | 6.5 Excluir item |

### Notas de compra e casco (NotasEntrada/, Core/, raiz)

| # | Atrito | Evidência | Onde se resolve |
|---|--------|-----------|-----------------|
| N-1 | Pasta 'PARA SEPARAR' precisa ser criada à mão no Explorer | `ServicoSeparacao.cs:21`; `NotasEntradaConfigForm.cs:105-110`, `:130-142` | 6.6 Configurar |
| N-2 | Data vem com hoje e a próxima nota herda a anterior | `NotasEntradaControl.cs:145-150`, `:554-567` | 6.6 Guardar passo 6; Q-N2 |
| N-3 | Miniaturas sem teclado | `MiniaturaControl.cs:76-87` | 6.6 Guardar passo 3 |
| N-4 | Ordem do clique = ordem das páginas não explicada | `NotasEntradaControl.cs:12-14`, `:449-451` | 6.6 frase fixa |
| N-5 | Duas notas do mesmo fornecedor e data são fundidas sem aviso | `ServicoSeparacao.cs:90-125`; `NotasEntradaControl.cs:466-485` | 6.6 Guardar passo 7; Q-N1 |
| N-6 | Ampliar foto só com botão direito | `MiniaturaControl.cs:81-87`; `NotasEntradaControl.cs:294` | 6.6 Ver foto |
| N-7 | Fornecedor duplicado por grafia parecida | `NotasEntradaControl.cs:511-534` | 6.6 'Você quis dizer' |
| N-8 | Sem tela inicial; abre direto num módulo | `MainForm.cs:87-88` | 3.2 Início |
| N-9 | Migração do banco antigo silenciosa | `Core/Database.cs:30-34` | 3.3; 6.7 regra 1 |
| N-10 | Senhas vazias sem aviso; cifra que falha | `Core/Segredo.cs:33-37`, `:53-57` | 5.17; pendência no Início |
| N-11 | Pasta sem permissão de gravação derruba o programa | `Program.cs:10-12`; `Core/Database.cs:12-13`, `:33-36` | 6.7 mensagens |
| N-12 | Sem tratamento global de erro | `Program.cs:8-13` | 5.1; 6.7 |
