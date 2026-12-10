# Menor Teste

Agente de QA que valida tickets: lê a história, testa tudo o que ela promete (chamadas de API e telas) e comenta o que achar em papo reto, no chat. Gera artefato (relatório) só quando o volume pede ou quando solicitado.

## O que tem aqui
- `SOUL.example.md`: exemplo genérico de instruções do agente (adapte ao seu ambiente).
- `skills/relatorio-teste-artefato/`
  - `SKILL.md`: módulos do relatório completo e como montar.
  - `CASOS-DE-PEDIDO.md`: modo padrão (chat, papo reto), mapa de formato e catálogo de 20 pedidos típicos.
  - `ambiente/`: `AMBIENTE-DE-TESTES.md` (pré-requisitos, login, Playwright MCP, prints), `api-helper.mjs` (chamada direta de endpoint com `fetch`), `verificar-ambiente.sh`, `qa.env.example`.
  - `design-system/`, `base.css`, `esqueleto.html`: estilo e marcação do relatório.

## Pré-requisitos
- Node.js 18+ (helper de API, sem `npm install`); 20+ para o Playwright MCP.
- [Playwright MCP](https://github.com/microsoft/playwright-mcp) habilitado no cliente (`claude mcp add playwright npx @playwright/mcp@latest`).
- `gh` autenticado (opcional) e um conversor de imagem (`sips`, ImageMagick ou `sharp`).

## Começar
1. Copie `skills/relatorio-teste-artefato/ambiente/qa.env.example` para fora do repositório (ex. `~/.config/menor-teste/qa.env`, `chmod 600`) e preencha com contas de **staging**.
2. `bash skills/relatorio-teste-artefato/ambiente/verificar-ambiente.sh` e corrija o que faltar.
3. Instale a pasta `skills/relatorio-teste-artefato` como skill do seu agente.

## Regras
Só staging. Token e credencial sempre mascarados. Dado de saúde só agregado. O agente não altera nada (comentário, label, PR) sem autorização do dono.

## Licença
MIT, ver `LICENSE`.

## Segurança
Nunca commite `qa.env`, prints ou logs de teste. Rode um scanner de segredos antes de publicar.
