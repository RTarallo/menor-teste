---
name: relatorio-teste-artefato
description: Formato padrão do artefato de relatório de testes (rodada de testes de API/tela/assistente de IA). Use sempre que entregar resultado de teste ao dono em artefato: resumo no topo, gaps por dono, seções por fluxo com cards de gap e linhas ok recolhíveis com evidência.
---

# Relatório de teste em artefato (formato padrão)

Formato COMPLETO = união dos relatórios que já entreguei (ver módulos abaixo). O antes × depois da rodada 2 é só um dos módulos, não o relatório inteiro.

## Quando usar cada formato (decidir antes de testar)
O modo padrão (chat, papo reto) e a tabela vivem em `CASOS-DE-PEDIDO.md`. O artefato completo é exceção, não padrão. Resumo: pergunta pontual ou fonte pública = chat, sem artefato; só API = artefato de back (M7, M8, M9, M11 + resumo); tela/PR do front com assistente = completo; PR de tela com cenários = M10 + resumo; feedback pro front = falhas do front (M1 a M6, M11); nova rodada = mesmo artefato com R1 × R2 e repetidos. Abrir a resposta com "Formato: ..." e os módulos escolhidos; o que o pedido disser manda.

## Arquivos desta skill
- `ambiente/verificar-ambiente.sh` e `ambiente/qa.env.example`: verificação inicial (Node, gh, Orca, Playwright MCP, credenciais, conversor de imagem) e modelo do arquivo de credenciais.
- `ambiente/api-helper.mjs`: helper de `fetch` (Node 18+, sem dependência) para chamar endpoint direto com log mascarado; uso na seção 4b do ambiente.
- `ambiente/AMBIENTE-DE-TESTES.md`: como configurar o ambiente de teste (staging, login, contas, limites, Playwright, prints). Ler antes de testar.
- `design-system/DESIGN-SYSTEM.md`, `design-system/tokens.css`, Design System usado nos relatórios (tokens e regras; troque pelos da sua marca).
- `base.css`, `esqueleto.html`: CSS e marcação do relatório.

- `CASOS-DE-PEDIDO.md`: catálogo de 20 pedidos típicos (PM e QA sênior) com o formato de saída de cada um; consultar para decidir o formato.

## Antes de montar
- Carregar a skill `artifact-design` (contrato do artefato) e usar o Design System da Starbem desta pasta (`design-system/DESIGN-SYSTEM.md` e `tokens.css`).
- HTML único, pt-BR, tema claro e escuro por tokens, 16 px de gutter, sem scroll horizontal da página; tabelas largas rolam dentro do próprio container.
- Prints reduzidos (cerca de 760 px, JPEG qualidade ~60) e publicados como arquivos ao lado da página.
- Atualizar o mesmo artefato (mesmo `url`) quando for nova rodada ou correção; não criar link novo sem motivo.

## Regras de conteúdo (valem sempre)
- Só staging. Só dado de saúde agregado. Token e credencial sempre mascarados (`Bearer ***`).
- Resposta real, não replay nem mock.
- Não comparar valores de tela (Home, Colaboradores) com os do agente/assistente de IA: a tela lê a base de stg e o agente lê a de prod. Comparar só formato e capacidade.
- Separar fato de hipótese com [Certo]/[Provável]/[Incerto]. Não inventar causa nem número.
- Gap de formato: o front montar um formato diferente do `visual_type` da response. Tabela só é erro quando o `visual_type` pede outro formato.

## Relatório completo: módulos
O relatório completo é composto por módulos. Usar todos os que se aplicam ao teste; a rodada de front de uma feature com assistente usa quase todos. Marcação de cada módulo em `esqueleto.html` (M1 a M11); CSS em `base.css`. Modelos de relatório: publicar o seu primeiro e referenciar aqui (os modelos originais eram artefatos internos).

