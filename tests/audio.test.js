['dados', 'audio'].forEach(m => require('../web/js/' + m + '.js'));
const A = ASC.audio;
/* sinal sintético: ruído de fundo + picos que decaem nos instantes dados */
function frames(inst, dur, ruido, pico) { let s = 12345; const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; const out = []; for (let t = 0; t < dur; t += 16) { let r = ruido * (0.5 + rnd()); inst.forEach(i => { const d = t - i; if (d >= 0 && d < 220) r += pico * Math.exp(-d / 60); }); out.push({ t, r }); } return out; }
const grade = (pat, bpm, bars, off, jit, extra) => { const P = ASC.dados.pm(pat), step = P.dt * 1000 / bpm, v = []; let s = 7; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; for (let b = 0; b < bars; b++) for (let i = 0; i < P.n; i++) if (P.s[i] !== '-') v.push(off + (b * P.n + i) * step * (extra || 1) + (rnd() - 0.5) * 2 * jit); return v; };
const CAL = 1500;
teste('detector acha os toques e ignora o ruído de fundo', () => {
  const alvo = [2000, 2500, 3000, 3500, 4000]; const { ons } = A.onsets(frames(alvo, 5000, 0.004, 0.2)); assert.strictEqual(ons.length, 5);
  ons.forEach((o, i) => assert(Math.abs(o.t - alvo[i]) < 40, o.t + ' vs ' + alvo[i]));
});
teste('silêncio não gera toques', () => { assert.strictEqual(A.onsets(frames([], 5000, 0.004, 0)).ons.length, 0); });
teste('batida correta no andamento passa', () => {
  const ins = grade('D-DU-UDU', 60, 6, CAL, 15); const { ons } = A.onsets(frames(ins, CAL + 6 * 4000 + 500, 0.004, 0.2), { minGap: 90 });
  const r = A.avaliaRitmo({ onsets: ons.map(o => o.t), bpm: 60, pat: 'D-DU-UDU', t0: CAL + 4000, bars: 5 }); assert(r.ok, JSON.stringify(r));
});
teste('a latência do microfone (atraso fixo) não reprova', () => {
  const ins = grade('DUDUDUDU', 60, 6, CAL + 180, 10); const { ons } = A.onsets(frames(ins, CAL + 6 * 4000 + 800, 0.004, 0.2), { minGap: 90 });
  const r = A.avaliaRitmo({ onsets: ons.map(o => o.t), bpm: 60, pat: 'DUDUDUDU', t0: CAL + 4000, bars: 5 }); assert(r.ok, JSON.stringify(r));
});
teste('tocar acelerando é percebido e reprovado em "andamento"', () => {
  const ins = grade('DUDUDUDU', 60, 6, CAL, 10, 0.85); const r = A.avaliaRitmo({ onsets: ins, bpm: 60, pat: 'DUDUDUDU', t0: CAL + 4000, bars: 5 });
  assert(!r.ok && !r.crit.andamento && r.texto.join(' ').includes('acelerou'), JSON.stringify(r));
});
teste('tocar arrastando é percebido', () => { const ins = grade('DUDUDUDU', 60, 6, CAL, 10, 1.15); const r = A.avaliaRitmo({ onsets: ins, bpm: 60, pat: 'DUDUDUDU', t0: CAL + 4000, bars: 5 }); assert(!r.crit.andamento && r.texto.join(' ').includes('arrastando'), JSON.stringify(r)); });
teste('toques bagunçados (sem pulso) reprovam', () => {
  const ins = []; let s = 99; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; for (let i = 0; i < 40; i++) ins.push(CAL + 4000 + i * 480 + (rnd() - 0.5) * 380);
  const r = A.avaliaRitmo({ onsets: ins, bpm: 60, pat: 'DUDUDUDU', t0: CAL + 4000, bars: 5 }); assert(!r.ok && !r.inconclusivo, JSON.stringify(r));
});
teste('pausa longa no meio é detectada', () => {
  let ins = grade('DUDUDUDU', 60, 6, CAL, 8); ins = ins.filter(t => !(t > CAL + 4 * 4000 - 400 && t < CAL + 4 * 4000 + 2600));
  const r = A.avaliaRitmo({ onsets: ins, bpm: 60, pat: 'DUDUDUDU', t0: CAL + 4000, bars: 5 }); assert(!r.crit.continuidade, JSON.stringify(r));
});
teste('tocar nos lugares onde a batida passa no ar é percebido', () => {
  const ins = grade('DUDUDUDU', 60, 6, CAL, 8); const r = A.avaliaRitmo({ onsets: ins, bpm: 60, pat: 'D-DU-UDU', t0: CAL + 4000, bars: 5 }); assert(!r.crit.subdiv && r.extras > 0.15, JSON.stringify(r));
});
teste('poucos toques ou barulho demais = inconclusivo, nunca resultado inventado', () => {
  const r1 = A.avaliaRitmo({ onsets: [5000, 6000], bpm: 60, pat: 'DUDUDUDU', t0: 4000, bars: 5 }); assert(r1.inconclusivo && !('ok' in r1));
  const muitos = []; for (let i = 0; i < 400; i++) muitos.push(4000 + i * 50); assert(A.avaliaRitmo({ onsets: muitos, bpm: 60, pat: 'DUDUDUDU', t0: 4000, bars: 5 }).inconclusivo);
});
teste('palmas só no contratempo ("e") são reconhecidas', () => {
  const ins = grade('-D-D-D-D', 60, 6, CAL, 12); const r = A.avaliaRitmo({ onsets: ins, bpm: 60, pat: '-D-D-D-D', t0: CAL + 4000, bars: 5 }); assert(r.ok, JSON.stringify(r));
});
teste('batida com semicolcheias (vanerão) em andamento rápido', () => {
  const ins = grade('2sD---XuXu', 90, 8, CAL, 8); const r = A.avaliaRitmo({ onsets: ins, bpm: 90, pat: '2sD---XuXu', t0: CAL + 3000, bars: 6 }); assert(r.ok, JSON.stringify(r));
});
teste('trocas de acordes: bom desempenho passa', () => {
  const taps = []; for (let i = 0; i < 12; i++) taps.push({ t: 2000 + i * 4800 + (i % 3) * 120, ok: true }); const r = A.avaliaTrocas(taps, 10); assert(r.ok, JSON.stringify(r));
});
teste('trocas: velocidade sozinha não basta (muitas sujas reprova)', () => {
  const taps = []; for (let i = 0; i < 20; i++) taps.push({ t: i * 3000, ok: i % 2 === 0 }); const r = A.avaliaTrocas(taps, 10); assert(!r.ok && !r.crit.limpeza);
});
teste('trocas: parada longa e desigualdade são percebidas', () => {
  const taps = [0, 3000, 6000, 9000, 25000, 28000, 31000, 34000, 37000, 40000, 43000].map(t => ({ t, ok: true })); const r = A.avaliaTrocas(taps, 8); assert(!r.crit.continuidade, JSON.stringify(r));
});
teste('afinação: dobra oitavas e confere estabilidade', () => {
  assert(Math.abs(A.centsDe(220, 110)) < 1); assert(Math.abs(A.centsDe(110 * Math.pow(2, 10 / 1200), 110) - 10) < 0.01);
  assert(A.estavel([40, 3, 4, 2, 5, 3], 10, 5)); assert(!A.estavel([30, 30, 30, 3, 4], 10, 5));
});
