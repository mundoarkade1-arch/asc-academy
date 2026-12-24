# Relatório final: ASC Academy como professor digital

## O que foi implementado (fases 1 a 10)
1. **Auditoria**: app lido por inteiro (um único `index.html`, casca Android, service worker, CI). Diagnóstico entregue antes de mexer.
2. **Núcleo de domínio** (`nucleo.js`): estados, pré-requisitos, tentativas distintas, retenção, rebaixamento para revisão, parâmetros por habilidade.
3. **Trilha por competências** (89 habilidades, níveis 0 a 6, com pré-requisitos). XP agora mede dedicação; marcar caixa não certifica nada.
4. **Aulas do iniciante absoluto**: Nível 0 (partes, tipos de violão, postura, mão esquerda e direita, cordas, casas, nota limpa, ruídos, afinação, cuidados) e Nível 1 (nota, acorde, diagrama, dedos, oito acordes um por vez, corda por corda). Cada aula tem: objetivo, explicação, passos, erros comuns, exercício, critérios, recuperação, palavras novas, voz e ilustrações.
5. **Avaliação e exercícios adaptativos**: perguntas objetivas, autoavaliação guiada, trocas medidas pelos toques, ritmo e notas pelo microfone. A estratégia muda quando o aluno erra de novo.
6. **Ritmo e técnica**: pulsação, contagem, contratempo, mão contínua, 15 batidas (cada uma com aula e teste), acentuação, troca com batida; palhetada, arpejos, dedilhado, independência, pentatônica, teoria, campo harmônico, progressões, blues, rock, fingerstyle; pestanas, acordes móveis, power chords, inversões, sétimas, escalas, improvisação, expressão, repertório, tocar com outros.
7. **Músicas ligadas ao curso**: requisitos, dificuldade real, o que falta, exercícios preparatórios, passo a passo (devagar, metrônomo, completa), filtros.
8. **Revisão e personalização**: revisão por urgência + reteste; "Seu professor recomenda"; rotina de 10/15/20/30/45 min com motivo de cada etapa.
9. **Interface**: início com continuar, aula recomendada, dificuldade, progresso real e revisões; trilha; aula individual; prática livre (memorização de acordes, leitura de cifras e tablaturas).
10. **Testes e auditoria final** (abaixo).

Preservados: afinador, metrônomo, motor de som, biblioteca e cifras, músicas pessoais, tocar junto, solos, voz, atualização, PWA e funcionamento sem internet.

## Testes executados (todos passaram)
- **75 testes automáticos** (`node tests/run.js`), também no GitHub antes de publicar: catálogo sem ciclos nem pré-requisito impossível; todas as aulas completas; dedos conferem com os diagramas; motor de domínio (2 tentativas distintas, retenção, rebaixamento, estratégia adaptativa); revisão; diagnóstico; migração; armazenamento (corrompido, cheio, versão futura); curso inteiro percorrido do zero ao fim; análise de áudio com sinais sintéticos (acelerar, arrastar, pausa, toque fora do lugar, silêncio, ruído); rotina soma o tempo certo; músicas x habilidades; botões sem ação; privacidade; offline.
- **Interface simulada** (`tests/ui.smoke.js`): todas as telas; as 89 aulas e testes sem erro nem "undefined"; quiz, autoavaliação, troca de 1 minuto, ritmo solo, prática livre, aula cronometrada, músicas e configuração.
- **Microfone simulado** (`tests/ui.mic.js`): ritmo perfeito passa; silêncio total vira "não deu para medir" sem registrar; afinação passa; corda 30 cents desafinada é apontada; microfone desliga sempre.

## Problemas encontrados na auditoria e corrigidos
- O avaliador de ritmo se perdia quando o aluno tocava em outro andamento (agora diz "acelerou 15%").
- Toques fora da batida passavam com folga demais (limite apertado de 35% para 15%).
- O app Android entregava arquivos `.js` como `application/json` (os módulos novos não carregariam). Corrigido em `MainActivity.java`.
- A aula de pentatônica apontava para um exercício errado.
- Um dedilhado avançado usava o acorde G sem exigir a aula dele.
- Acordes extras estavam duplicados e acrescentados tarde; agora há fonte única (`dados.js`).
- Acordes das músicas sem aula própria (pestanas Gm e F#m, maj7, m7, C7) agora pedem a habilidade da família.
- Sair de um teste no meio deixava a tela travada em "gravando".

## Limitações (e o que ainda precisa de aparelho físico)
**Falta validar no celular de verdade** (não foi possível aqui):
- Latência e sensibilidade do microfone em Android intermediário, e se os limiares de ritmo (70% de encaixe, 15% de extras, 8% de andamento) ficam justos com violão real, sem fones e com ruído de casa. Se ficarem rígidos ou frouxos, ajustar em `audio.js`.
- A medida corda por corda com violão real (cordas graves em microfone de celular podem não ser ouvidas; o app então avisa e cai para autoavaliação).
- Desempenho e consumo de bateria durante os testes; leitura de voz do Android.
- O ajuste em `MainActivity.java` não foi compilado aqui; o GitHub Actions compila.

**Limitações do que o app pode afirmar:**
- Não confere posição dos dedos nem se o acorde inteiro está certo só pelo microfone, e diz isso na tela.
- Postura, mão direita e qualidade do acorde são autoavaliação. A proteção é exigir prática mínima, 2 tentativas em momentos diferentes (4 min) e reteste após 12 h.
- Não há vídeos nem fotos de mãos: as ilustrações são esquemas (partes do violão, cordas, casas, posição do dedo no traste, mão numerada) e as demonstrações são sonoras (acorde, corda por corda, abafado). Criar vídeos reais exigiria material que não existe no projeto.
- A biblioteca não tem arranjos de dedilhado, então não há "músicas com dedilhado": não inventei cifra nem arranjo. O dedilhado é ensinado nos exercícios.
- Os intervalos (4 min, 12 h, 3 dias com crescimento) e os limiares são decisões iniciais, configuráveis em `catalogo.js` e `audio.js`.
