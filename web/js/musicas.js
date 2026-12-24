/* Músicas ligadas às habilidades: requisitos, dificuldade real, prontidão e progresso por etapas. Nunca inventa cifra. */
(function (g) {
  const ASC = g.ASC = g.ASC || {};
  const { CH, BAT, BPMS, pm } = ASC.dados || require('./dados.js').dados;
  const cat = ASC.cat || require('./catalogo.js').cat, N = ASC.nucleo || require('./nucleo.js').nucleo;
  const PEST = ['F', 'Bm', 'Gm', 'F#m'], SETIMA = /7$/;
  /* acorde sem aula própria: pede a habilidade da família dele (pestana, sétima dominante ou maj7/m7) */
  const familia = c => PEST.includes(c) ? 'n6.F' : /maj7|m7/.test(c) ? 'n6.s7' : SETIMA.test(c) ? 'n5.A7' : null;
  const sequencia = x => (x.seq ? x.seq.split(/\s+/) : [...x.t.matchAll(/\[([^\]]+)\]/g)].map(m => m[1])).filter(c => CH[c]);
  const acordes = x => [...new Set(sequencia(x))];
  const pares = x => { const s = sequencia(x), u = new Set(); for (let i = 1; i < s.length; i++) if (s[i] !== s[i - 1]) u.add([s[i - 1], s[i]].sort().join('|')); return [...u].map(k => k.split('|')); };
  const pesoTroca = ([a, b]) => 1 + (PEST.includes(a) || PEST.includes(b) ? 2 : 0) + (SETIMA.test(a) || SETIMA.test(b) ? 0.5 : 0);
  const rotulo = p => p <= 7 ? 'Muito fácil' : p <= 12 ? 'Fácil' : p <= 18 ? 'Média' : 'Difícil';
  const chave = x => x.n + '|' + (x.a || '');
  const estrutura = x => x.t.split('\n').map(l => l.trim()).filter(l => /^(intro|verso|refr[aã]o|ponte|final|coro|solo)/i.test(l)).map(l => l.replace(/[:\[].*$/, '').trim()).filter((v, i, a) => a.indexOf(v) === i);

  function req(x, A) {
    const ac = acordes(x), pr = pares(x), habs = new Set();
    ac.forEach(c => { const h = cat.acordeHab(c) || familia(c); if (h) habs.add(h); });
    pr.forEach(p => { const h = cat.trocaHab(p[0], p[1]); if (h) habs.add(h); else if (p.every(c => cat.acordeHab(c) && cat.get(cat.acordeHab(c)).nv <= 1)) habs.add('n2.comb'); });
    const bh = cat.batidaHab(x.b); if (bh) habs.add(bh);
    const P = pm(BAT[x.b][1]), pest = ac.some(c => PEST.includes(c)), usadas = new Set([...P.s].filter(c => c !== '-')).size;
    const bpm = BPMS[x.b] || 70;
    const pts = ac.length + pr.reduce((a, p) => a + pesoTroca(p), 0) + usadas + (P.f ? 2 : 0) + (P.m !== '4' ? 1 : 0) + (bpm >= 100 ? 2 : bpm >= 85 ? 1 : 0) + (pest ? 3 : 0);
    const dif = pr.slice().sort((a, b) => pesoTroca(b) - pesoTroca(a))[0] || null;
    const o = { acordes: ac, pares: pr, habs: [...habs], batida: x.b, bpm, pestana: pest, pts, rotulo: rotulo(pts), grupo: pest ? 'pestana' : ac.length >= 5 ? '5+' : String(ac.length), trechoDificil: dif, estrutura: estrutura(x) };
    if (A) { o.faltam = o.habs.filter(h => !N.pronta(A, h)).map(h => ({ id: h, t: cat.get(h).t, status: N.status(A, h) })); o.pronta = o.faltam.length === 0; }
    return o;
  }
  /* músicas que servem para uma etapa do curso (n4.dois = 2 acordes etc.), as mais fáceis primeiro, preferindo as que o aluno já pode tocar */
  function paraEtapa(lista, A, k, max) {
    const r = lista.map(x => ({ x, r: req(x, A) })).filter(o => (k === 5 ? o.r.acordes.length >= 4 : o.r.acordes.length === k) && o.r.acordes.length > 0);
    return r.sort((a, b) => (b.r.faltam.length === 0) - (a.r.faltam.length === 0) || a.r.faltam.length - b.r.faltam.length || a.r.pts - b.r.pts).slice(0, max || 4);
  }
  const ETAPAS = ['Devagar (cerca de metade do andamento)', 'Com o metrônomo no andamento recomendado', 'Música completa, sem parar'];
  function registra(A, x, etapa, ok, now) {
    const k = chave(x), m = A.musicas[k] || (A.musicas[k] = { nome: x.n, etapas: [0, 0, 0], falhas: 0, ok: false, t: 0 });
    m.t = now; if (ok) { m.etapas[etapa] = (m.etapas[etapa] || 0) + 1; m.ok = m.etapas[2] > 0; } else m.falhas++;
    return m;
  }
  ASC.musicas = { req, paraEtapa, registra, chave, sequencia, acordes, pares, estrutura, ETAPAS };
  if (typeof module !== 'undefined') module.exports = ASC;
})(typeof window !== 'undefined' ? window : globalThis);
