# 018 — Abertura animada do app instalado

## Objetivo

Ao abrir o Marombu instalado no celular, o halter do logo se abre e o nome inteiro vira a pegada. Mesmo tipo de abertura já publicado no Fisgu e no Tagarelu; prévia aprovada pelo usuário em 2026-12-27.

## Como funciona (2,6 s)

| Tempo | O que acontece |
|---|---|
| 0 a 0,3 s | O logo parado, no tamanho e lugar em que o celular o desenha antes de o app abrir |
| 0,3 a 0,85 s | O halter diminui |
| 0,5 a 1,45 s | A anilha direita se afasta e a barra estica |
| 0,82 a 1,5 s | "arombu" aparece letra por letra depois do "m" do logo, tomando o lugar da barra |
| 1,55 a 2,15 s | O halter sobe e desce, como uma repetição |
| 2,3 a 2,6 s | Dissolve no app, que carregou por baixo |

## Regras

1. Só no app instalado e no celular ou tablet; nunca no navegador nem no computador.
2. Uma vez por abertura; recarregar ou trocar de tela não repete.
3. Não aparece para quem pediu menos movimento no aparelho.
4. Qualquer falha (ex.: armazenamento bloqueado) abre o app sem a animação.
5. O "m" não se repete: é o do logo.
6. O logo das outras telas e os ícones não mudam (spec 017).

## Escopo

- **Entra:** animação (`src/components/splash/`, `src/lib/splash/`, `src/lib/constants/splash.ts`, `src/app/globals.css`) e imagens de abertura do iPhone (`public/startup`, geradas por `npm run icons:startup`).
- **Não entra:** retirar a tela que o próprio Android mostra antes (não é possível num PWA); uso sem internet; região do servidor (SPLASH-002).

## Checklist de aceite

- [x] Testes das regras 1 a 5, das imagens do iPhone e do uso de tokens do tema
- [x] Primeiro quadro no mesmo tamanho e lugar do ícone do sistema
- [ ] Conferido num Android e num iPhone de verdade (SPLASH-001)

## Pendências

| ID | Descrição | Onde | Prioridade |
|---|---|---|---|
| SPLASH-001 | Conferir a emenda com a tela do sistema num Android e num iPhone reais (o tamanho veio da medida feita no Fisgu, num Galaxy A53) | `SYSTEM_SPLASH_ICON_SIZE_PX` | média |
| SPLASH-002 | O servidor roda nos EUA (`iad1`); conferir a região do banco no Supabase e, se for São Paulo, mudar as funções da Vercel para `gru1` | Vercel / `vercel.json` | média |

## Fim da spec
