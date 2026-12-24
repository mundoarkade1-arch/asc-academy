/* Avaliações de domínio. Só medimos de forma automática o que dá para medir com confiança:
   perguntas objetivas, ritmo (toques no microfone), cadência das trocas e altura das notas (uma corda por vez).
   Posição dos dedos e qualidade do acorde dependem de autoavaliação guiada, e o app diz isso na tela. */
(function (g) {
  const ASC = g.ASC = g.ASC || {};
  const cat = ASC.cat, N = ASC.nucleo, Q = ASC.quiz, Au = ASC.audio, D = ASC.dados;
  const U = () => ASC.U, A = () => ASC.A, T = () => ASC.U.t;
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const nl = t => esc(t).replace(/\n/g, '<br>');
  const painel = () => document.getElementById('tp');
  const redesenha = () => { const el = painel(); if (el) el.innerHTML = telaFase(); };
  const lib = () => new Set(cat.SK.filter(s => N.liberada(A(), s.id)).map(s => s.id));
    const perg = c => /^Teste mede/.test(c.q) ? 'Isto é verdade para você? ' + c.t : c.q;
  const SN = (id, v) => `<div class="r" role="group" aria-label="Resposta"><button data-asc="sn:${id}:1" aria-pressed="${v === true}">Sim</button><button data-asc="sn:${id}:0" aria-pressed="${v === false}">Ainda não</button></div>`;

  function inicia(id) {
    const s = cat.get(id), u = U(); u.sk = id; u.modo = 'teste';
    const t = u.t = { id, tipo: s.tipo, fase: 'ini', antes: lib(), resp: {}, med: {} };
    if (s.tipo === 'quiz') { t.q = Q.sorteia(s.banco, s.par.nq, Math.random, u.evitar[id]); t.i = 0; t.certas = 0; t.fb = null; t.fase = 'quiz'; }
    else if (s.tipo === 'troca') t.fase = 'troca-ini';
    else if (s.tipo === 'ritmo') { t.fase = 'rit-ini'; t.fones = false; }
    else t.fase = 'auto';
  }

  /* ---------- telas ---------- */
  function tela() {
    const t = T(); if (!t) return ''; const s = cat.get(t.id);
    const cab = `<h2>Teste: ${esc(s.t)}</h2>`;
    if (t.fase === 'res') return cab + resultado(t);
    if (t.fase === 'quiz') return cab + quiz(t, s);
    if (t.fase === 'troca-ini' || t.fase === 'troca-run') return cab + troca(t, s);
    if (t.fase === 'rit-ini' || t.fase === 'rit-run') return cab + ritmo(t, s);
    return cab + auto(t, s);
  }
  const honesto = s => s.tipo === 'quiz' ? '' : '<div class="m">Esta parte depende da sua sinceridade: o app não vê os seus dedos. Por isso a habilidade só fica firme com duas tentativas em momentos diferentes e um reteste depois.</div>';
  function diag(q) { if (!q.ch) return ''; let h = chord(q.ch); if (q.semNome) h = h.replace(/<b>[^<]*<\/b>/, '').replace(/aria-label="[^"]*"/, 'aria-label="diagrama de acorde"'); return `<div class="r" style="justify-content:center">${h}</div>`; }
  function quiz(t, s) {
    if (t.i >= t.q.length) return '';
    const q = t.q[t.i], n = t.q.length;
    return `<div class="m">Pergunta ${t.i + 1} de ${n}</div><progress max="${n}" value="${t.i}"></progress><div class="c"><b>${nl(q.q)}</b>${diag(q)}</div><div class="r" style="flex-direction:column;align-items:stretch" role="group" aria-label="Opções">${q.o.map((o, k) => `<button data-asc="qr:${k}" ${t.fb ? 'disabled' : ''}>${t.fb ? (k === q.a ? '✓ ' : k === t.fb.k ? '✗ ' : '') : ''}${esc(o)}</button>`).join('')}</div>${t.fb ? `<div class="c" role="status">${t.fb.ok ? '<b>Certo.</b>' : '<b>Quase.</b> A resposta era: ' + esc(q.o[q.a]) + '.'}</div><button class="p" data-asc="qn">${t.i + 1 >= n ? 'Ver resultado' : 'Próxima pergunta'}</button>` : ''}`;
  }
  function auto(t, s) {
    t.medCrit_ = t.medCrit_ || {};
    const falta = s.crit.filter(c => !(c.id in t.medCrit_) && t.resp[c.id] === undefined).length, prat = N.pratFalta(A(), s.id);
    let mic = '';
    if (s.tipo === 'acorde') mic = `<div class="c"><b>Conferir com o microfone (opcional)</b><div class="m">O app escuta uma corda de cada vez e confere se a altura da nota está certa. Isso ajuda a achar corda abafada. Não vê seus dedos nem garante o acorde inteiro.</div><div class="r"><button data-asc="mic:cordas">Ouvir corda por corda</button></div></div>`;
    else if (s.tipo === 'nota') mic = `<div class="c"><b>Conferir com o microfone</b><div class="m">O app pede 3 notas, uma de cada vez, e confere a altura e se a nota se sustenta.</div><div class="r"><button data-asc="mic:nota">Começar</button></div></div>`;
    else if (s.tipo === 'afinar') mic = `<div class="c"><b>Conferir as 6 cordas</b><div class="m">Toque cada corda solta quando o app pedir.</div><div class="r"><button data-asc="mic:afinar">Começar</button></div></div>`;
    const lista = s.crit.map(c => t.medCrit_[c.id] !== undefined ? `<div class="c"><b>${esc(c.t)}</b><div class="m" role="status">${t.medCrit_[c.id] ? '✓ O app ouviu e confirmou.' : '✗ O app ouviu e ainda não está bom.'}</div></div>` : `<div class="c"><b>${esc(perg(c))}</b>${SN(c.id, t.resp[c.id])}</div>`).join('');
    return `<div id="micmsg" role="status" class="m"></div>${mic}${t.medDet ? `<div class="c">${t.medDet}</div>` : ''}${lista}${honesto(s)}${prat ? `<div class="c">Antes de registrar, pratique mais ${Math.ceil(prat / 60)} min na aula. Treinar primeiro é parte do aprendizado.</div>` : ''}<div class="r"><button class="p" data-asc="reg" ${falta || prat ? 'disabled' : ''}>Registrar resultado</button><button data-asc="aula">Voltar à aula</button></div>`;
  }
  /* ---------- troca de acordes ---------- */
  function troca(t, s) {
    const e = N.estrategia(A(), s.id), seq = s.troca.seq || [s.troca.a, s.troca.b];
    if (t.fase === 'troca-ini') return `<div class="c"><b>Como funciona</b><ol><li>Fique com o violão pronto e a mão esquerda no primeiro acorde.</li><li>Durante 1 minuto, troque de acorde o mais limpo que puder.</li><li>A cada troca, toque "Troca limpa" ou "Troca com problema". Seja sincero: o objetivo é aprender.</li></ol><div class="m">O app mede o ritmo e as paradas pelos seus toques. Meta: ${s.troca.meta} trocas limpas. Velocidade sozinha não vale: o som precisa estar limpo.</div></div><div class="c"><b>Sugestão agora</b><div>${esc(e.texto)}</div><label class="k"><input type="checkbox" style="width:auto" data-asc="tmet" ${t.met === undefined ? (e.met ? 'checked' : '') : (t.met ? 'checked' : '')}> Usar o metrônomo${e.bpm ? ' em ' + e.bpm + ' BPM' : ''}</label></div><div class="r"><button class="p" data-asc="tini">Começar (1 minuto)</button><button data-asc="aula">Voltar à aula</button></div>`;
    return `<div class="c" style="text-align:center"><div class="m">Tempo: <b id="trt">${Math.max(0, 60 - Math.floor((Date.now() - t.t0) / 1000))}</b>s · Trocas limpas: <b id="trn">${t.taps.filter(x => x.ok).length}</b></div><div class="m">Agora toque:</div><div class="now" id="trc">${chord(seq[t.alvo % seq.length])}</div></div><div class="r"><button class="p" data-asc="tok" style="flex:1;padding:18px">Troca limpa</button><button data-asc="trm" style="flex:1;padding:18px">Troca com problema</button></div><div class="r"><button data-asc="tfim">Parar agora</button></div>`;
  }
  function iniciaTroca() {
    const t = T(), s = cat.get(t.id), e = N.estrategia(A(), s.id), seq = s.troca.seq || [s.troca.a, s.troca.b];
    t.fase = 'troca-run'; t.t0 = Date.now(); t.taps = []; t.alvo = 0; t.bpm = e.bpm || null;
    if (document.querySelector('[data-asc="tmet"]') ? document.querySelector('[data-asc="tmet"]').checked : e.met) { pat = null; if (t.bpm) S.bpm = t.bpm; metStart(); }
    ctx(); redesenha();
    t.id2 = setInterval(() => { const el = document.getElementById('trt'); const r = 60 - Math.floor((Date.now() - t.t0) / 1000); if (el) el.textContent = Math.max(0, r); if (r <= 0) fimTroca(); }, 250);
  }
  function toque(ok) { const t = T(); if (!t || t.fase !== 'troca-run') return; const s = cat.get(t.id), seq = s.troca.seq || [s.troca.a, s.troca.b]; t.taps.push({ t: Date.now() - t.t0, ok }); t.alvo++; const c = document.getElementById('trc'), n = document.getElementById('trn'); if (c) c.innerHTML = chord(seq[t.alvo % seq.length]); if (n) n.textContent = t.taps.filter(x => x.ok).length; }
  function fimTroca() {
    const t = T(); if (!t || t.fase !== 'troca-run') return; clearInterval(t.id2); metStop();
    const s = cat.get(t.id), r = t.r = Au.avaliaTrocas(t.taps, s.troca.meta, 60000); t.fase = 'troca-res'; t.resp = {}; t.medCrit_ = r.crit;
    const el = painel(); if (el) el.innerHTML = `<h2>Teste: ${esc(s.t)}</h2>` + trocaRes(t, s);
  }
  function trocaRes(t, s) {
    const r = t.r, cs = ['limpeza', 'continuidade', 'regularidade'].map(id => { const c = s.crit.find(x => x.id === id); return `<li>${r.crit[id] ? '✓' : '✗'} ${esc(c.t)}</li>`; }).join('');
    const f = s.crit.find(c => c.id === 'formacao');
    return `<div class="c" role="status"><b>${r.limpas} trocas limpas de ${r.total}</b><ul>${cs}</ul>${r.texto.map(x => `<div class="m">${esc(x)}</div>`).join('')}</div><div class="c"><b>${esc(f.q)}</b>${SN('formacao', t.resp.formacao)}</div>${honesto(s)}<div class="r"><button class="p" data-asc="reg" ${t.resp.formacao === undefined ? 'disabled' : ''}>Registrar resultado</button><button data-asc="tneu">Refazer o teste</button></div>`;
  }
  /* ---------- ritmo ---------- */
  function ritmo(t, s) {
    const e = N.estrategia(A(), s.id), bpm = t.bpm || e.bpm || s.rit.bpm, clap = s.rit.clap;
    if (t.fase === 'rit-run') return `<div class="c" style="text-align:center"><div class="big" id="rbeat" aria-live="off">·</div><div id="rmsg" class="m" role="status">Silêncio por um instante...</div></div><div class="r"><button data-asc="rfim">Cancelar</button></div>`;
    const P = D.pm(s.rit.pat);
    return `<div class="c"><b>${clap ? 'Palmas' : 'Batida'}: ${esc(s.rit.pat)}</b><div class="m">Andamento: ${bpm} BPM. Contagem: ${esc(P.lab.join(' '))}.</div>${beat(s.rit.pat)}<div class="m">${esc(e.texto)}</div></div>
<div class="c"><b>Medir com o microfone (recomendado)</b><ol><li>Fique em lugar silencioso, com o violão perto do aparelho.</li><li>O app escuta um instante de silêncio e faz uma contagem de 4 tempos.</li><li>${clap ? 'Bata palmas' : 'Toque a batida'} por ${s.rit.bars} compassos, sem parar. O primeiro compasso é de adaptação.</li></ol><div class="m">O áudio é analisado só no aparelho. Nada é gravado, guardado ou enviado: o app só marca em que instante cada toque aconteceu e descarta tudo ao terminar. O app não sabe dizer se o acorde está certo.</div><label class="k"><input type="checkbox" style="width:auto" data-asc="rfones" ${t.fones ? 'checked' : ''}> Estou com fones de ouvido (o clique continua durante o teste)</label><div class="m">Sem fones, o clique para depois da contagem para não atrapalhar o microfone. Acompanhe pela contagem na tela.</div><div class="r"><button class="p" data-asc="rmic">Começar o teste</button></div></div>
<div class="c"><b>Sem microfone? Avaliar sozinho</b><div class="m">Você responde às perguntas com sinceridade. Vale como tentativa, mas o app não consegue confirmar.</div><div class="r"><button data-asc="rsolo">Avaliar sozinho</button><button data-asc="aula">Voltar à aula</button></div></div>`;
  }
  async function iniciaRitmo() {
    const t = T(), s = cat.get(t.id), e = N.estrategia(A(), s.id), bpm = t.bpm = e.bpm || s.rit.bpm, P = D.pm(s.rit.pat), beatMs = 60000 / bpm, barMs = P.n * P.dt * 1000 / bpm, bars = s.rit.bars;
    t.fones = !!(document.querySelector('[data-asc="rfones"]') || {}).checked;
    let m; try { m = await Au.abre(ctx()); } catch (err) { redesenha(); const el = document.getElementById('micmsg') || painel(); if (el) el.insertAdjacentHTML('afterbegin', `<div class="c" role="alert">${esc(Au.erroMic(err))} Você pode avaliar sozinho.</div>`); return; }
    t.fase = 'rit-run'; t.frames = []; redesenha();
    const t0 = performance.now(); Au.quadros(m, f => t.frames.push({ t: f.t, r: f.r }));
    const msg = x => { const el = document.getElementById('rmsg'); if (el) el.textContent = x; }, bt = x => { const el = document.getElementById('rbeat'); if (el) el.textContent = x; };
    const sons = t.fones; if (sons) { pat = null; S.bpm = bpm; }
    t.to = [];
    const at = (ms, f) => t.to.push(setTimeout(f, ms));
    at(900, () => { msg('Contagem...'); if (sons) metStart(); for (let i = 0; i < 4; i++) at(i * beatMs, () => { bt(String(i + 1)); if (!sons) { const a = ctx(); tone(i ? 660 : 880, a.currentTime, .06, .4); } }); });
    const ini = 900 + 4 * beatMs; t.ini = t0 + ini;
    for (let b = 0; b < bars; b++) at(ini + b * barMs, () => msg('Toque! Compasso ' + (b + 1) + ' de ' + bars + (b === 0 ? ' (adaptação)' : '')));
    const bpb = P.n * P.dt / 60; for (let k = 0; k < bars * bpb; k++) at(ini + k * beatMs, () => bt(String(k % bpb + 1)));
    at(ini + bars * barMs + 250, () => fimRitmo(s, barMs, bars));
  }
  function limpaRit() { const t = T(); if (t && t.to) t.to.forEach(clearTimeout); if (t) t.frames = null; metStop(); Au.para(); }
  function fimRitmo(s, barMs, bars) {
    const t = T(); if (!t || t.fase !== 'rit-run') return; limpaRit();
    const { ons } = Au.onsets(t.frames, { calibMs: 700, minGap: Math.min(110, 0.6 * D.pm(s.rit.pat).dt * 1000 / t.bpm) }); t.frames = null;
    const r = t.r = Au.avaliaRitmo({ onsets: ons.map(o => o.t), bpm: t.bpm, pat: s.rit.pat, t0: t.ini + barMs, bars: bars - 1 });
    t.resp = {}; t.medCrit_ = {};
    if (r.inconclusivo) { t.fase = 'rit-ini'; redesenha(); const el = document.getElementById('tp'); el.insertAdjacentHTML('afterbegin', `<div class="c" role="alert"><b>Não deu para medir.</b> ${esc(r.motivo)}</div>`); return; }
    t.medCrit_ = r.crit; t.fase = 'rit-res'; redesenha();
  }
  const ritRes = (t, s) => {
    const r = t.r, med = s.crit.filter(c => c.id in r.crit), outros = s.crit.filter(c => !(c.id in r.crit)), falta = outros.filter(c => t.resp[c.id] === undefined).length;
    return `<div class="c" role="status"><b>O que o app ouviu (${r.n} toques)</b><ul>${med.map(c => `<li>${r.crit[c.id] ? '✓' : '✗'} ${esc(c.t)}</li>`).join('')}</ul>${r.texto.map(x => `<div class="m">${esc(x)}</div>`).join('')}</div>${outros.map(c => `<div class="c"><b>${esc(perg(c))}</b>${SN(c.id, t.resp[c.id])}</div>`).join('')}${honesto(s)}<div class="r"><button class="p" data-asc="reg" ${falta ? 'disabled' : ''}>Registrar resultado</button><button data-asc="rneu">Refazer</button></div>`;
  };
  /* ---------- escuta de notas (uma corda de cada vez) ---------- */
  let MIC = null;
  function escuta(alvo, tol, tmax, passo) {
    return new Promise(res => { const at = MIC; if (!at) return res({ ouviu: false, ok: false }); const lista = []; let run = 0, melhor = 0, ouviu = false, ult = 0; const fim = performance.now() + tmax;
      Au.quadros(at, f => { if (f.t - ult < 90) return; ult = f.t; const hzv = pitch(f.buf, f.sr); if (hzv) { ouviu = true; const c = Au.centsDe(hzv, alvo); lista.push(c); run = Math.abs(c) <= tol ? run + 1 : 0; melhor = Math.max(melhor, run); if (passo) passo(c); }
        if (Au.estavel(lista, tol, 4) && melhor >= 4) { cancelAnimationFrame(at.raf); res({ ouviu: true, ok: true, run: melhor, cents: lista[lista.length - 1] }); } else if (f.t > fim) { cancelAnimationFrame(at.raf); res({ ouviu, ok: false, run: melhor, cents: lista.length ? lista[lista.length - 1] : null }); } }); });
  }
  const msg = x => { const el = document.getElementById('micmsg'); if (el) el.textContent = x; };
  async function abreMic() { try { MIC = await Au.abre(ctx()); return true; } catch (err) { msg(Au.erroMic(err) + ' Responda às perguntas abaixo.'); return false; } }
  async function sequencia(itens, tol, tmax) {
    if (!await abreMic()) return null; const out = [];
    for (const it of itens) { msg('Toque ' + it.nome + '... (ouvindo)'); const r = await escuta(it.hz, tol, tmax); if (!T() || T().fase === 'res') { Au.para(); return null; } out.push(Object.assign({}, it, r)); await new Promise(z => setTimeout(z, 500)); cancelAnimationFrame(MIC.raf); }
    Au.para(); MIC = null; return out;
  }
  async function micCordas() {
    const t = T(), s = cat.get(t.id), f = D.CH[s.ac];
    const todas = [...f].map((c, i) => c === 'x' ? null : { corda: 6 - i, nome: 'a ' + (6 - i) + 'ª corda sozinha (as outras ficam em silêncio)', hz: D.hz(D.MIDI[i] + +c) }).filter(Boolean), medivel = todas.filter(x => x.hz <= 395);
    if (medivel.length < 3) { msg('Este acorde tem poucas cordas que o microfone consegue medir. Responda às perguntas.'); return; }
    const out = await sequencia(medivel, 50, 7000); if (!out) return;
    if (!out.some(x => x.ouviu)) { msg('Não consegui ouvir nada. Chegue o violão mais perto do aparelho e tente de novo, ou responda às perguntas.'); return; }
    const ok = out.every(x => x.ok); t.medCrit_ = Object.assign(t.medCrit_ || {}, { cordas: ok }); t.med.cordas = out.map(x => ({ c: x.corda, ok: x.ok }));
    t.medDet = '<b>Corda por corda</b><ul>' + out.map(x => `<li>${x.ok ? '✓' : '✗'} ${x.corda}ª corda ${x.ok ? 'soou na altura certa' : x.ouviu ? 'soou fora da altura esperada (abafada, chiando ou desafinada)' : 'não foi ouvida'}</li>`).join('') + '</ul>' + (medivel.length < todas.length ? '<div class="m">As cordas mais agudas não podem ser medidas pelo microfone.</div>' : '') + (ok ? '' : '<div class="m">Se o violão estiver desafinado, afine primeiro e tente de novo.</div>');
    msg(''); redesenha();
  }
  async function micNota() {
    const t = T(), s = cat.get(t.id), alvos = s.alvos.slice().sort(() => Math.random() - .5).slice(0, 3).map(([c, f]) => ({ corda: c, f, nome: 'a ' + c + 'ª corda, casa ' + f, hz: D.hz(D.MIDI[6 - c] + f) }));
    const out = await sequencia(alvos, 50, 8000); if (!out) return;
    if (!out.some(x => x.ouviu)) { msg('Não consegui ouvir. Chegue mais perto do aparelho e tente de novo, ou responda às perguntas.'); return; }
    t.medCrit_ = Object.assign(t.medCrit_ || {}, { afinada: out.every(x => x.ouviu && Math.abs(x.cents) <= 50), firme: out.every(x => x.run >= 5) });
    t.medDet = '<b>Notas</b><ul>' + out.map(x => `<li>${x.ok ? '✓' : '✗'} ${x.nome}: ${x.ok ? 'soou firme na altura certa' : x.ouviu ? 'soou fora da altura ou não se sustentou' : 'não ouvi'}</li>`).join('') + '</ul>'; msg(''); redesenha();
  }
  async function micAfinar() {
    const t = T(), STR = [['6ª', 82.41], ['5ª', 110], ['4ª', 146.83], ['3ª', 196], ['2ª', 246.94], ['1ª', 329.63]];
    const out = await sequencia(STR.map(([n, h]) => ({ nome: 'a ' + n + ' corda solta', hz: h, corda: n })), 12, 9000); if (!out) return;
    if (!out.some(x => x.ouviu)) { msg('Não consegui ouvir. Use o afinador e responda às perguntas.'); return; }
    t.medCrit_ = Object.assign(t.medCrit_ || {}, { afinadas: out.every(x => x.ok) });
    t.medDet = '<b>Afinação</b><ul>' + out.map(x => `<li>${x.ok ? '✓' : '✗'} ${x.corda} corda ${x.ok ? 'afinada' : x.ouviu ? 'ainda desafinada (use o afinador)' : 'não ouvida'}</li>`).join('') + '</ul>'; msg(''); redesenha();
  }
  /* ---------- registro e resultado ---------- */
  function registra() {
    const t = T(), s = cat.get(t.id), crit = {};
    s.crit.forEach(c => { crit[c.id] = (t.medCrit_ && c.id in t.medCrit_) ? !!t.medCrit_[c.id] : t.resp[c.id] === true; });
    return fecha(t, s, s.crit.every(c => crit[c.id]), crit, { medido: !!(t.medCrit_ && Object.keys(t.medCrit_).length), ...(t.r ? t.r.med : {}) }, t.bpm);
  }
  function fecha(t, s, ok, crit, med, bpm) {
    const A0 = A(), r = N.tentativa(A0, s.id, { ok, crit, med, bpm, auto: !(med && med.medido) }); N.salvar(localStorage, A0);
    if (s.tipo === 'quiz') (U().evitar[s.id] = t.q.map(q => q.q + (q.ch || ''))); 
    const depois = lib(); t.res = { ok, contou: r.contou, nota: r.nota, falta: r.falta, estado: r.estado, crit: s.crit.map(c => ({ c, ok: crit[c.id] })), liberou: [...depois].filter(x => !t.antes.has(x)), est: N.estrategia(A0, s.id), n: A0.hab[s.id].ok };
    t.fase = 'res'; if (ASC.tela) ASC.tela.fimTeste(s.id, ok); redesenha();
  }
  function resultado(t) {
    const s = cat.get(t.id), r = t.res, falhas = r.crit.filter(x => !x.ok);
    let h = '';
    if (r.ok && r.contou) h = `<div class="c" role="status"><b>Muito bem.</b> Esta tentativa vale: ${r.n} de ${s.par.n}.${r.estado === 'consolidacao' ? ' A habilidade já libera as próximas etapas. Falta um reteste daqui a algumas horas para ela ficar "Dominada".' : r.estado === 'dominada' ? ' Habilidade dominada. Ela volta para revisão mais tarde, só para garantir que você não esqueça.' : ' Falta mais uma tentativa em outro momento.'}</div>`;
    else if (r.ok) h = `<div class="c" role="status"><b>Você passou.</b> Para valer como tentativa nova, pratique mais um pouco e teste de novo em ${Math.ceil(r.falta / 60000)} min. Isso evita acertar por sorte.</div>`;
    else h = `<div class="c" role="status"><b>Você está melhorando.</b> Vamos trabalhar ${falhas.map(x => esc(x.c.t.replace(/\.$/, '').toLowerCase())).join('; ')} antes de tentar novamente.</div>${falhas.map(x => `<div class="c"><b>${esc(x.c.t)}</b><div class="m">Por que acontece: ${esc(x.c.pq)}.</div><div>${esc(x.c.fix)}</div></div>`).join('')}<div class="c"><b>Mudança de estratégia</b><div>${esc(r.est.texto)}</div></div>`;
    const prox = r.liberou.length ? `<div class="c"><b>Liberou:</b> ${r.liberou.slice(0, 4).map(i => esc(cat.get(i).t)).join(', ')}${r.liberou.length > 4 ? '...' : ''}</div>` : '';
    return `${h}${prox}<div class="r"><button class="p" data-asc="trilha">Voltar à trilha</button><button data-asc="abre:${s.id}">Rever a aula</button>${r.ok ? '<button data-asc="prox">Próxima habilidade</button>' : '<button data-asc="teste">Tentar de novo depois</button>'}</div>`;
  }

  /* ---------- cliques ---------- */
  function acao(p, b) {
    const t = T(), v = p[0];
    if (v === 'qr') { if (t.fb) return true; const q = t.q[t.i], k = +p[1], ok = k === q.a; if (ok) t.certas++; t.fb = { k, ok }; redesenha(); return true; }
    if (v === 'qn') { t.i++; t.fb = null; if (t.i >= t.q.length) { const s = cat.get(t.id), ok = t.certas >= s.par.min; fecha(t, s, ok, { acerto: ok }, { medido: true, acertos: t.certas, de: t.q.length }); } else redesenha(); return true; }
    if (v === 'sn') { t.resp[p[1]] = p[2] === '1'; if (t.fase === 'troca-res') document.getElementById('tp').innerHTML = `<h2>Teste: ${esc(cat.get(t.id).t)}</h2>` + trocaRes(t, cat.get(t.id)); else if (t.fase === 'rit-res') document.getElementById('tp').innerHTML = `<h2>Teste: ${esc(cat.get(t.id).t)}</h2>` + ritRes(t, cat.get(t.id)); else redesenha(); return true; }
    if (v === 'reg') { registra(); return true; }
    if (v === 'mic') { ({ cordas: micCordas, nota: micNota, afinar: micAfinar })[p[1]](); return true; }
    if (v === 'tini') { iniciaTroca(); return true; } if (v === 'tok') { toque(true); return true; } if (v === 'trm') { toque(false); return true; } if (v === 'tfim') { fimTroca(); return true; }
    if (v === 'tneu') { t.fase = 'troca-ini'; redesenha(); return true; }
    if (v === 'tmet') { t.met = b.checked; return true; }
    if (v === 'rfones') { t.fones = b.checked; return true; }
    if (v === 'rmic') { iniciaRitmo(); return true; } if (v === 'rfim') { limpaRit(); t.fase = 'rit-ini'; redesenha(); return true; }
    if (v === 'rsolo') { t.fase = 'auto'; t.medCrit_ = {}; redesenha(); return true; } if (v === 'rneu') { t.fase = 'rit-ini'; redesenha(); return true; }
    return false;
  }
  /* o painel usa a fase para escolher a tela certa também nas fases de resultado de troca e ritmo */
  const telaFase = () => { const t = T(), s = cat.get(t.id); if (t.fase === 'troca-res') return `<h2>Teste: ${esc(s.t)}</h2>` + trocaRes(t, s); if (t.fase === 'rit-res') return `<h2>Teste: ${esc(s.t)}</h2>` + ritRes(t, s); return tela(); };
  const sair = () => { const t = T(); if (t) { clearInterval(t.id2); if (t.to) t.to.forEach(clearTimeout); t.frames = null; if (t.fase === 'rit-run') t.fase = 'rit-ini'; if (t.fase === 'troca-run') t.fase = 'troca-ini'; } try { metStop(); } catch (e) { /* ok */ } Au.para(); MIC = null; };
  ASC.teste = { inicia, tela: telaFase, acao, sair };
  if (typeof module !== 'undefined') module.exports = ASC;
})(typeof window !== 'undefined' ? window : globalThis);