Ordem da página:
1. **Hero + placar (M1)**: título, ambiente (staging), PR/preview, data, conta. Quatro números: perguntas reais, certas, com gap (ex. "caíram na lista"), tempo mediano. Frase de escopo: resposta real, sem replay e sem mock, dado de saúde só agregado.
2. **Nav**: pílulas de âncora (Gaps, Tipos de visual, um por fluxo, Bordas, Metodologia, Não verificado).
3. **Resumo no topo**: duas caixas (o que funcionou × o que falhou/mudou) em linguagem simples; tabelas **Por fluxo** e **Por visual_type** (com R1 × R2 se houver rodada anterior); **Tempo** (mín/mediana/máx, erro HTTP, 503, recusa de limite).
4. **Gaps (M4)**, tabelas por dono: Bug de front; Bug ou limite de back / dados; Decisão de produto pendente; Polimento (não conta). Cada linha: pílula de gravidade (Alto quebra leitura ou confiança; Médio degrada ou contradiz; Baixo polimento; Info contexto), título em negrito, o que acontece com números, **Correção sugerida**, `Evidência:` com links `#c-<id>`. Contradição entre fontes (ex. Home × agente) só entra como formato/capacidade, nunca valor stg × prod.
5. **Tipos de visual (M2)**: uma linha por `visual.tipo` (barras, ranking, tabela, linha, numero, definicao), mais "sem visual", "estado" (código) e "outro tipo" (se não saiu: "não verificado"). Colunas: perguntas, o que o front desenhou, resultado (ok / parcial / não desenha). Barra tricolor (verde/âmbar/vermelho) e tabela completa recolhida (fluxo, pergunta com link, tipo do back, pílula do front, segundos).
6. **Mapeamento (M3)**, quando houver falha de formato: tipo do back × componente esperado (frame do canvas/Figma) × como desenhar × front hoje.
7. **Repetidos da rodada anterior**: tabela pergunta, tipo, antes, agora, "corrigido"/"continua", com "Ver antes × depois" (print R1 × R2). Contador corrigidos/total.
8. **Uma seção por fluxo** ("Fluxo N", nome, subtítulo com a entrada e o contexto enviado): caixas "O que funcionou" e "O que falhou ou chamou atenção"; depois cards com gap primeiro e ok recolhidos.
   - **Card de gap**: pergunta, `visual_type`, tempo, confiança; "Back respondeu" × "Front mostrou"; bloco **Erro de montagem** quando for o caso (1. o que o back mandou, 2. o que o front montou, 3. diferença item a item, linha **Esperado**); par **Como está × Como deveria ser (M5)**: à esquerda o print real, à direita um mock refeito só com números do response real e o frame do canvas citado (ou "sem frame, sugestão"); prints (processando, resposta, fim da conversa); evidência técnica recolhida.
   - **Caso simples (M6)** para o que não é visual: limite diário, estado sem título, rodapé "não informado", contexto sem título.
   - **Linha ok**: recolhível, com "O que o front mostrou", print e evidência técnica (request com token mascarado, status e tempo do POST, response do POST, etapas do polling, GET final).
9. **Teste de back direto (M7)**, se o teste incluiu o endpoint: filtro por tipo; por pergunta, recolhível com request, tempo, GET cru, gráfico desenhado só do payload e **Origem dos números** (id, rótulo, exibido, `origem.caminho`; contas como `razao` com os operandos).
10. **Bordas e erros (M8)**: tabela caso, entrada, esperado, obtido, HTTP, resultado.
11. **Cenários com print (M10)**, para validar PR de tela (NPS, ID-xxxx): seção por empresa/cenário, cenário numerado com explicação curta, print legendado (ambiente, PR, "resposta da API alterada só no navegador" quando for o caso) e grade de logs request/response.
12. **Mobile 390 px**, com prints.
13. **Metodologia (M9)**: conta, endpoints, polling (intervalo e teto), lotes em paralelo, avaliações de QA marcadas "Teste QA - ignorar", cota diária usada (limite 60 por usuário/dia).
14. **Nota de escopo e fonte (M11)** + **O que não foi verificado** (sempre presente).

Regras que valem para todos os módulos: "Como deveria ser" nunca inventa número (usa só o payload real); frases com [Certo]/[Provável]/[Incerto] onde houver inferência; cada gap aponta os ids dos casos; aviso de fallback sem erro HTTP deve ser dito ("o aviso parece erro, mas não é").

## Resposta ao pedinte
Responder na mensagem de origem com o link do artefato e a lista curta de gaps, por dono. Se corrigir depois, dizer o que foi retirado e os novos totais.

---

