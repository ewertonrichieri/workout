# 016 — Modo simples (um botão para treinar)

**Status:** aprovada pelo usuário em 2026-11-28 (abordagem 1 "Um botão: Treinar agora"; funções avançadas **escondidas**, não apagadas; **um único "Finalizar treino"** no fim de todos os exercícios)

## Objetivo

O usuário não é da área de educação física. O app deve permitir, com poucos toques, que a IA monte o treino,
que ele troque o treino (ou um exercício) com facilidade e já comece a treinar, sem preencher séries, peso,
esforço ou check-in. Tudo o que existe hoje continua disponível no **Modo avançado** (Perfil), desligado por padrão.

## Escopo

**Entra**

- Preferência de modo (`simple` | `advanced`), padrão `simple`, trocada no Perfil
- Anamnese simples: 3 perguntas + "Tem alguma dor ou lesão?" (opcional), botão "Montar meu treino" que salva e já gera o plano
- Início simples: um botão principal ("Montar meu treino" ou "Treinar agora")
- Tela de treino simples: exercícios com foto, nome, prescrição em uma linha, observação da IA, demonstração e trocar exercício;
  "Séries em todos os exercícios" (escolha única para o treino inteiro); "Trocar treino"; um único "Finalizar treino" no fim
- Sessão finalizada sem séries registradas (só "treino feito") e Agenda mostrando "Treino concluído"

**Não entra**

- Remover funcionalidades (check-in, carga, esforço, progressão, análise de postura, editor, evolução): só ficam no Modo avançado
- Mudanças na geração pela IA, nos limites de custo (3 gerações em 24 h) ou no catálogo/vídeos
- Guardar o modo na conta (fica no aparelho, em cookie; ver D1)

## Decisões

- **D1 — Onde fica o modo:** cookie `app_mode` (1 ano, `httpOnly`, `sameSite=lax`), lido no servidor para já renderizar a tela certa,
  sem migration. Valor desconhecido ou ausente = `simple`. Vale por aparelho.
- **D2 — Anamnese simples:** objetivo (os 4 de hoje), onde treina (os 4 perfis prontos da spec 013; se a lista salva não bate com nenhum,
  aparece também "Minha lista atual", já marcada), dias por semana (1–7) e tempo por treino (30, 45, 60, 90 min; um valor salvo diferente
  aparece também como opção). Nível e divisão não são perguntados: usa-se o da última anamnese ou, sem ela, `beginner` e `ai_decides`.
- **D3 — "Montar meu treino":** salva a anamnese (`POST /api/assessments`) e em seguida gera o plano (`POST /api/plans`, substituindo o
  ativo, que é arquivado como hoje) e abre `/workout`. Se a geração falhar, a anamnese fica salva e a mensagem de erro aparece com o botão
  para tentar de novo. Com plano ativo, o botão pede confirmação antes de substituir (mesma confirmação de hoje).
- **D4 — Séries em todos os exercícios:** escolha 2, 3, 4 ou 5; grava no plano (`PUT /api/workouts/:id/exercises`, sem nova API)
  trocando só as séries de todos os exercícios do treino mostrado. Marcada quando todos têm o mesmo número; nenhuma marcada se diferem.
  Repetições e descanso continuam os da IA.
- **D5 — Finalizar treino (um toque):** grava a sessão **sem séries** (não inventamos repetições nem carga) e com as trocas do dia.
  O banco passa a aceitar sessão sem séries (migration `20261204000000_session_without_sets.sql`); o servidor continua validando trocas.
  No Modo avançado o botão continua exigindo ao menos uma série marcada (regra só no aparelho, como hoje).
  Início da sessão = primeira troca do dia, senão o momento do toque (a duração não é mostrada em lugar nenhum).
- **D6 — Trocar treino:** botão "Trocar treino" = gerar de novo com a IA (mesma confirmação e mesmo limite de 3 em 24 h, com a mensagem 429 de hoje).
  Trocar exercício = a troca na hora da 3B.4 (vale só para hoje), sempre disponível no modo simples.
- **D7 — Escondido no modo simples:** check-in, linhas de série, carga, esforço, "Salvar carga para progredir", avisos de carga,
  "Analisar minha execução", "Ver evolução", "Editar treino", barra de validade do plano e aviso de revisão.
  Continuam: aviso de saúde, aviso de renovação, abas A/B/C, foto, nome em pt-BR, vídeo/GIF da demonstração e o detalhe do exercício.

## Regras de acessibilidade

- Escolhas em `fieldset`/`legend` com `radio` nativo; alvos ≥ 44px; foco visível; mensagens com `role="status"`/`role="alert"`
- Interruptor do modo é um botão de formulário com texto explícito ("Ligar Modo avançado" / "Desligar Modo avançado")

## Arquivos

- `src/lib/app-mode/` — `app-mode.ts` (valores, cookie, `parseAppMode`), `server-app-mode.ts` (`getAppMode`)
- `src/app/(app)/profile/actions.ts` — `setAppModeAction`
- `src/lib/assessment/simple-assessment.ts` — `buildSimpleAssessmentPayload`, `matchEquipmentPreset`
- `src/components/assessment/simple-assessment-form.tsx`
- `src/lib/training/sets-for-all.ts` — `applySetsToAll`, `sharedSetCount`
- `src/components/simple-workout/` — tela de treino simples
- `src/lib/training/session-service.ts`, `supabase/migrations/20261204000000_session_without_sets.sql` — sessão sem séries
- `src/components/history/session-history-list.tsx` — "Treino concluído"

## Checklist de aceite

- [x] Modo simples por padrão e Modo avançado no Perfil, com testes
- [x] Anamnese simples que salva e gera o plano, com testes
- [x] Início com um botão, com testes
- [x] Treino simples: cards, séries para todos, trocar treino/exercício e um único "Finalizar", com testes
- [x] Sessão sem séries aceita no servidor e no banco (migration testada em Postgres local), Agenda "Treino concluído", com testes
- [x] Migration aplicada no Supabase e testada lá num bloco desfeito (sessão vazia aceita, série fora do treino recusada, nenhum dado deixado)
- [x] Suite, lint e build passando

## Pendências

Nenhuma. (SIM-001 — aplicar a migration no Supabase — fechada em 2026-11-28.)

## Atualizações

### 2026-11-28 — vídeo no quadrado do exercício

- **Pedido:** não precisar tocar em "Ver demonstração"; o quadrado pequeno do card já mostra o primeiro quadro do vídeo e, ao tocar, abre um modal que reproduz o vídeo
- **Mudança:** no card do modo simples, a capa vira um botão ("Ver demonstração de {exercício}") com ícone de play: vídeo → primeiro quadro (`preload="metadata"`, sem tocar), GIF → o próprio GIF, sem mídia → ícone e não é botão. O toque abre um `<dialog>` nativo com o player (vídeo começa sozinho, sem som) e "Fechar" (Esc/voltar também fecham); o player só é montado com o modal aberto. "Ver demonstração" sai do card simples. Modo avançado sem mudança
- **Arquivos:** `src/components/exercises/exercise-media-preview.tsx`, `src/components/exercises/exercise-media-player.tsx` (`autoPlay` opcional), `src/components/simple-workout/simple-exercise-card.tsx`
- **Pendências:** nenhuma

## Fim da spec
