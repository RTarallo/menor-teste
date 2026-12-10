# Configurar o ambiente de testes (portal, assistente de IA e afins)

Regras duras: **só staging** (o dono manda o link do front a testar; produção só se ele pedir explicitamente). **Nunca gravar senha, token ou e-mail pessoal** nesta pasta, na memória ou no artefato: credencial vem do dono, fica em arquivo/variável local fora da skill, e no relatório aparece `Bearer ***`. Dado de saúde só agregado.

## 0. Pré-requisitos e ferramentas (o que usar para quê)
| Ferramenta | Para quê | Requisito |
|---|---|---|
| Playwright MCP (`mcp__plugin_playwright_playwright__browser_*`) | Testar tela e ler as chamadas que o front faz | MCP habilitado na sessão; ver seção 5 |
| Node 18+ com `fetch` nativo (`ambiente/api-helper.mjs`) | Chamar endpoint direto, sem tela: login, POST, polling, bordas | `node -v` >= 18; **sem `npm install`**; aqui v26.5.0 |
| Node + pacote `playwright` (script) | Só volume (dezenas de casos, lotes, duas contas) | `npm i playwright` num diretório temporário (`mktemp -d`), nunca na home do bot |
| `curl` (Bash) | Checagem pontual de status/header | Só quando Node não estiver disponível ou for 1 chamada |
Sem Node: usar `curl` e o Playwright MCP; avisar o dono de que o helper e o script de volume não rodam. Credenciais por variável de ambiente (`QA_USER`, `QA_PASS`; `QA_API` é descoberto pelo link, ver 1a), nunca em arquivo da skill.

## 0a. Verificação inicial (rodar antes de qualquer teste)
`bash ambiente/verificar-ambiente.sh [caminho/qa.env]` confere, sem imprimir segredo: Node (>=18 para o helper, >=20 para o Playwright MCP), npx, curl, `gh` autenticado, CLI do Orca, Playwright MCP configurado, `qa.env` (existe, permissão 600, `QA_USER`/`QA_PASS` preenchidos; `QA_API` é opcional, descoberto pelo link) e conversor de imagem. Sai com código 1 se faltar algo essencial; `AVISO` não bloqueia. Verificado em 2026-12-10 nesta máquina (sem `qa.env`: reportou a falta corretamente). Dentro da sessão, o Playwright MCP também se confere com ToolSearch `playwright browser`.
**Credenciais:** copiar `ambiente/qa.env.example` para fora da skill (ex. `~/.config/menor-teste/qa.env`, `chmod 600`), preencher com as contas fornecidas pelo dono e carregar com `set -a; . ~/.config/menor-teste/qa.env; set +a` antes de rodar o helper. Nunca commitar o arquivo preenchido.

## 1. Antes de começar (checklist)
1. Link do front: pedir ao dono o link da tela a testar (preview do PR ou ambiente de staging). Não presumir nem guardar nenhum host na skill.
2. Base URL da API: **o dono não precisa informar**; eu descubro a partir do link (seção 1a) e confirmo com ele se houver dúvida.
3. Contas de teste: pedir ao dono as contas de staging (uma por empresa/perfil necessário). Para volume, pedir **duas contas** por causa do limite de 60 perguntas por usuário por dia no assistente.
4. Qual empresa e perfil: o usuário pode ter várias empresas; o `:id` vem da lista de empresas do usuário.
5. Descobrir o que o ticket exige (história, PR, canvas/Figma, contrato da API) e montar a lista de casos antes de gastar cota.

### 1a. Descobrir a base URL da API a partir do link
1. Abrir o link com o Playwright MCP (`browser_navigate`) e fazer login com a conta de teste (credenciais só por variável, ver seção 2).
2. Ler as chamadas com `browser_network_requests` (somente `fetch`/`xhr`). A base URL da API é a **origem** (esquema + host + porta) das chamadas JSON que não vão para o próprio host do front; se houver vários hosts, a base é a mais frequente nas chamadas de negócio (login, listas, perguntas). O caminho da chamada de login (POST com e-mail e senha) revela o caminho de autenticação e o cabeçalho de app/origem (`x-app` ou similar) revela `QA_APP_HEADER`.
3. Conferir com uma chamada segura (GET sem efeito colateral, ex. a lista que a Home já carregou) e anotar `QA_API`, `QA_LOGIN_PATH`, `QA_ASKS_PATH`, `QA_APP_HEADER` só na sessão (nunca na skill nem na memória).
4. Dizer ao dono em uma linha o que descobri ("front X chama a API Y") e **parar para confirmar** se: houver mais de um candidato; o host não parecer de staging/preview (parece produção); ou o login devolver 401/403.
5. Sem Playwright MCP: pedir ao dono a base URL ou um HAR/print da aba Rede.

