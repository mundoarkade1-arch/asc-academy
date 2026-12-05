# ASC Academy

App para estudar violão.

## Publicar
1. Em Settings > Secrets and variables > Actions, crie: KEYSTORE_BASE64, KEYSTORE_PASSWORD e KEY_PASSWORD (o alias da chave é descoberto sozinho).
2. Envie o código para a branch `main`. O APK aparece em Releases.

Cada mudança em `web/` ou `android/` gera uma versão nova, que o app instalado obriga a instalar.
Guarde a chave: sem ela o app instalado não aceita atualizações.

## Versão web (depois)
Ative Pages (Source: GitHub Actions) e rode o workflow "Publicar versao web".

## Permissões e privacidade
- Microfone: usado só no afinador, para medir a nota da corda no próprio aparelho. Nada é gravado nem enviado. O app pede a permissão na primeira abertura; se você negar, o botão do afinador pede de novo (ou libere em Ajustes do Android > Apps > ASC Academy > Permissões).
- Notificações: o app não envia notificações, então não pede essa permissão.
- Internet: só para checar se existe versão nova no GitHub (o GitHub vê o IP do aparelho). Fontes e demais arquivos ficam dentro do app.
- Seu progresso e suas músicas ficam só no aparelho.
