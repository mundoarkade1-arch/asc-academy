/* Teste de interface (precisa do jsdom; roda na minha máquina, não no CI): abre o index.html, navega por todas as telas e clica nos botões. */
const { JSDOM, VirtualConsole } = (() => { try { return require('jsdom'); } catch (e) { return require('/tmp/jd/node_modules/jsdom'); } })(); const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '../web'); const erros = [];
const vc = new VirtualConsole(); vc.on('jsdomError', e => erros.push('jsdomError ' + (e.detail && e.detail.stack || e.message).split('\n').slice(0, 3).join(' | ')));
const html = fs.readFileSync(raiz + '/index.html', 'utf8');
const ctxFalso = function () { const no = () => ({ gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, frequency: {}, Q: {}, connect() { return this; }, disconnect() {}, start() {}, stop() {}, type: '' }); return { currentTime: 0, sampleRate: 44100, resume() {}, destination: {}, createGain: no, createOscillator: no, createBiquadFilter: no, createBufferSource: no, createBuffer() { return { getChannelData() { return new Float32Array(10); } }; }, createAnalyser: no, createMediaStreamSource: no }; };
const srv = require('http').createServer((q, r) => { const f = path.join(raiz, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(d); }); }).listen(0, () => JSDOM.fromURL('http://localhost:' + srv.address().port + '/', { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc, beforeParse(win) { win.AudioContext = ctxFalso; win.scrollTo = () => {}; } }).then(dom => { dom.window.addEventListener('load', () => setTimeout(() => rodar(dom), 50)); }));
function rodar(dom) {
const w = dom.window;
if (erros.length) { console.log('ERROS NA INICIALIZAÇÃO:\n' + erros.join('\n')); process.exit(1); }
const doc = w.document, app = () => doc.querySelector('#app').innerHTML;
const clica = sel => { const b = doc.querySelector(sel); if (!b) { erros.push('botão não achado: ' + sel); return false; } b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); return true; };
const tela = (nome, pred) => { const h = app(); if (!pred(h)) erros.push('tela "' + nome + '" sem o esperado'); if (/undefined|NaN|\[object/.test(doc.querySelector('#app').textContent)) erros.push('tela "' + nome + '" mostra undefined/NaN: ' + doc.querySelector('#app').textContent.match(/.{30}(undefined|NaN|\[object).{20}/)); };
const abre = id => { w.ASC.tela.abre(id); };
const ir = t => clica('[data-tab="' + t + '"]');
tela('início', h => h.includes('Continuar aprendendo') && h.includes('Seu professor recomenda'));
for (const t of ['trilha', 'hoje', 'musicas', 'tocar', 'treinos', 'capa']) { if (ir(t)) tela(t, h => h.length > 200); }
ir('trilha'); tela('trilha', h => h.includes('Nível 0') && h.includes('Conquistas'));
abre('n0.partes'); tela('aula partes', h => h.includes('Como fazer') && h.includes('<svg') && h.includes('Pronto para testar'));
clica('[data-asc="fala"]');
// testa todos os quizzes: responde tudo certo
const A = w.ASC, T = Date.now();
const faz = id => { abre(id); const s = A.cat.get(id); A.A.hab[id] = A.A.hab[id] || A.nucleo.reg(A.A, id); A.A.hab[id].prat = 9999; if (!clica('[data-asc="teste"]')) return; };
w.eval('ASC.U.pr.on=false');
A.A.hab = {}; faz('n0.partes'); tela('teste quiz', h => h.includes('Pergunta 1 de 6'));
for (let i = 0; i < 6; i++) { const q = A.U.t.q[A.U.t.i]; clica('[data-asc="qr:' + q.a + '"]'); clica('[data-asc="qn"]'); }
tela('resultado quiz', h => h.includes('Muito bem') || h.includes('passou'));
if (A.nucleo.status(A.A, 'n0.partes') !== 'aprendizagem') erros.push('quiz certo não registrou tentativa: ' + A.nucleo.status(A.A, 'n0.partes'));
// auto: postura
w.eval("ASC.nucleo.reg(ASC.A,'n0.partes').ok=2");
abre('n0.postura'); tela('aula postura', h => h.includes('Faça agora'));
w.eval("ASC.A.hab['n0.postura'].prat=999"); abre('n0.postura'); clica('[data-asc="teste"]'); tela('teste auto', h => h.includes('Registrar resultado') && h.includes('sinceridade'));
doc.querySelectorAll('[data-asc^="sn:"][data-asc$=":1"]').forEach(b => b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })));
clica('[data-asc="reg"]'); tela('resultado auto', h => h.includes('Muito bem') || h.includes('passou') || h.includes('melhorando'));
// acorde, troca, ritmo: só abrir as telas e o teste
w.eval("for(const s of ASC.cat.SK){const h=ASC.nucleo.reg(ASC.A,s.id);h.ok=2;h.prat=9999}");
for (const id of ['n1.Em', 'n1.limpar', 'n2.Em-Am', 'n2.comb', 'n3.pulso', 'n3.b1', 'n5.b5', 'n5.penta', 'n6.F', 'n6.Fp', 'n5.blues', 'n4.dois', 'n6.movel', 'n0.afinar', 'n0.nota', 'n0.postura']) {
  w.eval("for(const s of ASC.cat.SK){const h=ASC.nucleo.reg(ASC.A,s.id);h.ok=2;h.prat=9999;h.revisar=false;h.dom=false}");
  abre(id); tela('aula ' + id, h => h.includes('Como saber se está correto') && h.includes('Se estiver difícil'));
  w.eval("ASC.A.hab['" + id + "'].ok=0;ASC.A.hab['" + id + "'].prat=9999;ASC.A.hab['" + id + "'].dom=false"); abre(id); clica('[data-asc="teste"]');
  tela('teste ' + id, h => /Teste:/.test(h));
}
// troca: executa um minuto simulado
w.eval("for(const s of ASC.cat.SK){const h=ASC.nucleo.reg(ASC.A,s.id);h.ok=2;h.prat=9999;h.revisar=false}");
w.eval("ASC.A.hab['n2.Em-Am'].ok=0");
abre('n2.Em-Am'); clica('[data-asc="teste"]'); clica('[data-asc="tini"]'); for (let i = 0; i < 12; i++) { clica('[data-asc="tok"]'); }
A.U.t.taps.forEach((x, i) => { x.t = 2000 + i * 4500; }); clica('[data-asc="tfim"]'); tela('resultado troca', h => h.includes('trocas limpas') && h.includes('Registrar'));
clica('[data-asc="sn:formacao:1"]'); clica('[data-asc="reg"]'); tela('resultado troca registrado', h => h.includes('Muito bem') || h.includes('passou') || h.includes('melhorando'));
// ritmo: avaliar sozinho
w.eval("for(const s of ASC.cat.SK){const h=ASC.nucleo.reg(ASC.A,s.id);h.ok=2;h.prat=9999;h.revisar=false}");
w.eval("ASC.A.hab['n3.b1'].ok=0");
abre('n3.b1'); clica('[data-asc="teste"]'); tela('ritmo ini', h => h.includes('Medir com o microfone') && h.includes('Nada é gravado'));
clica('[data-asc="rsolo"]'); tela('ritmo solo', h => h.includes('Registrar resultado'));
// professor, prática livre, rotina
w.eval("tab='prof';render()"); tela('professor', h => h.includes('Seu professor recomenda') && h.includes('Revisões pendentes'));
ir('treinos'); tela('treinos', h => h.includes('Exercícios por habilidade') && h.includes('Prática livre'));
for (const k of ['memoria', 'cifra', 'tab', 'nota']) { clica('[data-asc="livre:' + k + '"]'); tela('livre ' + k, h => h.includes('Pergunta 1 de 6')); for (let i = 0; i < 6; i++) { clica('[data-asc="lr:' + A.U.livre.q[A.U.livre.i].a + '"]'); clica('[data-asc="ln"]'); } tela('livre fim ' + k, h => h.includes('6 de 6')); ir('treinos'); }
ir('hoje'); tela('aula do dia', h => h.includes('Roteiro de hoje') && h.includes('Iniciar aula'));
clica('[data-a="go"]'); tela('aula rodando', h => h.includes('Por que este exercício') && h.includes('Etapa 1 de'));
for (let k = 0; k < 8; k++) { w.eval('les&&!les.done&&step(les.i+1)'); }
tela('aula fim', h => true);
w.eval('les=null'); ir('hoje'); for (const d of [10, 15, 20, 30, 45]) { clica('[data-dur="' + d + '"]'); tela('dur ' + d, h => h.includes('Roteiro de hoje')); }
// músicas
ir('musicas'); tela('músicas', h => h.includes('Pelo meu nível') && h.includes('você já pode tocar') || h.includes('faltam'));
clica('[data-asc="mf:3"]'); tela('filtro 3', h => h.length > 100); clica('[data-asc="mf:3"]');
clica('[data-song]'); tela('música aberta', h => h.includes('Esta música e as suas habilidades') && h.includes('Passo a passo da música'));
clica('[data-asc="mreg:0:1"]'); clica('[data-asc="mreg:1:0"]'); tela('música registrada', h => h.includes('1 vez'));
ir('config'); tela('config', h => h.includes('45 min') && h.includes('habilidades'));
// todas as habilidades: aula e tela de teste
{ const ids = A.cat.SK.map(x => x.id); let n = 0;
  for (const id of ids) { w.eval("for(const s of ASC.cat.SK){const h=ASC.nucleo.reg(ASC.A,s.id);h.ok=2;h.prat=9999;h.revisar=false;h.dom=false}ASC.A.hab['" + id + "'].ok=0"); abre(id);
    const tx = doc.querySelector('#app').textContent; if (/undefined|NaN|\[object|null/.test(tx)) erros.push('aula ' + id + ' mostra lixo: ' + (tx.match(/.{20}(undefined|NaN|\[object|null).{10}/) || [''])[0]);
    ['O que você vai aprender', 'Como fazer', 'Faça agora', 'Como saber se está correto', 'Se estiver difícil', 'Pronto para testar'].forEach(t => { if (!tx.includes(t)) erros.push('aula ' + id + ' sem "' + t + '"'); });
    if (!clica('[data-asc="teste"]')) continue; const tt = doc.querySelector('#app').textContent; if (!tt.includes('Teste:') || /undefined|NaN|\[object/.test(tt)) erros.push('teste ' + id + ' vazio ou com lixo'); n++; }
  console.log('aulas e testes verificados:', n, 'de', ids.length); }
// repertório x curso: toda música da biblioteca é analisada e só pede habilidades que existem
{ const info = w.eval("(()=>{const out=[];for(const x of todas()){const r=ASC.musicas.req(x,ASC.A);const sem=ASC.musicas.sequencia(x).filter((c,i,a)=>a.indexOf(c)===i&&!ASC.cat.acordeHab(c));out.push({n:x.n,habs:r.habs,pts:r.pts,ro:r.rotulo,ac:r.acordes.length,sem,b:x.b})}return JSON.stringify(out)})()"); const L = JSON.parse(info); L.forEach(o => { o.habs.forEach(h => { if (!A.cat.get(h)) erros.push('música "' + o.n + '" pede habilidade inexistente ' + h); }); if (!isFinite(o.pts) || !o.ro) erros.push('dificuldade inválida em ' + o.n); if (!o.ac && o.b !== undefined && !/exerc/i.test(o.n)) { /* sem acordes reconhecidos */ } });
  const sem = {}; L.forEach(o => o.sem.forEach(c => { sem[c] = (sem[c] || 0) + 1; })); console.log('músicas analisadas:', L.length, '| acordes de músicas sem aula própria:', JSON.stringify(sem)); const dist = {}; L.forEach(o => { dist[o.ro] = (dist[o.ro] || 0) + 1; }); console.log('distribuição de dificuldade real:', JSON.stringify(dist)); }
console.log(erros.length ? 'ERROS:\n - ' + erros.join('\n - ') : 'interface ok: todas as telas abriram sem erro');
process.exit(erros.length ? 1 : 0);
}
