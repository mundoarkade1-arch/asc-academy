# Revisão do ASC Academy

Feita com a skill produto-digital-engineering. Classificação de risco: baixo a moderado (sem conta, sem servidor, sem pagamento; usa microfone no aparelho e baixa atualização do GitHub).

## Corrigido
- Microfone: o app agora pede a permissão na primeira abertura (uma vez). Se negar, o botão do afinador pede de novo; se negou de vez, a mensagem explica onde liberar.
- Notificações: o app não usa nenhuma, então não há permissão para pedir.
- Fonte do Google removida: o app não faz mais requisição a terceiros ao abrir e funciona igual offline.
- Política de segurança de conteúdo (CSP) no index.html.
- Microfone é desligado quando o app vai para segundo plano.
- WebView: acesso a content://, geolocalização e conteúdo misto desligados; tráfego sem HTTPS proibido no manifesto.
- Atualizador: só aceita resultado de instalação da própria sessão e só baixa por HTTPS; leitura de Intent compatível com Android 13+.
- CI: secret do keystore passa por variável de ambiente (não é mais colado no script) e há uma checagem de sintaxe do JavaScript antes de compilar.
- Removidos `<title>` duplicado no body e meta tag solta.
- README corrigido (KEY_ALIAS não é necessário) e seção de permissões e privacidade.
- `.gitignore` para impedir envio de chaves de assinatura.

## Não verificado / pendente
- O código Java não foi compilado aqui (sem Android SDK); a compilação acontece no GitHub Actions.
- Nada foi testado em aparelho: confira o diálogo de microfone na primeira abertura e o desligamento do microfone ao sair do app.
- Actions do GitHub estão fixadas por tag (v4), não por hash de commit.
- targetSdk 34: ok para instalar fora da Play Store; para publicar na Play Store será preciso subir para 35.
- Fontes Sora e Inter: se quiser o visual original, coloque os arquivos .woff2 dentro de web/ e eu configuro.
