['dados', 'quiz', 'catalogo', 'nucleo', 'musicas', 'rotina'].forEach(m => require('../web/js/' + m + '.js'));
const N = ASC.nucleo, R = ASC.rotina, Mu = ASC.musicas, { POR } = ASC.cat; const T0 = 1e12, M = 60000, H = 3600000;
const dom = (A, ids, t) => ids.forEach(id => { N.tentativa(A, id, { ok: true, now: t }); N.tentativa(A, id, { ok: true, now: t + 10 * M }); });
const ate = (A, alvo, t) => { const feitos = []; const v = id => { if (feitos.includes(id)) return; POR[id].pre.forEach(v); feitos.push(id); }; v(alvo); dom(A, feitos, t); };
teste('as cinco durações somam exatamente o tempo pedido', () => {
  R.TEMPOS.forEach(m => { const A = N.novo(); ate(A, 'n1.Am', T0); const r = R.rotina(A, m, T0 + 20 * H); assert(Math.abs(r.minutos - m) < 0.6, m + ' => ' + r.minutos); });
  R.TEMPOS.forEach(m => assert(Math.abs(R.rotina(N.novo(), m, T0).minutos - m) < 0.6, 'novo ' + m));
});
teste('toda etapa explica por que foi escolhida e tem tempo', () => {
  const A = N.novo(); ate(A, 'n2.Em-Am', T0); R.rotina(A, 30, T0 + 20 * H).itens.forEach(i => assert(i.why && i.why.length > 10 && i.m > 0 && i.t && i.d, JSON.stringify(i)));
});
teste('começa com aquecimento e termina com avaliação quando há habilidade em curso', () => {
  const A = N.novo(); const r = R.rotina(A, 20, T0); assert.strictEqual(r.itens[0].tipo, 'aquecimento'); assert.strictEqual(r.itens[r.itens.length - 1].tipo, 'avaliacao'); assert(r.itens[r.itens.length - 1].teste);
});
teste('com habilidades instáveis não entra conteúdo novo e a rotina avisa', () => {
  const A = N.novo(); ate(A, 'n1.Am', T0); ['n2.Em-Am', 'n0.nota'].forEach(id => N.tentativa(A, id, { ok: false, crit: {}, now: T0 + 30 * M }));
  const r = R.rotina(A, 45, T0 + 40 * M); assert(!r.itens.some(i => i.tipo === 'novo')); assert(r.explica.some(e => e.includes('não entra conteúdo novo')));
});
teste('com tudo estável e tempo suficiente entra conteúdo novo', () => {
  const A = N.novo(); ate(A, 'n1.Am', T0); N.viu(A, 'n2.prep', T0); N.tentativa(A, 'n2.prep', { ok: true, now: T0 + 20 * M }); const r = R.rotina(A, 45, T0 + 21 * M); assert(r.itens.some(i => i.tipo === 'novo') || r.itens.some(i => i.tipo === 'prioridade'));
});
teste('dificuldade diagnosticada vira a prioridade, com a estratégia de recuperação', () => {
  const A = N.novo(); ate(A, 'n2.prep', T0); ['n1.Em', 'n1.Am'].forEach(i => assert(N.pronta(A, i)));
  N.tentativa(A, 'n2.Em-Am', { ok: false, crit: { limpeza: false }, now: T0 + 5 * H }); N.tentativa(A, 'n2.Em-Am', { ok: false, crit: { limpeza: false }, now: T0 + 5 * H + 1 });
  const r = R.rotina(A, 20, T0 + 5 * H + 10), p = r.itens.find(i => i.tipo === 'prioridade'); assert(p.sk === 'n2.Em-Am' && p.why.includes('trocar')); assert(/metrônomo|dedo/i.test(p.d)); assert.deepStrictEqual(p.ch, ['Em', 'Am']);
});
teste('revisão pendente entra na rotina', () => {
  const A = N.novo(); ate(A, 'n0.cordas', T0); const r = R.rotina(A, 20, T0 + 30 * H); assert(r.itens.some(i => i.tipo === 'revisao'), JSON.stringify(r.itens.map(i => i.t)));
});
/* ---- músicas ---- */
const X = (n, t, b, extra) => Object.assign({ n, a: 'Teste', g: 'Pop', lvl: 1, b, t }, extra);
teste('requisitos: acordes, trocas, batida e pestana saem da própria cifra', () => {
  const r = Mu.req(X('M2', '[Em]la [Am]la [Em]la [Am]la', 0)); assert.deepStrictEqual(r.acordes, ['Em', 'Am']); assert(r.habs.includes('n1.Em') && r.habs.includes('n2.Em-Am') && r.habs.includes('n3.b0')); assert.strictEqual(r.grupo, '2');
  const f = Mu.req(X('F', '[C]la [F]la [G]la', 1)); assert(f.pestana && f.habs.includes('n6.F') && f.grupo === 'pestana');
});
teste('dificuldade real considera trocas, batida e pestana, não só a quantidade de acordes', () => {
  const fac = Mu.req(X('a', '[Em]x [Am]x', 0)), igualMasPestana = Mu.req(X('b', '[Em]x [F]x', 0)), rapida = Mu.req(X('c', '[Em]x [Am]x', 5));
  assert(igualMasPestana.pts > fac.pts + 2 && rapida.pts > fac.pts); assert.strictEqual(fac.rotulo, 'Muito fácil');
});
teste('prontidão: lista exatamente o que falta e muda quando o aluno evolui', () => {
  const A = N.novo(), x = X('M', '[Em]x [Am]x', 0); let r = Mu.req(x, A); assert(!r.pronta && r.faltam.length === r.habs.length);
  ate(A, 'n3.b0', T0); ate(A, 'n2.Em-Am', T0); r = Mu.req(x, A); assert(r.pronta, JSON.stringify(r.faltam));
});
teste('cifra do usuário só com acordes sem aula não inventa requisito', () => { const r = Mu.req(X('Z', '[Xyz]la [C]la', 1)); assert.deepStrictEqual(r.acordes, ['C']); });
teste('músicas por etapa: mais fáceis e já possíveis primeiro', () => {
  const A = N.novo(), l = [X('Três', '[C]x [G]x [Am]x', 1), X('Dois', '[Em]x [Am]x', 0), X('Outra', '[Am]x [Em]x', 0)]; const e = Mu.paraEtapa(l, A, 2); assert.strictEqual(e.length, 2); assert(e.every(o => o.r.acordes.length === 2));
});
teste('progresso da música e diagnóstico "conhece acordes mas não toca a música"', () => {
  const A = N.novo(), x = X('Minha', '[Em]x [Am]x', 0); Mu.registra(A, x, 0, true, T0); Mu.registra(A, x, 1, false, T0 + 1); Mu.registra(A, x, 1, false, T0 + 2);
  assert(N.diagnosticos(A, T0 + 3).some(d => d.problema.includes('não toca "Minha" inteira')));
  Mu.registra(A, x, 2, true, T0 + 4); assert(!N.diagnosticos(A, T0 + 5).some(d => d.musica));
});
teste('acorde sem aula própria pede a habilidade da família (pestana, sétima)', () => {
  const r = Mu.req(X('Fam', '[Gm]x [F#m]x [C7]x [Cmaj7]x', 1)); ['n6.F', 'n5.A7', 'n6.s7'].forEach(h => assert(r.habs.includes(h), h)); assert(r.pestana);
});