# Como construir, passo a passo (sem abrir o artefato modelo)

Arquivos desta skill: `base.css` (CSS completo, com tokens claro/escuro, para colar em `<style>`) e `esqueleto.html` (marcação de cada bloco com `{{marcadores}}`). Use os dois; o texto abaixo explica as decisões.

## 1. Coletar os dados (antes de qualquer HTML)
Para cada pergunta/caso, guardar um registro com: `id` (ex. `f1-b08`, `rep-g02`), fluxo, texto da pergunta, contexto enviado, **todos os eventos HTTP** (POST de criação com request e response, cada GET do polling com `etapa.rotulo`, GET final), tempo total, e um print do que a tela mostrou. Mascarar o token na hora de gravar. Isso vira a evidência técnica e a fonte de todos os números do resumo.
- Tela: Playwright MCP. Endpoint direto: `ambiente/api-helper.mjs` (Node 18+). Volume: script Node com `playwright` em diretório temporário. Ver `ambiente/AMBIENTE-DE-TESTES.md` seção 0 no ambiente de staging, conta de teste, uma pergunta por vez. Respeitar limite diário por usuário (se houver); dividir entre duas contas se precisar.
- Print: screenshot do diálogo/card com a resposta, não da página inteira. Imagens com carregamento tardio podem faltar; esperar o carregamento. Fechar modais de pesquisa (NPS) antes do print.
- O DOM acumula respostas da mesma conversa: isolar o trecho da resposta testada antes de comparar.

## 2. Classificar cada caso (automático, nunca no olho)
Dois campos por caso:
- **Back**: o `visual_type` da response (`resposta.visual.tipo`: barras, ranking, tabela, linha, numero, definicao), ou `sem visual`, ou `estado` (`resposta.tipo = estado` com `estado.codigo`), ou `sem resposta` (GET termina com `status: sem_resposta`), ou recusa (HTTP 200 `ok:false, status:recusada`).
- **Front**: o formato realmente renderizado, lido do DOM (ex.: barras/ranking = elementos de barra com rótulo e valor, ranking numerado; linha = svg do gráfico; tabela = `<table>` real; numero/definicao = lista de definição; fallback antigo = texto “O gráfico desta resposta não pôde ser exibido” seguido de lista “Indicador | Valor”).
Depois comparar:
1. **Formato**: front renderizado = `visual_type` do back? Se não, é **erro de montagem** (gap de front). Tabela com `visual_type` tabela é correta.
2. **Fidelidade**: itens, rótulos, valores exibidos e ordem do front = `visual.itens/colunas/linhas` do back. Comparar por igualdade exata de rótulo (nunca por “contém”, gera falso positivo com títulos).
3. **Conteúdo**: resposta vazia, errada, com erro, ou visual quebrado.
Um caso é **ok** quando passa nas três. Qualquer falha vira gap, com dono: **front** (montagem), **back / dados** (resposta ausente, dado que sumiu, regressão), **produto** (decisão pendente: tela oferece algo que o assistente recusa, sugestão sem conteúdo). **Polimento** (visual/UX sem erro) fica numa lista à parte e não conta como gap.
Nunca marcar como gap uma diferença de valor entre tela e agente (bases diferentes). Só formato e capacidade.

## 3. Registrar cada gap como objeto
`{dono, gravidade, título, porque, esperado:{print, legenda}, ajuste}` e ligar aos ids. Um mesmo gap pode valer para vários casos (agrupar por título; a tabela de gaps lista os ids como links `#c-<id>`). “Como deveria ser” usa o print de um caso equivalente que saiu certo, ou o print da rodada anterior; nunca inventar mock.
Gravidade: **Alto** quebra a leitura ou a confiança; **Médio** degrada ou contradiz; **Baixo** polimento.

## 4. Números do resumo (todos calculados, nenhum digitado à mão)
- Por fluxo e por `visual_type`: perguntas, ok, com gap, erros de montagem. Se houver rodada anterior, guardar os totais dela (R1) numa tabela fixa no script e mostrar lado a lado. Total deve fechar com a soma dos fluxos.
- Repetidos: lista de casos da rodada anterior que falharam, reexecutados com a mesma pergunta; para cada um, `visual_type` antes/depois, resultado do front antes/depois e “corrigido” ou “continua”; contador `corrigidos/total`.
- Tempo: mediana, mínimo e máximo dos tempos totais; contar erros HTTP, 503 e recusas por limite.
- O texto das duas caixas (“Corrigido” e “Continua”) usa esses contadores; reescrever a cada rodada.

