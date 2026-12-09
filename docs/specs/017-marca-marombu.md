# 017 — Marca Marombu (rebrand do app)

**Status:** nome e logo aprovados pelo usuário em 2026-12-09 (opção "B · Halter-m"); domínio `marombu.com` com compra a confirmar pelo usuário (BRD-001)

## Objetivo

O produto "Workout (Personal Trainer com IA)" passa a se chamar **Marombu**, com logo novo: um halter em que o "m"
minúsculo faz a pegada e as anilhas são lima. É da mesma família das marcas Fisgu e Tagarelu (letra minúscula,
traço grosso arredondado, acento de cor).

## Escopo

**Entra**

- Nome do produto em tudo o que o usuário vê: `app.name` em `src/messages/pt-BR.json` (manifest, título da aba,
  título do app instalado no iOS), README e título do `docs/status.md`
- Ícone do app redesenhado (substitui o halter genérico de `app-icon-drawing.tsx`): favicon 16 e 32, `favicon.ico`,
  apple 180, PWA 192 e 512, mascarável 512
- Componente reutilizável `BrandMark` (símbolo + wordmark "marombu") no login e no cabeçalho do Início
- Cores do manifest revistas (D2)

**Não entra (identificadores técnicos que ficam como estão)**

- `workout` como termo do glossário: tabelas (`workouts`, `workout_exercises`, `workout_sessions`), tipo `Workout`,
  rota `/workout`, APIs `/api/workouts`, `/api/workout-*`, componentes `workout/`, `simple-workout/`, `plan-edit/workout-editor` etc.
  É o "Treino A/B/C" do PRD, não o nome do produto
- Nome da fonte de mídia "Workout Free Videos" (é o nome do repositório de origem, com crédito/licença)
- Texto "workout app" nos prompts da IA (descrição genérica, não o nome do produto)
- Repositório GitHub `ewertonrichieri/workout`, `name` do `package.json`, projetos Vercel/Supabase, ambiente de nuvem
  `workout`, segredos (BRD-003)
- Chaves gravadas no aparelho com prefixo `workout` (BRD-002, D8)
- Domínio, e-mails transacionais e tela de login do Supabase/Google (o Google mostra o nome do projeto OAuth; BRD-004)

## Decisões

- **D1 — Nome:** "Marombu" em textos corridos e metadados (`app.name`); wordmark "marombu" minúsculo
  (`app.wordmark`), Geist 800, `letter-spacing: -0.045em`, à direita do símbolo.
- **D2 — Cores do ícone e do manifest:** o fundo do ícone passa de oliva (`#6b690c`) para `#12120e` (`--background`),
  porque o lima tem pouco contraste sobre o oliva. `background_color` continua `#12120e` (agora igual ao fundo do ícone:
  a tela de abertura do PWA fica contínua). `theme_color` (e `viewport.themeColor`) passa de `#6b690c` para `#12120e`:
  barra do sistema igual ao fundo de todas as telas e ao ícone; o cabeçalho oliva continua logo abaixo dela.
  Constantes em `src/lib/constants/app.ts` espelham os tokens do `globals.css` (`--background`, `--foreground`,
  `--accent-strong`) e um teste confere que não divergem.
- **D3 — Geometria (viewBox 64×64):** exatamente a aprovada, em constantes (`src/lib/constants/brand.ts`):
  fundo `rx 15`; anilhas `x 5/50, y 20, 9×28, rx 3,5` (lima); barra `M14 41 H50` traço 5; "m" com dois arcos
  `M19 41 V29 A6.5 6.5 0 0 1 32 29 V41` e `M32 29 A6.5 6.5 0 0 1 45 29 V41`, traço 6,5, pontas e junções arredondadas.
- **D4 — Favicon 16 e 32 (variante compacta):** em 16 px a barra some entre as pernas do "m" e o desenho embola.
  A variante compacta **omite a barra**, engrossa o "m" (traço 9, arcos de raio 6 entre x 20 e 44, de y 29 a 43) e
  aumenta as anilhas (`x 2/49, y 16, 13×34, rx 4`). Mantém o conceito (m entre duas anilhas lima). Vale para 16 e 32
  (32 também ficou mais legível que a completa); de 180 px para cima usa a geometria completa.
- **D5 — Formato de cada ícone:**

  | Ícone | Tamanho | Geometria | Fundo | Escala do desenho |
  |---|---|---|---|---|
  | `/icon/16`, `/icon/32` e `favicon.ico` | 16, 32 | compacta | quadrado arredondado (rx 15/64) | 1 |
  | `/icon/192`, `/icon/512` (`any`) | 192, 512 | completa | quadrado arredondado (rx 15/64), cantos transparentes | 1 |
  | `/icon/maskable` | 512 | completa | quadrado cheio (o sistema recorta) | `MASKABLE_ICON_SCALE` = 0,8 |
  | `/apple-icon` | 180 | completa | quadrado cheio (o iOS arredonda e não aceita transparência) | 1 |

  Zona segura do mascarável: círculo central com 80% do lado (raio 0,4). O ponto mais distante do desenho (canto das
  anilhas) fica a ~0,46 do lado com escala 1 e a ~0,37 com 0,8 — dentro da zona; um teste confere.
  Os ícones de 16/32 entram só como `<link rel="icon">` (não no manifest, que segue com 192, 512 e mascarável).
