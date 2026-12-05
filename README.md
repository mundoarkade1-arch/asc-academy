# ASC Academy

App para estudar violão.

## Publicar
1. Em Settings > Secrets and variables > Actions, crie: KEYSTORE_BASE64, KEYSTORE_PASSWORD, KEY_ALIAS, KEY_PASSWORD.
2. Envie o código para a branch `main`. O APK aparece em Releases.

Cada mudança em `web/` ou `android/` gera uma versão nova, que o app instalado obriga a instalar.
Guarde a chave: sem ela o app instalado não aceita atualizações.

## Versão web (depois)
Ative Pages (Source: GitHub Actions) e rode o workflow "Publicar versao web".
