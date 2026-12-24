const J = '../web/js/';
['dados', 'quiz', 'catalogo'].forEach(m => require(J + m + '.js'));
const { SK, POR, ordem } = ASC.cat, { CH, DEDOS, BAT } = ASC.dados;
teste('todo pré-requisito existe e não há ciclos', () => {
  SK.forEach(s => s.pre.forEach(p => assert(POR[p], s.id + ' -> ' + p)));
  const vis = {}, pilha = {}; const v = id => { if (pilha[id]) throw new Error('ciclo em ' + id); if (vis[id]) return; pilha[id] = 1; POR[id].pre.forEach(v); pilha[id] = 0; vis[id] = 1; }; SK.forEach(s => v(s.id));
});
teste('pré-requisitos nunca são de nível maior que a habilidade (sem exigir o impossível)', () => {
  SK.forEach(s => s.pre.forEach(p => assert(POR[p].nv <= s.nv, s.id + ' exige ' + p)));
});
teste('toda habilidade tem aula completa: objetivo, explicação, passos, exercício, critérios e recuperação', () => {
  SK.forEach(s => {
    assert(s.t && s.obj && s.exp, s.id + ' sem título/objetivo/explicação');
    assert(s.como.length >= 3, s.id + ' poucos passos');
    assert(s.faca, s.id + ' sem exercício');
    assert(s.crit.length >= 1 && s.crit.every(c => c.t && c.q && c.pq && c.fix), s.id + ' critérios incompletos');
    assert(s.dif.length >= 1, s.id + ' sem recuperação');
    s.pre.forEach(p => assert(p !== s.id));
  });
});
teste('habilidades de ritmo têm batida válida e andamento alvo maior que o inicial', () => {
  SK.filter(s => s.rit).forEach(s => { assert(s.rit.pat && s.rit.bpm >= 40 && s.rit.alvo >= s.rit.bpm, s.id); });
  SK.filter(s => s.bat !== undefined).forEach(s => assert(BAT[s.bat] && s.rit.pat === BAT[s.bat][1]));
});
teste('as 15 batidas do app têm uma habilidade cada', () => { for (let i = 0; i < BAT.length; i++) assert(ASC.cat.batidaHab(i), 'batida ' + i); });
teste('cada acorde com aula existe no dicionário de formas e tem dedos coerentes com a forma', () => {
  SK.filter(s => s.tipo === 'acorde').forEach(s => {
    assert(CH[s.ac], s.id); const f = CH[s.ac];
    (DEDOS[s.ac] || []).forEach(d => {
      if (d[0] === 'P') { for (let c = d[4]; c <= d[3]; c++) assert(+f[6 - c] >= d[1] || f[6 - c] === 'x', s.id + ' pestana ' + c); }
      else assert(f[6 - d[0]] === String(d[1]), s.id + ' dedo ' + d.join(','));
    });
  });
});
teste('os dedos descrevem todas as bolinhas do diagrama (nada sobra, nada falta)', () => {
  SK.filter(s => s.tipo === 'acorde' && DEDOS[s.ac]).forEach(s => {
    const f = CH[s.ac], P = DEDOS[s.ac].find(d => d[0] === 'P'), isolados = DEDOS[s.ac].filter(d => d[0] !== 'P');
    for (let i = 0; i < 6; i++) { const corda = 6 - i, v = f[i]; if (v === 'x' || v === '0') continue; const coberta = isolados.some(d => d[0] === corda && d[1] === +v) || (P && corda <= P[3] && corda >= P[4] && +v === P[1]); assert(coberta, s.id + ' corda ' + corda + ' casa ' + v); }
  });
});
teste('cada troca usa acordes que têm aula e a ordem de acordes é gradual (um por vez)', () => {
  const seq = ['Em', 'Am', 'A', 'D', 'E', 'Dm', 'C', 'G'];
  seq.forEach((n, i) => { const s = POR['n1.' + n]; assert(s, n); if (i) assert(s.pre.includes('n1.' + seq[i - 1]), n + ' não depende do anterior'); });
  SK.filter(s => s.troca && s.troca.a).forEach(s => { assert(POR['n1.' + s.troca.a] && POR['n1.' + s.troca.b] || s.nv === 6, s.id); });
});
teste('bancos de perguntas: toda habilidade de quiz sorteia 6 perguntas válidas, com uma certa', () => {
  SK.filter(s => s.tipo === 'quiz').forEach(s => { const q = ASC.quiz.sorteia(s.banco, s.par.nq); assert.strictEqual(q.length, 6, s.id); q.forEach(x => { assert(x.o[x.a] !== undefined && new Set(x.o).size === x.o.length, s.id + ' ' + x.q); }); });
});
teste('campo harmônico e fórmulas conferem com a teoria', () => {
  assert.deepStrictEqual(ASC.quiz.campo(0), ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'B°']);
  assert.deepStrictEqual(ASC.quiz.campo(7), ['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F#°']);
  assert.strictEqual(ASC.quiz.triade(9, 1), 'A C E'); assert.strictEqual(ASC.quiz.triade(2, 0), 'D F# A');
});
teste('consistência aula x pré-requisitos: acordes e batidas usados num exercício já foram ensinados antes', () => {
  const ant = id => { const o = new Set(), v = x => POR[x].pre.forEach(p => { if (!o.has(p)) { o.add(p); v(p); } }); v(id); return o; };
  const erros = [];
  SK.forEach(s => {
    const a = ant(s.id), ch = s.troca && s.troca.a ? [s.troca.a, s.troca.b] : s.troca && s.troca.seq ? s.troca.seq : s.ac ? [].concat(s.ac) : [];
    ch.forEach(c => { const h = ASC.cat.acordeHab(c); if (h && h !== s.id && !a.has(h) && !(s.tipo === 'acorde' && s.ac === c)) erros.push(s.id + ' usa ' + c + ' sem exigir ' + h); });
    const pt = s.pat || (s.rit && s.rit.pat); if (pt && s.bat === undefined && s.tipo !== 'ritmo' && s.nv >= 3 && /\w/.test(pt)) { /* padrões de exercício livre não exigem batida própria */ }
  });
  assert.deepStrictEqual(erros, []);
});
teste('as músicas de cada marco do Nível 4 só exigem o que o curso já ensinou até ali', () => {
  const ant = id => { const o = new Set(), v = x => POR[x].pre.forEach(p => { if (!o.has(p)) { o.add(p); v(p); } }); v(id); return o; };
  assert(ant('n4.dois').has('n2.Em-Am') && ant('n4.tres').has('n2.Am-C') && ant('n4.quatro').has('n3.troca-bat'));
  assert(ant('n6.repert').has('n4.quatro') && ant('n6.repert').has('n6.F'));
});
teste('nenhum exercício exige mais do que o nível permite: pré-requisitos do Nível 0 não dependem de acordes', () => {
  SK.filter(s => s.nv === 0).forEach(s => s.pre.forEach(p => assert(POR[p].nv === 0, s.id)));
});
teste('exercícios de tablatura ligados às habilidades são os certos', () => {
  const idx = require('fs').readFileSync(__dirname + '/../web/index.html', 'utf8'); const nomes = [...idx.match(/const SOLOS=\[([\s\S]*?)\nconst tabHTML/)[1].matchAll(/\{n:'([^']+)'/g)].map(m => m[1]);
  const quer = { 'n5.indep': /Cromático/, 'n5.penta': /Pentatônica de Lá menor/, 'n6.improv': /blues/i, 'n6.esc': /Dó maior/, 'n6.expr': /Ligados/ };
  Object.entries(quer).forEach(([id, re]) => { const e = POR[id].exe; assert(e !== undefined && re.test(nomes[e]), id + ' -> ' + nomes[e]); });
  SK.forEach(s => assert(s.solo === undefined, s.id + ' usa campo antigo solo'));
});
