# Auditoria das batidas (v2, com pesquisa)

Legenda: ↓ baixo (acorde todo), ↑ cima, ● baixo na corda grave, × abafada (raspa e fecha a palma, o "tic"), ↑× corte curto do reggae.

## Fontes usadas
- Cifra Club (via Terra), "Como fazer batida sertaneja": a batida caipira / moda de viola é o vanero ou vanerão: `↓ × ↑ × ↑`, abafamento com a mão direita.
- Manual prático de violão gaúcho (Marcello Caminha): vanera é sempre 2/4, vem da habanera, vanerão é a mesma coisa mais rápido; usa elementos de ruído (BAT, ABAF = raspar e abafar com a palma).
- Brasil de Fato: guarânia é "música em três tempos, só que lenta".
- Cursa e Superprof: reggae = toques curtos e abafados nos contratempos; balada/pop universal = ↓ ↓↑ ↑↓↑.
- Armando Leite Guitar School: xote/baião = grave, cima, abafa, cima (baião é o xote acelerado).

## Lista final (13 batidas, sem duplicatas)
| # | Batida | Compasso | Padrão | Base |
|---|---|---|---|---|
| 0 | Só para baixo | 4/4 | `D-D-D-D-` | básica |
| 1 | Pop universal / balada | 4/4 | `D-DU-UDU` | Cursa, Cifra Club |
| 2 | Pop com baixo nos 4 tempos | 4/4 | `D-DUD-DU` | Cursa |
| 3 | Valsa | 3/4 | `B-D-D-` | Superprof, manual gaúcho |
| 4 | Guarânia | 3 tempos, lenta | `B-D-DU` | Brasil de Fato (3 tempos), Cifra Club (↓ ↑) |
| 5 | Sertanejo raiz / vanerão | 2/4 em 16avos | `↓ · · · × ↑ × ↑` | Cifra Club, manual gaúcho |
| 6 | Baixo e rasgueado (palheta) | 4/4 | `B-DUb-DU` | Cursa |
| 7 | Balada em 6/8 | 6/8 | `D-DUDU` | convenção |
| 8 | Xote | 4/4 | `B-U-X-U-` | Armando Leite |
| 9 | Baião | 2/4 | `BUXU` (mesma célula, mais rápido) | Armando Leite |
| 10 | Samba | 4/4 | `B-DUBXDU` | convenção (não confirmado) |
| 11 | Bossa nova | 4/4 | `B-DD-DB-` | convenção (não confirmado) |
| 12 | Reggae | 4/4 | `-C-C-C-C` | Cursa, MusicRadar |

## O que mudou e por quê
- **Vanerão e sertanejo raiz eram duas entradas da mesma batida.** Viraram uma só (a música da biblioteca que usava "sertanejo raiz" agora toca o vanerão). O padrão agora é o da fonte: acorde no tempo 1 e, no tempo 2, quatro toques rápidos (abafa, cima, abafa, cima). Foi preciso criar a grade de 16avos no app.
- **A abafada agora soa como abafada.** Antes era só uma corda tocada curta. Agora tem o barulho da palma e ela corta o acorde que estava soando.
- **Guarânia** passou para 3 tempos, lenta. Valsa e guarânia têm o mesmo compasso; a guarânia é mais lenta e fecha com baixo-e-cima.
- **Reggae**: corte curto e abafado no contratempo, calando o que soava antes.
- **Removidos por serem repetidos ou sem fonte:** "Marcada" (igual ao pop com baixo), "Balada" `D-D-DUDU` (sem fonte, igual a variações do pop), Country e "Baixos e rasgueado" (parecidos com a batida de palheta), Polca e Marcha (sem fonte confiável para o padrão).
- **"Tocar junto":** a agenda do tempo agora usa o relógio do áudio (antes usava setTimeout) e as notas são guardadas em cache (antes cada toque sintetizava 6 notas de 3 segundos e travava o ritmo em batidas rápidas). Essa era uma causa provável de o tocar junto soar errado.

## Ainda não confirmado
Samba e bossa nova continuam como estavam (convenção); as fontes que achei não mostram o padrão em texto. A guarânia em 3 tempos segue o que o usuário pediu e a fonte confirma; algumas fontes acadêmicas escrevem em 6/8.


---

# Revisão 3: reggae e vanerão refeitos

## Reggae (Cifra Club, "Variações da batida de reggae": 10 variações, mesma ideia)
- Os toques **para baixo** são abafados e só nas **cordas graves** (bordões), desapertando o acorde sem desmontá-lo.
- A acentuação no **contratempo** é um toque **para cima** só nas **cordas finas** (primas).
- Metrônomo de treino sugerido pela fonte: 66 BPM.
- No app: **Reggae 1** `↓× ↑ ↓× ↑ ↓× ↑ ↓× ↑` (variação 1) e **Reggae 3** `↓× ↑↑ ↓× ↑↑ ...` (variação 3, a mais comum).

## Vanerão
- **Caipira** (Cifra Club, batida caipira = vanero/vanerão): acorde para baixo, depois abafa e cima alternados: `↓ × ↑ × ↑`, em 2/4 com grade de 16avos.
- **Simples** (fórum da Cifra Club): `↓ ↑ ↓ ↑` com `T A T A` (todas as cordas, abafado, todas, abafado): `↓ × ↓ ×`.
- Andamento: vaneira moderada ~92 a 118, vanerão ~118 a 148. No app: 120.

## Som
- A abafada (×) agora é um acorde curto sem soar + barulho de palma; o baixo abafado do reggae (↓×) usa só as 3 cordas graves.
- Toda abafada corta o que estava soando antes.

## Ainda não confirmado
- A variação "completa" do vanerão (↓ ↑ ↑ ↓ ↑ ↑ ↓) vem de um comentário de fórum com a notação truncada, por isso não entrou.
- Samba e bossa seguem por convenção.

## Correção de som (revisão 4)
- O toque para cima (↑) soava abafado por ter cauda curta demais: agora soa com corda e só para quando a próxima abafada fecha a palma.
- A abafada só baixava o volume por um instante e o acorde antigo voltava a soar 40 ms depois; agora ela corta de vez. Medido no áudio: som que sobra depois da abafada = 8% (vanerão, xote, samba) e 0% (reggae).
- Toque para cima do pop e do xote ficou mais audível.
