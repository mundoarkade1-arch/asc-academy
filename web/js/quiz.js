/* Perguntas objetivas. Cada pergunta: {q, o:[opções], a:índice da certa, ch?:acorde a desenhar, tab?:true}. Nada é aleatório demais: as certas vêm de dados fixos ou de conta. */
(function (g) {
  const ASC = g.ASC = g.ASC || {};
  const { CH, CIFRA, MIDI } = ASC.dados || require('./dados.js').dados;
  const rnd = (r, a) => a[Math.floor(r() * a.length)];
  const emb = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* monta pergunta: a certa + erradas únicas, embaralhadas */
  const Q = (r, q, certa, erradas, extra) => {
    const e = [...new Set(erradas)].filter(x => x !== certa).slice(0, 3);
    const o = emb(r, [certa, ...e]);
    return Object.assign({ q, o, a: o.indexOf(certa) }, extra);
  };
  const S = (q, certa, erradas) => r => Q(r, q, certa, erradas);

  const BANCOS = {
    partes: [
      S('Onde ficam as tarraxas (cravelhas), que servem para afinar?', 'Na cabeça, no fim do braço', ['No corpo, perto da boca', 'Perto do cavalete', 'Dentro do violão']),
      S('Como se chama a parte comprida onde você aperta as cordas?', 'Braço', ['Cavalete', 'Tampo', 'Boca']),
      S('O buraco redondo no meio do corpo se chama:', 'Boca', ['Traste', 'Tarraxa', 'Cavalete']),
      S('Onde as cordas ficam presas na parte de baixo do corpo?', 'No cavalete', ['Na cabeça', 'Na escala', 'Na boca']),
      S('As tirinhas de metal que cruzam o braço são os:', 'Trastes', ['Cavaletes', 'Tampos', 'Bocas']),
      S('A parte do braço que tem os trastes, onde apoiamos os dedos, é a:', 'Escala (ou espelho)', ['Boca', 'Cabeça', 'Cavalete']),
      S('O "ossinho" com ranhuras entre o braço e a cabeça, que guia as cordas, é a:', 'Pestana de cima', ['Boca', 'Tarraxa', 'Escala']),
      S('A parte de cima e plana do corpo, que vibra e dá volume ao som, é o:', 'Tampo', ['Braço', 'Traste', 'Cavalete']),
      S('O corpo do violão é oco para:', 'Fazer o som ficar mais forte', ['Guardar a palheta', 'Afinar sozinho', 'Segurar as cordas'])
    ],
    tipos: [
      S('Qual violão usa cordas de náilon?', 'Violão clássico', ['Violão de aço', 'Os dois, sempre', 'Nenhum']),
      S('Cordas de aço, para os dedos, costumam ser:', 'Mais duras e fortes', ['Mais macias que náilon', 'Iguais ao náilon', 'Sem diferença nenhuma']),
      S('O braço do violão clássico costuma ser:', 'Mais largo', ['Mais fino', 'Igual ao de aço sempre', 'Sem trastes']),
      S('Para começar sem machucar tanto os dedos, muita gente escolhe:', 'Cordas de náilon', ['Cordas de aço bem grossas', 'Nenhuma corda', 'Cordas soltas']),
      S('Cordas de aço costumam soar:', 'Mais brilhantes e fortes', ['Mais abafadas', 'Sem som', 'Iguais ao náilon']),
      S('Os acordes (as posições dos dedos) nos dois tipos de violão são:', 'Os mesmos', ['Totalmente diferentes', 'Só existem no clássico', 'Só existem no de aço']),
      S('Quantas cordas o violão comum tem?', '6', ['4', '12', '8'])
    ],
    cordas: [
      S('Qual é a corda número 1?', 'A mais fina (mais aguda)', ['A mais grossa (mais grave)', 'A do meio', 'A que fica mais perto do chão sempre']),
      S('Qual é a corda número 6?', 'A mais grossa (mais grave)', ['A mais fina', 'A do meio', 'Não existe']),
      S('A 1ª corda solta é:', 'Mi (agudo)', ['Lá', 'Sol', 'Ré']),
      S('A 6ª corda solta é:', 'Mi (grave)', ['Si', 'Ré', 'Sol']),
      S('Da 6ª para a 1ª corda, as cordas soltas são:', 'Mi, Lá, Ré, Sol, Si, Mi', ['Mi, Si, Sol, Ré, Lá, Mi', 'Lá, Ré, Sol, Si, Mi, Lá', 'Dó, Ré, Mi, Fá, Sol, Lá']),
      S('Corda grave faz um som:', 'Mais baixo e "grosso"', ['Mais alto e "fino"', 'Sem diferença', 'Sempre mais forte']),
      S('A 3ª corda solta é:', 'Sol', ['Ré', 'Si', 'Lá']),
      S('A 2ª corda solta é:', 'Si', ['Sol', 'Lá', 'Mi']),
      S('A 5ª corda solta é:', 'Lá', ['Ré', 'Mi', 'Si']),
      S('A 4ª corda solta é:', 'Ré', ['Sol', 'Lá', 'Mi']),
      S('Com o violão no colo, a 6ª corda (a grossa) fica:', 'Mais perto do seu rosto', ['Mais perto do chão', 'No meio', 'Fora do braço'])
    ],
    casas: [
      S('O que é um traste?', 'A tirinha de metal que divide o braço em casas', ['O buraco do violão', 'Uma corda', 'A palheta']),
      S('A casa 1 é:', 'O espaço entre a pestana de cima e o 1º traste', ['O espaço depois do 5º traste', 'O próprio traste de metal', 'A boca']),
      S('A numeração das casas começa:', 'Perto da cabeça', ['Perto da boca', 'No meio do braço', 'No cavalete']),
      S('Para tocar na casa 2, o dedo vai:', 'Dentro da casa 2, colado no traste do lado da boca', ['Em cima do traste de metal', 'No meio do espaço, longe do traste', 'Na casa 1']),
      S('Se o dedo aperta longe do traste, o som tende a:', 'Chiar ou ficar sem força', ['Ficar mais limpo', 'Ficar mais agudo', 'Ficar mais alto']),
      S('Se o dedo aperta em cima do traste de metal, o som tende a:', 'Ficar abafado', ['Ficar sempre perfeito', 'Trocar de corda', 'Subir um tom']),
      S('Indo da cabeça em direção à boca, a nota de uma corda fica:', 'Mais aguda a cada casa', ['Mais grave a cada casa', 'Igual', 'Sem som'])
    ],
    cuidados: [
      S('Onde guardar o violão?', 'Na capa, longe de sol forte e de calor', ['Em carro fechado ao sol', 'Perto do fogão', 'Em lugar molhado']),
      S('Calor e umidade em excesso podem:', 'Empenar a madeira e soltar peças', ['Deixar o violão mais afinado', 'Não fazer nada', 'Melhorar o som']),
      S('Depois de tocar, é bom:', 'Passar um pano seco nas cordas', ['Molhar as cordas', 'Passar álcool no tampo', 'Soltar todas as cordas']),
      S('Cordas velhas, sem brilho e difíceis de afinar:', 'Estão no ponto de trocar', ['Nunca precisam de troca', 'Ficam melhores se apertar a tarraxa', 'Duram para sempre']),
      S('Ao afinar, gire a tarraxa:', 'Devagar, ouvindo a nota', ['Com muita força', 'Até a corda estalar', 'Sem olhar nada']),
      S('Para deixar o violão guardado com segurança:', 'Na capa, em lugar firme', ['Encostado em pé em qualquer lugar', 'Deitado no chão da sala', 'Pendurado pela corda'])
    ],
    nota: [
      S('Em cifras, a letra C é a nota:', 'Dó', ['Lá', 'Sol', 'Mi']), S('Em cifras, a letra A é a nota:', 'Lá', ['Dó', 'Si', 'Ré']),
      S('Em cifras, a letra G é a nota:', 'Sol', ['Dó', 'Fá', 'Si']), S('Em cifras, a letra E é a nota:', 'Mi', ['Fá', 'Ré', 'Lá']),
      S('Em cifras, a letra D é a nota:', 'Ré', ['Dó', 'Mi', 'Sol']), S('Em cifras, a letra B é a nota:', 'Si', ['Lá', 'Dó', 'Sol']),
      S('Em cifras, a letra F é a nota:', 'Fá', ['Mi', 'Sol', 'Lá']),
      S('O sustenido (#) faz a nota:', 'Subir meio tom', ['Descer meio tom', 'Ficar igual', 'Ficar mais baixa em um tom']),
      S('O bemol (b) faz a nota:', 'Descer meio tom', ['Subir meio tom', 'Ficar igual', 'Subir um tom'])
    ],
    acorde: [
      S('Um acorde é:', 'Várias notas tocadas juntas', ['Uma nota só', 'Um tipo de corda', 'Uma batida']),
      S('Na cifra, Am quer dizer:', 'Lá menor', ['Lá maior', 'Lá com sétima', 'Mi menor']), S('Na cifra, Em quer dizer:', 'Mi menor', ['Mi maior', 'Mi com sétima', 'Lá menor']),
      S('Na cifra, G (sozinho) quer dizer:', 'Sol maior', ['Sol menor', 'Sol com sétima', 'Si maior']),
      S('Na cifra, A7 quer dizer:', 'Lá com sétima', ['Lá menor', 'Lá maior, sem nada', 'Lá com 7 cordas']),
      S('O "m" depois da letra (Dm) indica:', 'Acorde menor', ['Acorde maior', 'Acorde mudo', 'Mais forte']),
      S('Uma cifra é:', 'A escrita dos acordes da música', ['Uma corda especial', 'Um tipo de palheta', 'Um volume'])
    ],
    dedos: [
      S('O dedo 1 da mão esquerda é o:', 'Indicador', ['Médio', 'Anelar', 'Mindinho']), S('O dedo 2 é o:', 'Médio', ['Indicador', 'Anelar', 'Mindinho']),
      S('O dedo 3 é o:', 'Anelar', ['Médio', 'Indicador', 'Mindinho']), S('O dedo 4 é o:', 'Mindinho', ['Anelar', 'Médio', 'Indicador']),
      S('O polegar da mão esquerda, no violão:', 'Fica atrás do braço e não tem número', ['É o dedo 1', 'Aperta as cordas de frente', 'É o dedo 5']),
      S('Os números dentro das bolinhas do diagrama dizem:', 'Qual dedo usar', ['Qual corda tocar mais forte', 'Quantas vezes tocar', 'O andamento'])
    ],
    conceitos: [
      S('Pulsação é:', 'A batida constante, como passos numa caminhada', ['A letra da música', 'O volume', 'O tipo de corda']),
      S('BPM quer dizer:', 'Batidas por minuto', ['Baixo por mão', 'Bom para músicos', 'Brilho por minuto']),
      S('Andamento é:', 'A velocidade da música', ['O tipo de corda', 'O nome do acorde', 'O volume']),
      S('Em 120 BPM a música está:', 'Mais rápida que em 60 BPM', ['Mais lenta que em 60 BPM', 'Igual a 60 BPM', 'Parada']),
      S('Um compasso 4/4 tem quantos tempos?', '4', ['3', '2', '6']), S('Um compasso 3/4 (valsa) tem quantos tempos?', '3', ['4', '2', '6']),
      S('Compasso é:', 'Um grupo de tempos que se repete (1 2 3 4)', ['Um tipo de violão', 'Um acorde', 'Uma corda']),
      S('Subdivisão é:', 'Dividir cada tempo em partes menores, como o "e"', ['Trocar de acorde', 'Afinar', 'Aumentar o volume']),
      S('O contratempo é:', 'O "e" entre os números (1 e 2 e)', ['O número 1', 'O fim da música', 'O nome da batida']),
      S('Tempo e subdivisão:', 'Tempo é o número (1, 2...). Subdivisão é o "e" entre eles', ['São a mesma coisa', 'Tempo é o "e"', 'Subdivisão é o 4']),
      S('A mão direita, na batida, deve:', 'Continuar descendo e subindo, mesmo quando não toca', ['Parar quando há pausa', 'Só mexer quando toca', 'Ficar parada']),
      S('Qual é a diferença entre movimento e toque?', 'Movimento é a mão indo e vindo; toque é quando ela encosta nas cordas', ['São a mesma coisa', 'Toque é a mão no ar', 'Movimento é só para baixo'])
    ],
    prep: [
      S('Para trocar de acorde sem parar, o melhor é:', 'Olhar para onde os dedos vão antes de soltar', ['Soltar tudo e procurar depois', 'Olhar só para a mão direita', 'Trocar bem forte']),
      S('Um dedo de ancoragem é:', 'Um dedo que fica no mesmo lugar nos dois acordes', ['Um dedo que toca mais forte', 'O polegar', 'Um dedo que nunca é usado']),
      S('Ao trocar, os dedos devem:', 'Sair juntos, sem levantar muito alto', ['Subir bem alto, um de cada vez', 'Ficar longe das cordas', 'Tremer']),
      S('Se a troca está lenta, o melhor primeiro passo é:', 'Treinar só a mudança, sem metrônomo, bem devagar', ['Aumentar a velocidade', 'Trocar de violão', 'Parar de treinar']),
      S('Mão esquerda tensa e apertando demais:', 'Cansa e atrapalha a troca', ['Ajuda a trocar mais rápido', 'Deixa o som mais limpo sempre', 'Não muda nada'])
    ],
  };
  BANCOS.escalaFixas = [
    S('A fórmula da escala maior (T = tom, S = semitom) é:', 'T T S T T T S', ['T S T T S T T', 'S T T S T T T', 'T T T S T T S']),
    S('A fórmula da escala menor natural é:', 'T S T T S T T', ['T T S T T T S', 'S T S T T S T', 'T T S S T T T']),
    S('As notas da escala de Dó maior são:', 'C D E F G A B', ['C D E F# G A B', 'C D Eb F G A Bb', 'C E G B D F A']),
    S('As notas da escala de Lá menor natural são:', 'A B C D E F G', ['A B C# D E F# G#', 'A C D E G', 'A B C D E F# G']),
    S('As notas da escala de Sol maior são:', 'G A B C D E F#', ['G A B C D E F', 'G A Bb C D Eb F', 'G B D F A C E']),
    S('A pentatônica menor de Lá tem as notas:', 'A C D E G', ['A B C# E F#', 'A B C D E F G', 'A C E G B'])
  ];
  const triade = (raiz, menor) => [CIFRA[raiz], CIFRA[(raiz + (menor ? 3 : 4)) % 12], CIFRA[(raiz + 7) % 12]].join(' ');
  const ACS = { C: [0, 0], D: [2, 0], E: [4, 0], G: [7, 0], A: [9, 0], F: [5, 0], Am: [9, 1], Em: [4, 1], Dm: [2, 1], Bm: [11, 1] };
  const ESC = [0, 2, 4, 5, 7, 9, 11], ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'], QUAL = ['', 'm', 'm', '', '', 'm', '°'];
  const campo = raiz => ESC.map((s, i) => CIFRA[(raiz + s) % 12] + QUAL[i]);
  const TONS = { C: 0, G: 7, D: 2, A: 9, E: 4 };
  const GER = {
    cifra: r => { const l = rnd(r, Object.keys(CH).slice(0, 8)), acs = Object.keys(CH).slice(0, 8); const linha = emb(r, acs).slice(0, 4).join('  '); const certa = linha.split(/\s+/).sort().join(', '); const d = []; for (let i = 0; i < 6; i++) d.push(emb(r, acs).slice(0, 4).sort().join(', ')); return Q(r, 'Quais acordes aparecem nesta linha de cifra?\n' + linha, certa, d); },
    tab: r => { const n = Math.floor(r() * 6), f = 1 + Math.floor(r() * 7), nome = CIFRA[(MIDI[n] + f) % 12], c = 6 - n; return Q(r, 'Na tablatura, o número ' + f + ' na linha da ' + c + 'ª corda manda tocar a ' + c + 'ª corda na casa ' + f + '. Qual nota sai?', nome, CIFRA.filter(x => x !== nome && !x.includes('#')).slice(0, 5).concat([CIFRA[(MIDI[n] + f + 1) % 12]])); },
    tabLinhas: r => Q(r, 'Numa tablatura, a linha de cima é a corda:', '1ª (a mais fina)', ['6ª (a mais grossa)', '3ª', '4ª']),
    tabNum: r => Q(r, 'Na tablatura, o número em cima da linha mostra:', 'A casa a apertar (0 é corda solta)', ['O dedo a usar', 'O tempo da nota', 'A corda a afinar']),
    diag: r => { const n = rnd(r, Object.keys(CH).slice(0, 14)), f = CH[n], soam = [...f].filter(c => c !== 'x').length; return Q(r, 'No diagrama deste acorde, quantas cordas devem soar?', String(soam), [String(soam + 1), String(soam - 1), '6', '3', '4'].filter(x => x !== String(soam)), { ch: n }); },
    diagX: r => { const n = rnd(r, ['Am', 'C', 'A', 'D', 'Dm', 'B7']), f = CH[n], x = [...f].map((c, i) => c === 'x' ? 6 - i : 0).filter(Boolean).sort().map(k => k + 'ª'); return Q(r, 'Neste diagrama, qual corda tem X (não deve tocar)?', x.length > 1 ? x.join(' e ') : x[0], ['1ª', '6ª', '3ª', '5ª', '5ª e 6ª', '4ª'], { ch: n }); },
    diagCasa: r => { const n = rnd(r, ['Am', 'C', 'G', 'D', 'Em', 'E']), f = CH[n], i = rnd(r, [...f].map((c, k) => (c !== 'x' && c !== '0') ? k : -1).filter(k => k >= 0)); return Q(r, 'Neste diagrama, em que casa fica o dedo na ' + (6 - i) + 'ª corda?', 'Casa ' + f[i], ['Casa 1', 'Casa 2', 'Casa 3', 'Casa 4'], { ch: n }); },
    xo: r => rnd(r, [Q(r, 'O "O" em cima de uma corda no diagrama quer dizer:', 'Corda solta: toca sem apertar', ['Não tocar a corda', 'Apertar com o dedo 1', 'Tocar mais forte']), Q(r, 'O "X" em cima de uma corda no diagrama quer dizer:', 'Não tocar essa corda', ['Corda solta', 'Apertar na casa 1', 'Tocar mais forte'])]),
    memoria: r => { const ns = Object.keys(CH).slice(0, 8), n = rnd(r, ns); return Q(r, 'Qual é o nome deste acorde?', n, ns, { ch: n, semNome: true }); },
    forma: r => { const k = rnd(r, Object.keys(ACS)), [raiz, m] = ACS[k]; return Q(r, 'Quais notas formam o acorde de ' + k + '?', triade(raiz, m), Object.entries(ACS).filter(([n]) => n !== k).map(([, v]) => triade(v[0], v[1]))); },
    formaRegra: r => Q(r, 'O acorde maior tem a fundamental, a terça maior e a quinta. No acorde menor, o que muda?', 'A terça fica menor (meio tom mais baixa)', ['A quinta some', 'A fundamental muda', 'Nada muda']),
    campo: r => { const t = rnd(r, Object.keys(TONS)), c = campo(TONS[t]), i = Math.floor(r() * 7); return Q(r, 'No campo harmônico de ' + t + ' maior, o acorde do grau ' + ROM[i] + ' é:', c[i], c.filter((_, k) => k !== i).concat([CIFRA[(TONS[t] + 1) % 12]])); },
    campoIV: r => { const t = rnd(r, Object.keys(TONS)), c = campo(TONS[t]); return Q(r, 'Os três acordes principais (I, IV e V) do tom de ' + t + ' são:', [c[0], c[3], c[4]].join(', '), [[c[1], c[2], c[5]].join(', '), [c[0], c[1], c[4]].join(', '), [c[3], c[5], c[6]].join(', ')]); },
    prog: r => { const t = rnd(r, Object.keys(TONS)), c = campo(TONS[t]), P = rnd(r, [[0, 4, 5, 3, 'I-V-vi-IV'], [0, 3, 4, 'I-IV-V'], [5, 3, 0, 4, 'vi-IV-I-V']]), nome = P[P.length - 1], seq = P.slice(0, -1).map(i => c[i]).join(' '); const d = [P.slice(0, -1).map(i => c[(i + 1) % 6]).join(' '), P.slice(0, -1).map(i => c[(i + 2) % 6]).join(' '), P.slice(0, -1).reverse().map(i => c[i]).join(' ')]; return Q(r, 'Em ' + t + ' maior, a progressão ' + nome + ' é:', seq, d); },
    movelE: r => { const f = rnd(r, [1, 3, 5, 7, 8]), n = CIFRA[(4 + f) % 12]; return Q(r, 'Pestana na casa ' + f + ' com a forma do acorde de E (raiz na 6ª corda) dá o acorde:', n, [CIFRA[(4 + f + 1) % 12], CIFRA[(4 + f + 2) % 12], CIFRA[(4 + f + 11) % 12], CIFRA[(4 + f + 7) % 12]]); },
    movelA: r => { const f = rnd(r, [2, 3, 5, 7]), n = CIFRA[(9 + f) % 12]; return Q(r, 'Pestana na casa ' + f + ' com a forma do acorde de A (raiz na 5ª corda) dá o acorde:', n, [CIFRA[(9 + f + 1) % 12], CIFRA[(9 + f + 2) % 12], CIFRA[(9 + f + 11) % 12], CIFRA[(9 + f + 7) % 12]]); },
    movelEm: r => { const f = rnd(r, [2, 3, 5, 7]), n = CIFRA[(4 + f) % 12] + 'm'; return Q(r, 'Pestana na casa ' + f + ' com a forma do acorde de Em (raiz na 6ª corda) dá o acorde:', n, [CIFRA[(4 + f) % 12], CIFRA[(4 + f + 1) % 12] + 'm', CIFRA[(4 + f + 2) % 12] + 'm', CIFRA[(4 + f + 7) % 12] + 'm']); },
    power: r => { const f = rnd(r, [3, 5, 7, 8, 10]), n = CIFRA[(4 + f) % 12] + '5'; return Q(r, 'Um power chord com a raiz na 6ª corda, casa ' + f + ', é o:', n, [CIFRA[(4 + f + 1) % 12] + '5', CIFRA[(4 + f + 2) % 12] + '5', CIFRA[(4 + f + 11) % 12] + '5']); },
    powerReg: r => rnd(r, [Q(r, 'Um power chord tem as notas:', 'Fundamental e quinta', ['Fundamental, terça e quinta', 'Só a terça', 'Quatro notas diferentes']), Q(r, 'O power chord é maior ou menor?', 'Nenhum dos dois: não tem terça', ['Sempre maior', 'Sempre menor', 'Maior com sétima'])]),
    inv: r => rnd(r, [Q(r, 'C/E (lê-se "C com baixo em E") quer dizer:', 'Acorde de C com a nota Mi no grave', ['Acorde de E', 'C e E tocados em cordas soltas', 'C mais forte']), Q(r, 'Uma inversão é quando:', 'A nota mais grave do acorde não é a fundamental', ['Tocamos de trás para frente', 'Trocamos o violão', 'Tocamos duas vezes mais rápido']), Q(r, 'No G/B, a nota do baixo é:', 'Si (B)', ['Sol (G)', 'Ré (D)', 'Fá (F)']), Q(r, 'No D/F#, a nota do baixo é:', 'Fá# (F#)', ['Ré (D)', 'Lá (A)', 'Mi (E)'])]),
    s7: r => { const L = { Cmaj7: 'C E G B', Am7: 'A C E G', G7: 'G B D F', Em7: 'E G B D', Dm7: 'D F A C', Fmaj7: 'F A C E' }, k = rnd(r, Object.keys(L)); return Q(r, 'As notas do acorde ' + k + ' são:', L[k], Object.entries(L).filter(([n]) => n !== k).map(([, v]) => v)); },
    escala: r => rnd(r, BANCOS.escalaFixas)(r)
  };
  /* quais bancos cada habilidade usa: nomes fixos ou geradores */
  const FONTES = {
    partes: ['partes'], tipos: ['tipos'], cordas: ['cordas'], casas: ['casas'], cuidados: ['cuidados'], nota: ['nota'], acorde: ['acorde'], dedos: ['dedos'], conceitos: ['conceitos'], prep: ['prep'],
    diagrama: ['@diag', '@diagX', '@diagCasa', '@xo'], memoria: ['@memoria'], cifra: ['@cifra'], tab: ['@tab', '@tabLinhas', '@tabNum'],
    forma: ['@forma', '@formaRegra'], campo: ['@campo', '@campoIV'], prog: ['@prog', '@campoIV'], movel: ['@movelE', '@movelA', '@movelEm'], power: ['@power', '@powerReg'], inv: ['@inv'], s7: ['@s7'], escala: ['@escala']
  };
  /* sorteia n perguntas sem repetir texto; evita as já usadas se der */
  function sorteia(fonte, n, r, evitar) {
    r = r || Math.random; const fs = FONTES[fonte]; if (!fs) throw new Error('banco desconhecido ' + fonte);
    const out = [], vistos = new Set(evitar || []); let guarda = 0;
    while (out.length < n && guarda++ < 400) {
      const f = rnd(r, fs); const item = f[0] === '@' ? GER[f.slice(1)](r) : rnd(r, BANCOS[f])(r);
      const chave = item.q + (item.ch || ''); if (vistos.has(chave)) continue; vistos.add(chave); out.push(item);
    }
    while (out.length < n && guarda++ < 800) { const f = rnd(r, fs); out.push(f[0] === '@' ? GER[f.slice(1)](r) : rnd(r, BANCOS[f])(r)); }
    return out;
  }
  ASC.quiz = { sorteia, FONTES, BANCOS, GER, campo, triade };
  if (typeof module !== 'undefined') module.exports = ASC;
})(typeof window !== 'undefined' ? window : globalThis);
