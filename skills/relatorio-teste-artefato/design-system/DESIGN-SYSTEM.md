# Design System Starbem, abstraído para os relatórios de teste

Tokens de marca em `tokens.css` e o que já está aplicado em `../base.css`. O logotipo não é distribuído aqui (marca registrada); use o oficial. Em conflito, vale o pedido do dono, depois este arquivo.

## Identidade
Marca solar: laranja = energia, off-white = luz. Clareza, acolhimento, tecnologia leve. Relatório de teste é documento técnico: usar o DS com sobriedade (hero em degradê calm, resto limpo), sem excesso.

## Cores (tokens em `tokens.css`)
| Token | Hex | Uso no relatório |
|---|---|---|
| `--st-orange` | #ff5100 | Âncoras, links, número do fluxo, pílula do tipo, destaque |
| `--st-purple` | #8660ec | Acento B2B, ícones secundários |
| `--st-deep` | #461fae | Pílula `visual_type`, summary de details |
| `--st-pink` | #ed2e98 | Uso pontual |
| `--st-ink` / `--st-ink-soft` | #1c1430 / #5a5470 | Texto / texto secundário |
| `--st-line` | #e6e2ec | Bordas |
| `--st-cream` | #fff7f0 | Fundo da página (claro) |
Semânticas do relatório (já em `base.css`): ok verde (#1b7a45 sobre #e5f5ec), aviso âmbar (#8a4f00 sobre #fff0d6), erro vermelho (#b3261e sobre #fde7e5), info roxo claro.
Degradês: hero em **calm** (`--grad-calm`, salmão → lilás). **bold** só para destaque estratégico; nunca como fundo dominante.

## Tema claro e escuro
Tokens definidos em `:root` (claro); escuro redefinido em `@media (prefers-color-scheme: dark)` com `:root:not([data-theme="light"])` e em `:root[data-theme="dark"]`. Fundo escuro de referência #171120, card #211a2e, texto #f3eefb, linha #372d4a. Mock "Como deveria ser" fica em fundo branco nos dois temas (simula a tela real).

## Tipografia
Funnel Display (Google Fonts), pesos 300 a 700; fallback Verdana/system-ui. Título em Light 300 com palavra-chave em Bold 700 (assinatura). Corpo 16 px, mínimo 14 px; tabelas 14 px; labels em caixa alta com letter-spacing .05 a .08em. Código em ui-monospace 12,5 px.
`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@300;400;500;600;700&display=swap">` (único host de CSS permitido no artefato).

## Espaço e raio (base 8)
Espaço 8/16/24/32/48/64. Raio 8/16/24/32 e pill 999. Pílulas e botões em pill; cards r-3 (24); tabelas e prints r-2 (16).

## Liquid Glass
Só no hero (placar): `background:rgba(255,255,255,.6); border:1px solid rgba(255,255,255,.75); backdrop-filter:blur(18px) saturate(140%); border-radius:16px`.

## Componentes usados nos relatórios (todos em `../base.css`)
Hero com placar `.stats`; nav de pílulas; pílulas de gravidade (`.s-alto`, `.s-med`, `.s-baixo`, `.s-info`) e de status (`.ok`, `.warn`, `.bad`); tabela `.tw` com overflow interno; caixas `.sum`; card `.case` com borda esquerda por status; bloco `.erro`; par `.cmp` Como está × Como deveria ser; `details` recolhível; `.shots` e `figure/figcaption`; `.scn` (cenários numerados); `.bar3` (barra tricolor).
Ícones, se precisar: Material Symbols Rounded, peso 200, sem preenchimento.

## Tom do texto
pt-BR, sentence case, direto. Plural ("a gente/nós") em peças para cliente; nos relatórios técnicos, impessoal e objetivo. Sem imperativo em copy de produto; sem prometer resultado clínico.

## Não fazer
Cantos retos; fundo bold dominante; imagem escura; cor literal que só funciona num tema; scroll horizontal da página; texto corrido abaixo de 14 px.