## 2. Credenciais (sem expor)
- Pedir ao dono um arquivo local fora da skill (por exemplo `~/.config/menor-teste/qa.env`, permissão 600) com `QA_USER`, `QA_PASS`, e `QA_USER2`/`QA_PASS2` se houver segunda conta. Se ele não tiver, perguntar uma vez; nunca pedir para colar a senha em chat público nem escrevê-la em arquivo do repositório.
- Ler por variável de ambiente no script; nunca imprimir. Em logs: `Authorization: Bearer ***`, trocar UUIDs por `xxxxxxxx-…`, mascarar e-mails e CNPJ se não forem necessários.
- 401/403 inesperado: parar e avisar o dono (conta sem permissão ou sessão expirada); não tentar outras credenciais.

## 3. Login
- **Pela tela (Playwright)**: abrir a URL, esperar ~2,5 s, preencher o campo de e-mail (`input[type=text],input[type=email]`), a senha (`input[type=password]`), clicar `button[type=submit]`, esperar ~7 s. Conferir que a Home carregou (não parou em modal de pesquisa NPS; fechar antes de fotografar).
- **Pela API**: `POST <CAMINHO_LOGIN>` com `{email, password}` → token (Bearer). Cabeçalhos das chamadas: `Authorization: Bearer <token>`, `x-app: <app>`, `content-type: application/json`.
- Staging pode derrubar sessão; se o token expirar no meio de uma rodada, refazer login e reexecutar só o caso interrompido.

## 4. Contrato da API sob teste (preencher por projeto)
O contrato real fica no repositório/documentação do time, não aqui. Registrar, para cada API testada: caminhos (login, criar, consultar, avaliar), cabeçalhos exigidos (ex. app/origem), formato do corpo, estados da resposta (processando/pronta/recusada/sem resposta), limites (ex. perguntas por usuário por dia) e idempotência (id de pedido repetido). Passar caminhos ao helper por variável (`QA_LOGIN_PATH`, `QA_ASKS_PATH` com `{id}`, `QA_APP_HEADER`), ver `qa.env.example`.
Padrão de assistente assíncrono (exemplo genérico): POST cria e devolve 202 com ids; GET em polling a cada ~1,5 s (teto 120 s) devolve `processando` (com rótulo da etapa) até `pronta` ou `sem_resposta`; recusa pode vir como HTTP 200 com `ok:false`. Avaliações de teste sempre com o comentário "Teste QA - ignorar". Use um id de pedido novo por caso.

## 4b. Chamar endpoint direto (helper fetch)
Arquivo: `api-helper.mjs` (nesta pasta). Node 18+ com `fetch` nativo, sem instalar pacote. Verificado: sintaxe e máscara de token/UUID/e-mail; **não testado contra a API** (o formato do token no login e o corpo da avaliação precisam ser conferidos na primeira chamada real).
```js
import {login, perguntar, avaliar, call} from '/caminho/para/ambiente/api-helper.mjs';   // copiar para o diretório temporário do teste
const log = [];
const token = await login(log);                                   // QA_USER / QA_PASS do ambiente
const r = await perguntar(token, '<companyId>', 'Mostre a evolução mensal de consultas nos últimos 6 meses.', {origem: 'geral'}, log);
console.log(r.fase, r.final?.json?.resposta?.visual?.tipo, r.totalMs);   // log já sai mascarado
```
Rodar: `QA_API=<base URL descoberta pelo link> QA_USER=... QA_PASS=... node teste.mjs` (variáveis vindas do arquivo local do dono; nunca digitadas na resposta). `call(method, path, {token, body, log})` serve para qualquer outro endpoint (401/403/404/422, `pedido_id` repetido). Cada item do `log` traz request, status e tempo, mascarados, prontos para a evidência técnica. Parar no primeiro 401/403 inesperado e avisar o dono; respeitar o teto de 60 perguntas por usuário por dia.
Node: precisa estar instalado (versão 18 ou superior; aqui é a v26.5.0 com npm 11.17.0). Conferir com `node -v`. Sem Node, usar `curl` para chamada pontual.

