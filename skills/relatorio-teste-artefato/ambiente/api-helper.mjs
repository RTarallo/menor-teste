// Helper para chamar endpoints direto (sem tela). Node >= 18 (fetch nativo), sem dependências.
// Credencial só por variável de ambiente; nada é impresso sem máscara.
// Uso: QA_API=<base URL descoberta pelo link do front> QA_USER=... QA_PASS=... node meu-teste.mjs
export const API = process.env.QA_API;
if (!API) throw new Error('QA_API não definido: descobrir a base URL pelo link do front (AMBIENTE-DE-TESTES.md, seção 1a)');            // base URL da API (descoberta pelo link do front, ver AMBIENTE seção 1a)
const HDR = {'content-type': 'application/json', ...(process.env.QA_APP_HEADER ? {'x-app': process.env.QA_APP_HEADER} : {})};
export const P = {                                    // caminhos da API sob teste, definidos por variável (nada fixo aqui)
  login: process.env.QA_LOGIN_PATH,                    // ex. /auth/signin
  asks: process.env.QA_ASKS_PATH,                      // ex. /companies/{id}/assistant/questions (use {id})
};

export const mask = s => String(s ?? '')
  .replace(/Bearer\s+[A-Za-z0-9._~+\/-]+=*/g, 'Bearer ***')
  .replace(/"(token|accessToken|access_token|refreshToken|password|senha)"\s*:\s*"[^"]*"/gi, '"$1":"***"')
  .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, m => m.slice(0, 8) + '-…')
  .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '***@***');

// Chamada com tempo e log mascarado. Retorna {status, ms, json, text}.
export async function call(method, path, {token, body, log} = {}) {
  const t0 = Date.now();
  const res = await fetch(API + path, {
    method, headers: {...HDR, ...(token ? {authorization: `Bearer ${token}`} : {})},
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text(); let json = null; try { json = text ? JSON.parse(text) : null; } catch {}
  const out = {status: res.status, ms: Date.now() - t0, json, text};
  log?.push({m: method, u: mask(path), req: body === undefined ? undefined : JSON.parse(mask(JSON.stringify(body))), status: out.status, ms: out.ms, res: json ? JSON.parse(mask(JSON.stringify(json))) : mask(text).slice(0, 400)});
  return out;
}

// Login: pega QA_USER/QA_PASS do ambiente. O formato do token na resposta pode variar; ajustar o campo.
export async function login(log) {
  const r = await call('POST', P.login, {body: {email: process.env.QA_USER, password: process.env.QA_PASS}, log});
  const j = r.json || {};
  const token = j.token ?? j.accessToken ?? j.access_token ?? j.data?.token ?? j.data?.accessToken;
  if (r.status >= 400 || !token) throw new Error(`login falhou: HTTP ${r.status} (parar e avisar o dono; não tentar outra credencial)`);
  return token;
}

// Assistente de IA (contrato interno configurável): POST pergunta, polling até sair de "processando" (teto 120 s), devolve o GET final.
export async function perguntar(token, companyId, pergunta, contexto = {origem: 'geral'}, log, {pollMs = 1500, maxMs = 120000} = {}) {
  const base = P.asks.replace('{id}', companyId);
  const t0 = Date.now();
  const post = await call('POST', base, {token, log, body: {pedido_id: crypto.randomUUID(), pergunta, contexto}});
  if (post.status !== 202) return {fase: 'post', post};                        // recusa (ex. limite_diario) ou erro
  const id = post.json.pergunta_id; const etapas = [];
  while (Date.now() - t0 < maxMs) {
    await new Promise(r => setTimeout(r, pollMs));
    const g = await call('GET', `${base}/${id}`, {token, log});
    const rot = g.json?.etapa?.rotulo; if (rot && etapas.at(-1) !== rot) etapas.push(rot);
    if (g.status !== 200 || g.json?.status !== 'processando') return {fase: 'final', post, final: g, etapas, totalMs: Date.now() - t0};
  }
  return {fase: 'timeout', post, etapas, totalMs: Date.now() - t0};
}

// Avaliação de QA (sempre com o comentário padrão). nota/formato: conferir o contrato antes de usar.
export const avaliar = (token, companyId, perguntaId, body, log) =>
  call('POST', `${P.asks.replace('{id}', companyId)}/${perguntaId}/avaliacao`,
       {token, log, body: {...body, comentario: 'Teste QA - ignorar'}});
