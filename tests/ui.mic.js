/* Teste do fluxo do microfone com sinal simulado (precisa do jsdom; roda na minha máquina). */
const { JSDOM, VirtualConsole } = (() => { try { return require('jsdom'); } catch (e) { return require('/tmp/jd/node_modules/jsdom'); } })(); const fs = require('fs'), path = require('path'), http = require('http');
const raiz = path.join(__dirname, '../web'), erros = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => erros.push('jsdomError ' + e.message));
const srv = http.createServer((q, r) => { const f = path.join(raiz, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(d); }); }).listen(0, () => {
  JSDOM.fromURL('http://localhost:' + srv.address().port + '/', { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc, beforeParse(win) {
    const no = () => ({ gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, frequency: {}, Q: {}, connect() { return this; }, disconnect() {}, start() {}, stop() {}, type: '' });
    win.SIG = null;
    win.AudioContext = function () { return { currentTime: 0, sampleRate: 44100, resume() {}, destination: {}, createGain: no, createOscillator: no, createBiquadFilter: no, createBufferSource: no, createBuffer() { return { getChannelData() { return new Float32Array(10); } }; }, createAnalyser() { return { fftSize: 2048, getFloatTimeDomainData(b) { win.SIG && win.SIG(b); } }; }, createMediaStreamSource() { return { connect() {}, disconnect() {} }; } }; };
    win.navigator.mediaDevices = { getUserMedia: async () => ({ getTracks: () => [{ stop() { win.__micOff = (win.__micOff || 0) + 1; } }] }) };
    win.scrollTo = () => {};
  } }).then(dom => dom.window.addEventListener('load', () => setTimeout(() => rodar(dom).then(fim), 50)));
});
const fim = () => { console.log(erros.length ? 'ERROS:\n - ' + erros.join('\n - ') : 'microfone ok: ritmo e afinação funcionaram de ponta a ponta com sinal simulado'); process.exit(erros.length ? 1 : 0); };
const espera = ms => new Promise(r => setTimeout(r, ms));
async function rodar(dom) {
  const w = dom.window, doc = w.document, A = w.ASC, painel = () => (doc.getElementById('tp') || { innerHTML: '' }).innerHTML;
  const clica = sel => { const b = doc.querySelector(sel); if (!b) { erros.push('botão não achado ' + sel); return false; } b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); return true; };
  w.eval("for(const s of ASC.cat.SK){const h=ASC.nucleo.reg(ASC.A,s.id);h.ok=2;h.prat=9999}");
  /* ---- ritmo: palmas em todas as colcheias a 150 BPM, com 60 ms de latência de microfone ---- */
  w.eval("ASC.A.hab['n3.contar'].ok=0;ASC.A.hab['n3.contar'].bpm=150;ASC.cat.get('n3.contar').rit.bars=3");
  A.tela.abre('n3.contar'); clica('[data-asc="teste"]'); if (!painel().includes('Medir com o microfone')) erros.push('tela de ritmo sem microfone');
  const step = 200;
  w.SIG = b => { const t = A.U.t; let a = 0.002 + 0.001 * Math.random(); if (t && t.ini) { const d = w.performance.now() - (t.ini + 60); if (d > -step && ((d % step) + step) % step < 45) a = 0.3; } b.fill(0); for (let i = b.length - 512; i < b.length; i++) b[i] = (i % 2 ? 1 : -1) * a; };
  clica('[data-asc="rmic"]'); await espera(500);
  if (!painel().includes('Silêncio') && !painel().includes('Contagem') && !painel().includes('Toque')) erros.push('ritmo não entrou em gravação: ' + painel().slice(0, 120));
  await espera(9000);
  const p = painel(); if (!p.includes('O que o app ouviu')) erros.push('ritmo sem resultado: ' + p.replace(/<[^>]+>/g, ' ').slice(0, 300));
  else { if (p.includes('✗')) erros.push('ritmo simulado perfeito foi reprovado: ' + p.replace(/<[^>]+>/g, ' ').slice(0, 300)); clica('[data-asc="sn:contagem:1"]'); clica('[data-asc="reg"]'); const r = A.A.hab['n3.contar']; if (!r || !r.tent.length || !r.tent[r.tent.length - 1].ok) erros.push('tentativa de ritmo não registrada como ok'); else if (r.tent[r.tent.length - 1].auto) erros.push('tentativa medida marcada como autoavaliação'); }
  if (!w.__micOff) erros.push('microfone não foi desligado depois do teste de ritmo');
  /* ---- ritmo sem som: deve ser inconclusivo, nunca reprovar com resultado inventado ---- */
  w.eval("ASC.A.hab['n3.contar'].ok=0;ASC.A.hab['n3.contar'].tent=[];ASC.A.hab['n3.contar'].bpm=150"); w.__micOff = 0;
  w.SIG = b => { b.fill(0); for (let i = b.length - 512; i < b.length; i++) b[i] = (i % 2 ? 1 : -1) * 0.002; };
  A.tela.abre('n3.contar'); clica('[data-asc="teste"]'); clica('[data-asc="rmic"]'); await espera(9500);
  if (!painel().includes('Não deu para medir')) erros.push('silêncio total não foi tratado como inconclusivo: ' + painel().replace(/<[^>]+>/g, ' ').slice(0, 200));
  if (A.A.hab['n3.contar'].tent.length) erros.push('silêncio gerou tentativa registrada');
  if (!w.__micOff) erros.push('microfone ligado após teste inconclusivo');
  /* ---- afinação: cada corda solta, com o tom que o app pedir ---- */
  const FREQ = { '6ª': 82.41, '5ª': 110, '4ª': 146.83, '3ª': 196, '2ª': 246.94, '1ª': 329.63 };
  w.eval("ASC.A.hab['n0.afinar'].ok=0;ASC.A.hab['n0.afinar'].tent=[]"); w.__micOff = 0; let fase = 0;
  w.SIG = b => { const m = (doc.getElementById('micmsg') || {}).textContent || '', k = /a (\dª) corda solta/.exec(m); b.fill(0); if (!k) return; const f = FREQ[k[1]] * (k[1] === '3ª' ? 1.004 : 1); for (let i = 0; i < b.length; i++) b[i] = 0.25 * Math.sin(2 * Math.PI * f * i / 44100); };
  A.tela.abre('n0.afinar'); clica('[data-asc="teste"]'); clica('[data-asc="mic:afinar"]'); await espera(12000);
  if (!painel().includes('Afinação')) erros.push('afinação sem resultado: ' + painel().replace(/<[^>]+>/g, ' ').slice(0, 300));
  else if (painel().includes('✗')) erros.push('afinação simulada perfeita foi reprovada: ' + painel().replace(/<[^>]+>/g, ' ').slice(0, 400));
  if (!w.__micOff) erros.push('microfone ligado após afinação');
  /* ---- afinação com corda desafinada (+30 cents): deve reprovar essa corda ---- */
  w.eval("ASC.A.hab['n0.afinar'].tent=[]"); w.__micOff = 0;
  w.SIG = b => { const m = (doc.getElementById('micmsg') || {}).textContent || '', k = /a (\dª) corda solta/.exec(m); b.fill(0); if (!k) return; const f = FREQ[k[1]] * (k[1] === '5ª' ? Math.pow(2, 30 / 1200) : 1); for (let i = 0; i < b.length; i++) b[i] = 0.25 * Math.sin(2 * Math.PI * f * i / 44100); };
  A.tela.abre('n0.afinar'); clica('[data-asc="teste"]'); clica('[data-asc="mic:afinar"]'); await espera(20000);
  const q = painel(); if (!/✗ 5ª corda ainda desafinada/.test(q.replace(/<[^>]+>/g, ''))) erros.push('corda desafinada não foi apontada: ' + q.replace(/<[^>]+>/g, ' ').slice(0, 400));
}