## 5. Navegador: usar o Playwright MCP (padrão)
Para testar tela, **usar o Playwright MCP** (ferramentas `mcp__plugin_playwright_playwright__browser_*`), não curl nem HTML solto. Se as ferramentas aparecerem só como nome deferido, carregar o schema com ToolSearch (`select:mcp__plugin_playwright_playwright__browser_navigate,...`) antes de chamar.
- Fluxo: `browser_navigate` (URL de staging) → `browser_snapshot` (ler a página pela árvore de acessibilidade, melhor que print para achar elemento) → `browser_type` / `browser_fill_form` / `browser_click` → `browser_wait_for` (texto ou tempo) → `browser_take_screenshot`.
- Rede: `browser_network_requests` e `browser_network_request` para ver request/response/status/tempo de cada chamada (é daí que vem a evidência técnica; mascarar token e UUID). `browser_evaluate` para ler o DOM, medir overflow e isolar a resposta testada. `browser_resize` para 390 px (mobile) e `browser_emulate_media` para tema claro/escuro. `browser_console_messages` para erro de console. `browser_run_code_unsafe` só quando precisar interceptar rota (resposta alterada só no navegador), dizendo isso na legenda.
- Fonte: https://github.com/microsoft/playwright-mcp. `.playwright-mcp/` é a pasta de saída padrão que o MCP cria na raiz de trabalho (aqui, a home do bot). Por padrão o acesso a arquivos é restrito à raiz de trabalho (opção `--allow-unrestricted-file-access` libera, não usar); `--output-dir` / `PLAYWRIGHT_MCP_OUTPUT_DIR` muda a pasta dos arquivos com nome automático. Capacidades extras (rede, devtools, vision, pdf) vêm por `--caps`.
- Limite conhecido: `browser_take_screenshot` só grava dentro da home do bot ou da pasta `.playwright-mcp/`; usar `filename` relativo a `.playwright-mcp/` e depois converter/copiar para o diretório temporário do relatório.
- Credencial: nunca digitar senha em texto de resposta; ler da variável/arquivo local e passar só ao campo (nunca imprimir). Fechar modal de pesquisa (NPS) antes de fotografar.
- Quando usar script Node em vez do MCP: volume (dezenas de perguntas com polling, lotes em paralelo, duas contas). Aí vale o helper abaixo, em diretório temporário. Para 1 a poucos casos, MCP.

### Script Node (só para volume; fora da pasta de casa)
Não instalar nada na home do bot. Usar um diretório de trabalho temporário (`mktemp -d`), `npm i playwright` lá, e apagar ao final. Guardar scripts, prints e JSONs nesse diretório; só o resultado final (HTML + `shots/*.jpg`) sobe no artefato.

Esqueleto do helper (sem credencial):
```js
import {chromium} from 'playwright';
const BASE = process.env.QA_BASE;            // preview do PR ou <URL_FRONT_STAGING>
const mk = s => String(s ?? '').replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, m => m.slice(0,8)+'-…');
export async function start(vp = {width:1360, height:900}) {
  const b = await chromium.launch(); const ctx = await b.newContext({viewport: vp}); const p = await ctx.newPage(); const log = [];
  p.on('request', r => { if (/assistente/.test(r.url())) log.push({t:Date.now(), m:r.method(), u:mk(new URL(r.url()).pathname), req:r.postData() ? JSON.parse(r.postData()) : undefined, auth:'Bearer ***'}); });
  p.on('response', async r => { const e = log.find(x => x.u === mk(new URL(r.url()).pathname) && x.m === r.request().method() && x.status === undefined); if (!e) return;
    e.status = r.status(); e.ms = Date.now() - e.t; try { e.res = JSON.parse(await r.text()); } catch { e.res = '(não JSON)'; } });
  return {b, ctx, p, log};
}
export async function login(p, user, pass) {
  await p.goto(BASE + '/', {waitUntil:'domcontentloaded'}); await p.waitForTimeout(2500);
  await p.locator('input[type="text"],input[type="email"]').first().fill(user);
  await p.locator('input[type="password"]').first().fill(pass);
  await p.locator('button[type="submit"]').first().click(); await p.waitForTimeout(7000);
}
```
Perguntar: `textarea` do `[role=dialog]`, Enter, esperar o GET com `status != processando` (ou POST != 202), rolar o diálogo ao fim, `screenshot` do diálogo (não da página).