## 5. Gerar a página
Script (Node) que lê os registros e escreve um `index.html` mais `shots/*.jpg`. Regras de geração:
- Escapar HTML em tudo que vem de resposta; JSON da evidência com `JSON.stringify(x, null, 2)` dentro de `<pre>`.
- Ordem: hero → nav (pílulas de âncora) → resumo → gaps → repetidos → um `<section class="flow">` por fluxo → mobile → não verificado (ver `esqueleto.html`).
- Em cada fluxo: contadores (`.stats2`), duas caixas `.sum`, tabela por visual_type, `<details>` de contexto (fluxos de Aprofundar), cards de gap primeiro, linhas ok depois (recolhidas).
- Card de gap: `class="case gap"` (borda esquerda vermelha), `id="c-<id>"`, linha `.vtrow` com a pílula escura `visual_type`, pílula de gravidade (`s-alto`, `s-med`, `s-baixo`) e pílula do dono (`own-front`, `own-back`, `own-produto`), grade `.cmp` com “Agora” (`.ch.bad`) × “Como deveria ser” (`.ch.ok`), bloco `.erro` (rótulo vermelho `.et`, “Por que não saiu certo”, linha tracejada `.esp` com “Ajuste sugerido”) e evidência recolhida. Em erro de montagem, o `.erro` descreve: o que o back mandou, o que o front montou, diferença item a item e a linha esperada.
- Linha ok: `<details class="okc">` com ponto verde, pergunta, pílula `visual_type`, tempo; dentro, “O que o front mostrou” (descrição objetiva gerada do payload: N barras/posições, colunas e linhas da tabela, pontos da linha), print e evidência.
- Imagens: converter para JPEG (qualidade ~60, largura 760 px): macOS `sips -s format jpeg -s formatOptions 60 --resampleWidth 760 in.png --out out.jpg`; Linux/Windows com ImageMagick `magick in.png -resize 760x -quality 60 out.jpg`; sem nenhum dos dois, Node com `sharp` num diretório temporário (`sharp(in).resize(760).jpeg({quality:60}).toFile(out)`); `loading="lazy"`; link para abrir em nova aba; legenda em `figcaption`. Prints da rodada anterior entram com prefixo `r1-`.
- Estilo: tokens do `base.css` (laranja `--or`, gradiente do hero, roxo `--deep` para a pílula visual_type, verde/âmbar/vermelho para ok/aviso/erro), fonte Funnel Display (Google Fonts) com fallback, cantos arredondados em base 8, tema claro e escuro, `<meta name="claude:viewport-fit-sides" content="cover">`, gutter `max(16px, env(safe-area-inset-*))`, tabelas dentro de `.tw` com `overflow-x:auto`.

## 4b. Seções finais
- **Mobile (390 px)**: rodar 2 a 5 perguntas em viewport 390 px, com uma tabela larga e uma linha; dizer se a página tem overflow e se tabelas rolam por dentro do card (e se há indício visual de rolagem).
- **O que não foi verificado**: sempre presente. Listar erros que não foram reproduzidos com dado real (503, timeout, conversa não encontrada), leitor de tela, áreas fora do escopo pedido e a regra “valores de tela não comparados com o agente (stg × prod)”.

## 6. Publicar e responder
1. Artifact `publish` com `file_path` do `index.html` e `files` mapeando cada `shots/<nome>.jpg` ao arquivo local (ícone na primeira publicação; título curto de 2 a 4 palavras no `<title>`). Nova rodada ou correção: republicar no mesmo `url`; remover com `null` os prints que saíram.
2. Conferir depois de publicar: contadores batem com as tabelas, nenhuma imagem faltando, âncoras funcionam, cabe em 390 px.
3. Responder na mensagem do pedinte (`orchestration reply`, texto entre aspas simples, sem apóstrofo) com o link e a lista curta de gaps por dono (front, back/dados, produto, polimento). Em correção, dizer o que foi retirado e os novos totais.
