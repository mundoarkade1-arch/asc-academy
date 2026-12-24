# Como o professor digital funciona

## Ideia central
O aluno avança por **domínio**, não por dias nem por caixas marcadas. Cada habilidade (87 no total, níveis 0 a 6) tem aula, exercício, critérios e teste. Ver o conteúdo ou estudar por muito tempo **não** vale como aprender.

## Estados de uma habilidade
| Estado mostrado | Como chega lá |
|---|---|
| Bloqueada | faltam pré-requisitos (a tela diz quais) |
| Em aprendizagem | aula aberta, praticada ou testada, ainda sem 2 acertos |
| Em consolidação | 2 tentativas boas em momentos diferentes. Já libera as próximas |
| Dominado | depois da consolidação, um reteste bom após o intervalo de retenção |
| Precisa de revisão | errou depois de dominar. Volta para consolidação e a retenção recomeça |

Parâmetros por habilidade (campo `par` em `web/js/catalogo.js`): `n` tentativas boas (padrão 2), `gap` intervalo mínimo entre tentativas (4 min), `ret` retenção (12 h), `prat` prática mínima antes do teste (60 a 180 s), `min`/`nq` nota mínima e número de perguntas dos testes de perguntas (5 de 6).

Erro não zera tudo: antes de dominar, um erro tira só uma tentativa boa.

## Como cada habilidade é avaliada
- **Perguntas objetivas** (partes do violão, cordas, notas, ler diagrama, teoria, campo harmônico, tablatura): 6 perguntas sorteadas, o app corrige sozinho.
- **Trocas de acordes**: 1 minuto. O aluno toca "limpa" ou "com problema" a cada troca. O app mede de verdade as paradas e a regularidade pelo tempo dos toques. A limpeza é declarada pelo aluno.
- **Ritmo e palmas**: microfone. O app calibra o silêncio, faz contagem, ouve os toques e mede encaixe na batida, andamento (acelerou ou arrastou), regularidade, pausas e toques fora do lugar. A latência fixa do microfone é descontada. Se ouvir pouco ou muito barulho, diz "não deu para medir" e não registra nada.
- **Notas e afinação**: o app pede uma corda de cada vez e confere a altura (cents).
- **Corda por corda nos acordes**: confere se cada corda soa na altura esperada. Ajuda a achar corda abafada.
- **Posição dos dedos, postura, mão direita, qualidade do acorde**: autoavaliação guiada com perguntas específicas. O app diz na tela que depende da sinceridade e compensa exigindo prática mínima, 2 tentativas separadas e reteste.

## O que o microfone NÃO faz
Não vê dedos nem garante que o acorde inteiro está certo. Nada é gravado, guardado ou enviado: só os instantes dos toques ficam na memória até o fim do teste. O microfone desliga ao terminar, ao sair da tela e ao esconder o app.

## Diagnóstico e recomendação
`diagnosticos()` em `nucleo.js`: forma acordes mas não troca; troca mas perde o ritmo; acompanha o metrônomo mas não mantém a batida; toca devagar mas erra quando acelera; conhece os acordes mas não toca a música inteira; mais os critérios que falharam no último teste. Cada item traz: problema, por que acontece, habilidade a melhorar, exercício e como verificar. "Seu professor recomenda" mostra o mais importante.

## Estratégia adaptativa
Se o aluno erra a mesma habilidade de novo, o exercício muda: tirar o metrônomo e treinar só a mudança, reduzir o movimento, voltar para 50 BPM. Em ritmo, o andamento sobe 10 BPM a cada acerto e desce 10 a cada erro.

## Rotina diária
10, 15, 20, 30 ou 45 minutos: aquecimento, revisão, habilidade prioritária, conteúdo novo (só se as habilidades estiverem estáveis), música e teste. Cada etapa explica por que foi escolhida.

## Revisão
Nota de urgência = tempo desde a última prática, comparado com um intervalo que encurta quando há erros recentes, vezes a importância da habilidade para as seguintes. Quem decide se ainda está firme é o reteste, não o relógio.

## Músicas
Cada música mostra quais habilidades pede (acordes, trocas, batida, pestana), a dificuldade real (trocas, batida, andamento e pestana, não só a quantidade de acordes) e o que falta, com exercício preparatório. O aluno pode tocar qualquer música mesmo sem ter tudo. Acordes sem aula própria (sétimas maj7 e m7, pestanas Gm e F#m) pedem a habilidade da família deles.

## Dados e migração
- Progresso novo: chave `asc2` (versionada). Progresso antigo: chave `violao`, **nunca alterada**.
- Na primeira abertura, o que o aluno marcou antes vira "praticada, de versão antiga". Isso libera o teste, mas **nunca** conta como domínio.
- Dado corrompido vira cópia `asc2_bak`. Falha ao salvar mostra aviso na tela.
- Versões futuras: acrescentar a função em `SOBE` (`nucleo.js`).

## Arquivos
`dados.js` (acordes, dedos, batidas) · `quiz.js` (perguntas) · `catalogo.js` (habilidades e aulas) · `nucleo.js` (domínio, revisão, diagnóstico, migração) · `audio.js` (análise local) · `musicas.js` · `rotina.js` · `tela.js` (telas) · `teste.js` (avaliações).