## 5a. Playwright MCP: o que é, requisitos e instalação
Fonte: README de https://github.com/microsoft/playwright-mcp (lido em 2026-12-10).
- **O que é**: servidor MCP que controla um navegador via Playwright. Lê a página pela **árvore de acessibilidade** (texto estruturado, sem depender de visão por imagem), por isso `browser_snapshot` é o jeito padrão de achar elemento; print é para evidência.
- **Requisitos**: Node.js 20 ou superior e um cliente MCP (Claude Code, Claude Desktop, VS Code, Cursor etc.). Navegador padrão é o Chromium do Playwright; `--browser` troca (chrome, firefox, webkit, msedge).
- **Instalar (Claude Code)**: `claude mcp add playwright npx @playwright/mcp@latest`. Config padrão de qualquer cliente: `{"mcpServers":{"playwright":{"command":"npx","args":["@playwright/mcp@latest"]}}}`. Nesta sessão ele já vem habilitado pelo plugin do Orca/Claude (não verifiquei com quais argumentos); conferir o que está ativo antes de depender de uma opção.
- **Opções úteis** (argumentos ou variáveis `PLAYWRIGHT_MCP_*`): `--headless`, `--isolated` (perfil só em memória, nada salvo em disco), `--storage-state <arquivo>` (sessão inicial), `--user-data-dir <pasta>`, `--viewport-size 390x844` (mobile), `--output-dir <pasta>` (arquivos com nome automático), `--caps vision,pdf,devtools` (capacidades extras; rede e storage também são opt-in por caps), `--allow-unrestricted-file-access` (não usar).
- **Perfil e login**: por padrão o perfil é **persistente** (cookies e sessão ficam em `~/Library/Caches/ms-playwright/mcp-{canal}-{hash-do-workspace}` no macOS), então um login de staging pode sobrar para a próxima sessão. Para teste de QA, preferir `--isolated` ou **fazer logout e apagar o perfil ao fim**. Um perfil persistente só aceita uma instância por vez: duas sessões no mesmo workspace conflitam (usar `--isolated` ou `--user-data-dir` distinto).
- **Segurança**: o próprio README diz que o Playwright MCP **não é fronteira de segurança**. Usar só em staging, com conta de teste, e não abrir URL que não seja do ambiente de teste.
- **Alternativa**: a Microsoft indica o playwright-cli (https://github.com/microsoft/playwright-cli) para agentes de código por gastar menos tokens; o MCP serve melhor para exploração com estado persistente. Aqui o padrão é o MCP; o CLI não está configurado.

## 6. Prints e evidência
- Screenshot do diálogo/card, não da página inteira; esperar imagens carregarem; fechar modais de pesquisa.
- Três prints por pergunta do assistente: processando, resposta, fim da conversa.
- Converter para JPEG (qualidade ~60, largura 760 px): macOS `sips -s format jpeg -s formatOptions 60 --resampleWidth 760 in.png --out out.jpg`; Linux/Windows com ImageMagick `magick in.png -resize 760x -quality 60 out.jpg`; sem nenhum dos dois, Node com `sharp` num diretório temporário (`sharp(in).resize(760).jpeg({quality:60}).toFile(out)`)
- Mobile: viewport 390 px, 2 a 5 perguntas (uma tabela larga e uma linha).
- Cenário com resposta da API alterada (NPS, Excel): alterar só no navegador (rota interceptada), dizer isso na legenda, nunca no ambiente.
- Guardar por caso: request, status e tempo do POST, cada GET do polling (`etapa.rotulo`), GET final, tempo total, print. Tudo mascarado.

## 7. Cuidados
- DOM acumula respostas da mesma conversa: isolar o trecho da resposta testada.
- Não comparar valor de tela (base stg) com valor do agente (base prod): comparar só formato e capacidade.
- Não criar nem alterar dados reais além das avaliações de QA marcadas; não comentar em PR/ticket sem o dono liberar.
- Limite diário atingido: parar, registrar como achado de ambiente (precisa de conta de QA ou teto configurável) e seguir com a outra conta.
