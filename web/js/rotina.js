/* Rotina diária adaptativa: aquecimento, revisão, habilidade prioritária, conteúdo novo (só se estável), aplicação e avaliação. Cada etapa diz por que foi escolhida. */
(function (g) {
  const ASC = g.ASC = g.ASC || {};
  const cat = ASC.cat || require('./catalogo.js').cat, N = ASC.nucleo || require('./nucleo.js').nucleo;
  const POR = cat.POR;
  const TEMPOS = [10, 15, 20, 30, 45];
  /* minutos por bloco: aquecimento, revisão, prioridade, novo, aplicação, avaliação */
  const DIV = { 10: [2, 2, 4, 0, 0, 2], 15: [2, 3, 5, 0, 2, 3], 20: [3, 3, 6, 3, 3, 2], 30: [3, 5, 9, 5, 5, 3], 45: [4, 7, 14, 8, 8, 4] };
  const arr = v => v === undefined ? undefined : Array.isArray(v) ? v : [v];
  /* campos que a tela de aula já sabe mostrar */
  function campos(s, A) {
    const est = (s.tipo === 'troca' || s.tipo === 'ritmo') ? N.estrategia(A, s.id) : null;
    const o = {};
    const ch = s.troca && s.troca.a ? [s.troca.a, s.troca.b] : s.troca && s.troca.seq ? s.troca.seq : arr(s.ac);
    if (ch) o.ch = ch.filter(c => ASC.dados.CH[c]);
    const pat = s.pat || (s.rit && s.rit.pat); if (pat) o.pat = pat;
    if (s.met || s.tipo === 'troca' || s.tipo === 'ritmo' || (est && est.met)) o.met = 1;
    o.bpm = est && est.bpm || (s.rit && s.rit.bpm) || 60; if (est && est.met === false) delete o.met;
    if (s.tun) o.tuner = 1;
    return { c: o, est };
  }
  const texto = (s, est) => (est && est.texto ? est.texto + ' ' : '') + (typeof s.faca === 'string' ? s.faca : '');
  function item(s, A, titulo, why, extra) { const { c, est } = campos(s, A); return Object.assign({ t: titulo, d: texto(s, est), sk: s.id, why, abs: 1 }, c, extra); }

  function rotina(A, minutos, now, ctx) {
    ctx = ctx || {}; const div = DIV[minutos] || DIV[20], [mAq, mRev, mPri, mNov, mApl, mAva] = div, explica = [], itens = [];
    const rev = N.revisoes(A, now), rec = N.recomenda(A, now), prox = N.proxima(A);
    const instaveis = cat.SK.filter(s => N.falhasSeguidas(A, s.id) >= 1 && !N.pronta(A, s.id)).length, emRevisao = cat.SK.filter(s => N.status(A, s.id) === 'revisar').length;
    const estavel = instaveis <= 1 && emRevisao <= 1;
    /* a habilidade prioritária */
    let pri = null, priWhy = '';
    if (rec.tipo === 'dificuldade' && rec.hab) { pri = POR[rec.hab]; priWhy = 'É a dificuldade mais importante agora: ' + rec.problema; }
    else if (prox) { pri = prox; priWhy = rec.tipo === 'proxima' || rec.tipo === 'revisao' ? 'É a próxima habilidade da sua trilha. ' + prox.obj : 'Você está nesta habilidade e ainda falta confirmar com o teste.'; }
    else if (rev[0]) { pri = POR[rev[0].id]; priWhy = rev[0].motivo; }
    /* revisões (não repete a prioridade) */
    const revs = rev.filter(r => !pri || r.id !== pri.id).slice(0, mRev >= 5 ? 2 : 1);
    let sobra = 0;
    const aq = mAq; itens.push({ t: 'Afinar e alongar', m: aq, d: 'Afine as 6 cordas na aba Afinar. Depois abra e feche as mãos e gire os punhos sem forçar.' + (aq >= 4 ? ' Depois faça o 1-2-3-4: na 6ª corda, um dedo em cada casa, uma nota por clique, bem devagar.' : ''), tuner: 1, met: aq >= 4 ? 1 : undefined, bpm: 60, why: 'Mãos aquecidas e violão afinado evitam tensão e notas erradas.', abs: 1, tipo: 'aquecimento' });
    if (revs.length) { const por = mRev / revs.length; revs.forEach(r => itens.push(Object.assign(item(POR[r.id], A, 'Revisão: ' + POR[r.id].t, r.motivo, { m: Math.round(por * 10) / 10, tipo: 'revisao' }), { m: Math.round(por * 10) / 10 }))); } else sobra += mRev;
    const novo = mNov && estavel && prox && pri && prox.id !== pri.id && N.liberada(A, prox.id);
    if (!novo) sobra += mNov;
    if (!estavel && mNov) explica.push('Hoje não entra conteúdo novo: algumas habilidades ainda estão instáveis. Primeiro vamos firmar o que já foi visto.');
    if (!pri && !rev.length) explica.push('Você completou toda a trilha. Hoje é dia de revisão livre e música.');
    const apl = mApl && ctx.musica; if (!apl) sobra += mApl && !ctx.musica ? mApl : 0;
    const ava = mAva && pri; if (!ava) sobra += mAva;
    if (pri) itens.push(Object.assign(item(pri, A, 'Prioridade: ' + pri.t, priWhy, { tipo: 'prioridade' }), { m: mPri + (sobra > 0 ? sobra : 0) })); else if (mPri) itens.push({ t: 'Pratique livre', m: mPri + sobra, d: 'Toque o que quiser com o que você já domina.', why: 'Não há habilidade pendente.', abs: 1 });
    if (novo) itens.push(Object.assign(item(prox, A, 'Conteúdo novo: ' + prox.t, 'Suas habilidades base estão firmes, então já dá para ver algo novo.', { tipo: 'novo' }), { m: mNov, d: prox.exp + ' ' + (prox.como[0] || '') }));
    if (apl) itens.push({ t: 'Música: ' + ctx.musica.n, m: mApl, d: 'Toque a música devagar, sem parar nos erros. Se travar, diminua 10 no metrônomo.', ch: ctx.musica.ch, pat: ctx.musica.pat, met: 1, bpm: Math.round((ctx.musica.bpm || 70) * 0.7), why: 'Você já domina o que essa música pede (acordes, trocas e batida).', abs: 1, tipo: 'aplicacao' });
    if (ava) itens.push({ t: 'Avaliação: ' + pri.t, m: mAva, d: 'Faça agora o teste desta habilidade. Não é prova: o objetivo é descobrir o que ainda precisa de ajuda.', sk: pri.id, teste: pri.id, why: 'O teste mostra se a habilidade já está firme ou o que ajustar.', abs: 1, tipo: 'avaliacao' });
    /* a avaliação fica por último e a prioridade antes das revisões menos importantes */
    const ordemT = { aquecimento: 0, revisao: 1, prioridade: 2, novo: 3, aplicacao: 4, avaliacao: 5 };
    itens.sort((a, b) => (ordemT[a.tipo] || 0) - (ordemT[b.tipo] || 0));
    return { itens, explica, minutos: itens.reduce((a, b) => a + b.m, 0) };
  }
  ASC.rotina = { rotina, TEMPOS, DIV };
  if (typeof module !== 'undefined') module.exports = ASC;
})(typeof window !== 'undefined' ? window : globalThis);