- **D6 — `BrandMark`:** `src/components/brand/brand-mark.tsx`, símbolo sem fundo (viewBox recortado `5 19 54 29`) + wordmark.
  Cores só por token: traço `var(--foreground)`, anilhas `var(--accent-strong)` (sem hex no componente). Tamanhos `sm`
  (cabeçalho) e `lg` (login). Acessibilidade: o nome é lido como "Marombu" (texto `sr-only`; símbolo e wordmark visual com
  `aria-hidden`). Não há uso como link hoje; quando houver, o link leva `aria-label="Marombu"` e a marca fica `aria-hidden`.
  Variante para fundo claro (traço `#12120e`) não foi criada: o app não tem superfície clara hoje (só tema escuro).
- **D7 — Onde aparece:** login (acima de "Entrar", tamanho `lg`) e cabeçalho do Início (acima do título, `sm`).
  No cabeçalho oliva, anilhas lima sobre `#6b690c` têm contraste 3,7:1 e o traço 5,3:1 (≥ 3:1 para gráficos, WCAG 1.4.11).
- **D8 — Chaves no aparelho:** `workout.technique.soundOff` (som da análise de postura) e `workout-draft:*` (rascunho das
  séries) continuam com o prefixo atual: trocar apagaria a preferência e o rascunho de quem já usa o app, e `workout`
  aqui é o termo do domínio (treino). Renomear só com migração (BRD-002).
- **D9 — `favicon.ico`:** gerado do mesmo desenho por `npm run icons:favicon` (`scripts/generate-favicon.ts`, PNG 16 e
  32 dentro do ICO), substituindo o ícone padrão do Next.js. Rodar de novo se o desenho mudar.
- **D10 — App já instalado:** o Android atualiza nome e ícone sozinho depois de algum tempo (o Chrome confere o manifest);
  no iOS é preciso remover e adicionar de novo à tela de início.

## Implementação

- `src/lib/constants/brand.ts` — geometria completa e compacta, viewBox do símbolo, tokens de cor
- `src/lib/brand/icon-variants.ts` — qual geometria, fundo e escala cada ícone usa; distância máxima do centro (zona segura)
- `src/components/brand/brand-symbol-shapes.tsx` — formas do símbolo (usadas pelo ícone e pelo `BrandMark`); função, não componente, porque o `ImageResponse` só aceita elementos nativos dentro do `<svg>`
- `src/components/brand/brand-mark.tsx` — símbolo + wordmark para a interface
- `src/components/layout/app-icon-drawing.tsx` — ícone para `ImageResponse` (`icon.tsx`, `apple-icon.tsx`, script do favicon)
- `src/lib/brand/ico-file.ts` + `scripts/generate-favicon.ts` — monta o `favicon.ico`
- `src/app/layout.tsx` — título e descrição vindos de `app.name`/`app.description`; `themeColor` novo

## Checklist de aceite

- [x] Nenhum texto visível chama o produto de "Workout"; termos técnicos do domínio intactos
- [x] Manifest com nome "Marombu", `theme_color` e `background_color` `#12120e`
- [x] Ícones 16, 32, 180, 192, 512 e mascarável com o desenho novo; 16/32 com a variante compacta
- [x] Mascarável dentro da zona segura (teste)
- [x] `BrandMark` no login e no Início, com tokens do tema e leitura "Marombu"
- [x] `npm test`, typecheck, lint e build verdes; login, Início e ícones conferidos no navegador

## Pendências

| ID | Descrição | Onde | Prioridade |
|---|---|---|---|
| BRD-001 | Comprar o domínio `marombu.com` (usuário) e, se usar, configurar no deploy e nas URLs de retorno do Supabase/Google | fora do código | média |
| BRD-002 | Chaves do aparelho com prefixo `workout` (`workout.technique.soundOff`, `workout-draft:*`): renomear só com migração que copie o valor antigo | `src/lib/constants/technique.ts`, `src/lib/constants/training.ts` | baixa |
| BRD-003 | Renomear (se o usuário quiser) repositório GitHub, `name` do `package.json`, projetos Vercel/Supabase e ambiente de nuvem `workout` | fora do código / `package.json` | baixa |
| BRD-004 | Nome do app na tela de consentimento do Google (projeto OAuth) e nos e-mails do Supabase Auth (usuário, nos painéis) | painéis Google Cloud / Supabase | média |

## Fim da spec
