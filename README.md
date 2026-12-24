# ASC Academy

App para estudar violão, com professor digital: o aluno avança por **domínio de habilidades** (87 habilidades, do absoluto zero ao avançado), com aula, teste, diagnóstico de dificuldades, aula do dia adaptativa e revisão.

Leia `docs/PEDAGOGIA.md` (como funciona) e `docs/RELATORIO-FINAL.md` (o que foi feito, testado e o que falta validar em aparelho).

## Testes
`node tests/run.js` roda os testes automáticos (progressão, bloqueio, retenção, revisão, migração de dados, análise de áudio, consistência do curso). O GitHub roda isso antes de publicar: se falhar, nada é publicado.
`tests/ui.smoke.js` e `tests/ui.mic.js` testam a interface e o fluxo do microfone num navegador simulado (precisam de `npm i jsdom`; não rodam no GitHub).

## Publicar
1. Em Settings > Secrets and variables > Actions, crie: KEYSTORE_BASE64, KEYSTORE_PASSWORD e KEY_PASSWORD (o alias da chave é descoberto sozinho).
2. Envie o código para a branch `main`. O APK aparece em Releases.

Cada mudança em `web/` ou `android/` gera uma versão nova, que o app instalado obriga a instalar.
Guarde a chave: sem ela o app instalado não aceita atualizações.

## Versão web (computador e celular, no navegador)
É o mesmo código do app (pasta `web/`). Ela se publica sozinha a cada mudança em `web/`.

Ativar uma vez só: no GitHub, Settings > Pages > Source: **GitHub Actions**. Depois rode o workflow "Publicar versao web" (aba Actions) ou envie qualquer mudança em `web/`. O endereço aparece no fim da execução.

- No computador o menu fica na lateral e o conteúdo usa a tela larga; no celular continua igual.
- No Chrome ou Edge aparece o botão de instalar na barra de endereço (vira um app de janela). Funciona sem internet depois da primeira visita.
- Progresso e músicas ficam no navegador de cada aparelho (não passam do app para o site).
- Microfone do afinador: o navegador pede permissão na primeira vez. Precisa de endereço https (o do GitHub Pages já é).

## Permissões e privacidade
- Microfone: usado só no afinador, para medir a nota da corda no próprio aparelho. Nada é gravado nem enviado. O app pede a permissão na primeira abertura; se você negar, o botão do afinador pede de novo (ou libere em Ajustes do Android > Apps > ASC Academy > Permissões).
- Notificações: o app não envia notificações, então não pede essa permissão.
- Internet: só para checar se existe versão nova no GitHub (o GitHub vê o IP do aparelho). Fontes e demais arquivos ficam dentro do app.
- Seu progresso e suas músicas ficam só no aparelho.
