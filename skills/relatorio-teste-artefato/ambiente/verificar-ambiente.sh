#!/usr/bin/env bash
# Verificação inicial do ambiente de testes. Não imprime segredos. Uso: bash verificar-ambiente.sh [caminho/do/qa.env]
ENVF="${1:-$HOME/.config/menor-teste/qa.env}"
ok(){ printf 'OK    %s\n' "$1"; }; ko(){ printf 'FALTA %s\n' "$1"; FAIL=1; }; FAIL=0
if command -v node >/dev/null; then v=$(node -v | tr -d v); [ "${v%%.*}" -ge 18 ] && ok "node $v (helper fetch: >=18)" || ko "node $v: precisa >=18"; [ "${v%%.*}" -ge 20 ] || echo "AVISO Playwright MCP pede Node >=20 (atual $v)"; else ko "node não instalado (sem ele: só curl e Playwright MCP)"; fi
command -v npx >/dev/null && ok "npx" || ko "npx (necessário para o Playwright MCP)"
command -v curl >/dev/null && ok "curl" || ko "curl"
if command -v gh >/dev/null; then gh auth status >/dev/null 2>&1 && ok "gh autenticado" || ko "gh sem login (rodar: gh auth login)"; else ko "gh não instalado"; fi
ORCA="${ORCA_CLI_COMMAND:-orca}"; command -v "$ORCA" >/dev/null && ok "orca CLI" || echo "AVISO orca CLI não encontrado no PATH (ORCA_CLI_COMMAND)"
if command -v claude >/dev/null; then claude mcp list 2>/dev/null | grep -qi playwright && ok "Playwright MCP configurado" || echo "AVISO Playwright MCP não listado (instalar: claude mcp add playwright npx @playwright/mcp@latest); na sessão, conferir com ToolSearch 'playwright browser'"; else echo "AVISO claude CLI ausente: conferir o Playwright MCP pela sessão (ToolSearch 'playwright browser')"; fi
if [ -f "$ENVF" ]; then
  perm=$(stat -f %Lp "$ENVF" 2>/dev/null || stat -c %a "$ENVF" 2>/dev/null); [ "$perm" = "600" ] && ok "qa.env com permissão 600" || echo "AVISO qa.env com permissão $perm (usar chmod 600)"
  for k in QA_USER QA_PASS; do grep -Eq "^$k=.+" "$ENVF" && ! grep -Eq "^$k=<" "$ENVF" && ok "$k definido" || ko "$k vazio ou placeholder em $ENVF"; done
else ko "arquivo $ENVF não existe (copiar qa.env.example e pedir as contas ao dono)"; fi
if command -v sips >/dev/null || command -v magick >/dev/null || command -v convert >/dev/null; then ok "conversor de imagem (sips/ImageMagick)"; else echo "AVISO sem conversor de imagem: usar sharp (ver seção 6)"; fi
exit $FAIL
