/* Análise de áudio 100% local. Nada é gravado nem enviado: só ficam na memória os instantes dos toques, descartados ao fim do teste.
   Limites honestos: mede tempo, regularidade, pausas e quantidade de toques. NÃO sabe dizer se os dedos estão certos nem se o acorde está certo. */
(function (g) {
  const ASC = g.ASC = g.ASC || {};
  const { pm } = ASC.dados || require('./dados.js').dados;
  const med = a => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : 0; };
  const media = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const dp = a => { const m = media(a); return Math.sqrt(media(a.map(x => (x - m) * (x - m)))); };

  /* frames: [{t em ms, r = volume RMS}]. Os primeiros calibMs são silêncio (ruído do ambiente). */
  function onsets(frames, o) {
    o = Object.assign({ calibMs: 700, minGap: 110, piso: 0.012 }, o || {});
    if (!frames.length) return { ons: [], limiar: 0 };
    const t0 = frames[0].t, calib = frames.filter(f => f.t - t0 < o.calibMs).map(f => f.r), mu = media(calib), sd = dp(calib);
    const limiar = Math.max(o.piso, mu + 6 * sd, mu * 3), ons = []; let ultimo = -1e9;
    for (let i = 0; i < frames.length; i++) {
      const f = frames[i]; if (f.t - t0 < o.calibMs) continue;
      const antes = Math.min(...frames.slice(Math.max(0, i - 3), i).map(x => x.r).concat([f.r]));
      if (f.r > limiar && f.r > 1.8 * antes + 0.004 && f.t - ultimo >= o.minGap) { ons.push({ t: f.t, f: f.r }); ultimo = f.t; }
    }
    return { ons, limiar };
  }

  /* o = {onsets:[ms], bpm, pat, t0 (início da janela), bars}. Compara com a batida esperada. */
  function avaliaRitmo(o) {
    const P = pm(o.pat), step = P.dt * 1000 / o.bpm, n = P.n, esp = [...P.s].map((c, i) => c !== '-' ? i : -1).filter(i => i >= 0);
    const ons = o.onsets.filter(t => t >= o.t0).map(t => t - o.t0), pedido = Math.max(4, Math.round(esp.length * o.bars * 0.3));
    if (ons.length < pedido) return { inconclusivo: true, motivo: 'Ouvi poucos toques (' + ons.length + '). Chegue o violão mais perto do aparelho, toque um pouco mais forte e tente de novo.', n: ons.length };
    if (ons.length > esp.length * o.bars * 3) return { inconclusivo: true, motivo: 'Ouvi barulho demais para medir. Procure um lugar mais silencioso.', n: ons.length };
    /* acha o passo real do aluno (0,75x a 1,33x do pedido) que melhor concentra os toques numa grade; prefere o pedido se empatar */
    const fase = st => { let sx = 0, sy = 0; ons.forEach(t => { const a = 2 * Math.PI * (t % st) / st; sx += Math.cos(a); sy += Math.sin(a); }); return { R: Math.hypot(sx, sy) / ons.length, ang: Math.atan2(sy, sx) }; };
    let razao = 1, fb = fase(step);
    for (let q = 75; q <= 133; q++) { const r = q / 100, f = fase(step * r); if (f.R > fb.R + 0.05) { fb = f; razao = r; } }
    const stepR = step * razao, off = ((fb.ang / (2 * Math.PI)) * stepR + stepR) % stepR, tempoErr = razao - 1;
    const asg = ons.map(t => { const k = Math.round((t - off) / stepR); return { t, k, dev: t - off - k * stepR }; });
    const tol = Math.min(80, 0.25 * stepR), dentro = asg.filter(a => Math.abs(a.dev) <= tol), prec = dentro.length / asg.length;
    const sd = dp(dentro.length ? dentro.map(a => a.dev) : [0]);
    let melhor = -1, bj = 0; const ks = new Set(dentro.map(a => a.k));
    for (let j = 0; j < n; j++) { let c = 0; ks.forEach(k => { if (esp.includes(((k - j) % n + n) % n)) c++; }); if (c > melhor) { melhor = c; bj = j; } }
    const kmin = Math.min(...ks), kmax = Math.max(...ks); let totalEsp = 0, achados = 0;
    for (let k = kmin; k <= kmax; k++) if (esp.includes(((k - bj) % n + n) % n)) { totalEsp++; if (ks.has(k)) achados++; }
    const cobertura = totalEsp ? achados / totalEsp : 0;
    const extras = asg.filter(a => !(Math.abs(a.dev) <= tol && esp.includes(((a.k - bj) % n + n) % n))).length / asg.length;
    const gaps = []; for (let i = 1; i < ons.length; i++) gaps.push((ons[i] - ons[i - 1]) / stepR);
    let maxEsp = 1; for (let i = 0; i < esp.length; i++) { const prox = esp[(i + 1) % esp.length] + (i + 1 === esp.length ? n : 0); maxEsp = Math.max(maxEsp, prox - esp[i]); }
    const pausa = Math.max(...gaps) > maxEsp * 1.8 + 1;
    const crit = { subdiv: prec >= 0.7 && cobertura >= 0.7 && extras <= 0.15, andamento: Math.abs(tempoErr) <= 0.08 && sd / stepR <= 0.2, continuidade: !pausa && cobertura >= 0.6 };
    const texto = [];
    if (!crit.subdiv) texto.push(cobertura < 0.7 ? 'Faltaram toques: você acertou ' + achados + ' de ' + totalEsp + ' lugares da batida.' : extras > 0.15 ? 'Houve toques em lugares onde a mão deveria passar no ar.' : 'Vários toques caíram fora do tempo.');
    if (!crit.andamento) texto.push(Math.abs(tempoErr) > 0.08 ? (tempoErr < 0 ? 'Você acelerou cerca de ' : 'Você foi arrastando cerca de ') + Math.round(Math.abs(tempoErr) * 100) + '%.' : 'Os toques ficaram desiguais. Vá mais devagar.');
    if (!crit.continuidade) texto.push(pausa ? 'Houve uma pausa longa no meio.' : 'Faltaram muitos toques para a batida ficar contínua.');
    return { ok: crit.subdiv && crit.andamento && crit.continuidade, crit, prec, cobertura, extras, sd, tempoErr, n: ons.length, texto, med: { prec: +prec.toFixed(2), cob: +cobertura.toFixed(2), ext: +extras.toFixed(2), sd: Math.round(sd), te: +tempoErr.toFixed(3) } };
  }

  /* toques da troca de acordes: [{t, ok}] em 60 s. Mede limpeza declarada, paradas e regularidade reais. */
  function avaliaTrocas(taps, meta, janelaMs) {
    const total = taps.length, limpas = taps.filter(x => x.ok).length, ts = taps.map(x => x.t), gaps = []; for (let i = 1; i < ts.length; i++) gaps.push(ts[i] - ts[i - 1]);
    const m = med(gaps), cv = gaps.length > 2 && m ? dp(gaps) / media(gaps) : 1, maxGap = gaps.length ? Math.max(...gaps) : 0;
    const crit = { limpeza: limpas >= meta && total > 0 && limpas / total >= 0.8, continuidade: total >= 4 && maxGap <= 3 * m, regularidade: gaps.length > 2 && cv <= 0.5 };
    const texto = [];
    if (!crit.limpeza) texto.push(limpas < meta ? 'Você fez ' + limpas + ' trocas limpas; a meta é ' + meta + '. Não é corrida: vá mais limpo.' : 'Muitas trocas saíram sujas. Diminua o ritmo.');
    if (!crit.continuidade) texto.push('Houve uma parada longa entre trocas. Antecipe o próximo acorde.');
    if (!crit.regularidade) texto.push('As trocas ficaram desiguais. Tente um ritmo parecido a cada troca.');
    return { ok: crit.limpeza && crit.continuidade && crit.regularidade, crit, limpas, total, cv, maxGap, texto, med: { limpas, total, cv: +cv.toFixed(2), maxGap: Math.round(maxGap) } };
  }

  /* afinação: desvio em cents, dobrando oitavas */
  const centsDe = (f, alvo) => { let c = 1200 * Math.log2(f / alvo); c = ((c % 1200) + 1200) % 1200; return c > 600 ? c - 1200 : c; };
  /* últimas leituras estáveis dentro da tolerância? */
  const estavel = (lista, tol, n) => { n = n || 5; const u = lista.slice(-n); return u.length >= n && u.filter(c => Math.abs(c) <= tol).length >= n - 1; };

  /* ---------- microfone (só no navegador) ---------- */
  const H = { atual: null };
  async function abre(a) {
    const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const an = a.createAnalyser(); an.fftSize = 2048; const src = a.createMediaStreamSource(s); src.connect(an);
    return H.atual = { s, an, src, raf: 0, a, buf: new Float32Array(an.fftSize) };
  }
  function para() { const m = H.atual; if (!m) return; cancelAnimationFrame(m.raf); try { m.src.disconnect(); } catch (e) { /* já solto */ } m.s.getTracks().forEach(t => t.stop()); H.atual = null; }
  function quadros(m, fn) { const n = 512, run = () => { m.raf = requestAnimationFrame(run); m.an.getFloatTimeDomainData(m.buf); let s = 0; for (let i = m.buf.length - n; i < m.buf.length; i++) s += m.buf[i] * m.buf[i]; fn({ t: performance.now(), r: Math.sqrt(s / n), buf: m.buf, sr: m.a.sampleRate }); }; m.raf = requestAnimationFrame(run); }
  const erroMic = e => e && e.name === 'NotAllowedError' ? 'Sem permissão do microfone. No app, abra Ajustes > Apps > ASC Academy > Permissões e libere o Microfone.' : 'Não consegui usar o microfone neste aparelho.';

  ASC.audio = { onsets, avaliaRitmo, avaliaTrocas, centsDe, estavel, abre, para, quadros, erroMic, ativo: () => !!H.atual };
  if (typeof module !== 'undefined') module.exports = ASC;
})(typeof window !== 'undefined' ? window : globalThis);
