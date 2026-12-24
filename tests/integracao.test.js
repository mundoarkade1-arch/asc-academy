const fs = require('fs'), path = require('path'); const raiz = path.join(__dirname, '..');
['dados', 'quiz', 'catalogo', 'nucleo', 'musicas'].forEach(m => require('../web/js/' + m + '.js'));
const idx = fs.readFileSync(raiz + '/web/index.html', 'utf8'), sw = fs.readFileSync(raiz + '/web/sw.js', 'utf8'), java = fs.readFileSync(raiz + '/android/app/src/main/java/app/ascacademy/MainActivity.java', 'utf8');
const js = f => fs.readFileSync(raiz + '/web/js/' + f + '.js', 'utf8');
teste('todo script do index existe, é guardado para uso sem internet e o Android o entrega como JavaScript', () => {
  const srcs = [...idx.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]); assert(srcs.length >= 9);
  srcs.forEach(s => { assert(fs.existsSync(raiz + '/web/' + s), s); assert(sw.includes("'" + s.replace('js/', '').replace('.js', '') + "'"), s + ' fora do service worker'); });
  assert(/\.endsWith\("\.js"\) \? "text\/javascript"/.test(java), 'MIME de .js no Android');
});
teste('o index usa a fonte única de acordes e batidas (nada duplicado)', () => {
  assert(/const CH=ASC\.dados\.CH;/.test(idx) && /const BAT=ASC\.dados\.BAT;/.test(idx) && /const PM=ASC\.dados\.pm;/.test(idx) && !/const CH=\{/.test(idx));
});
teste('ferramentas antigas continuam no app: afinador, metrônomo, voz, atualização, tocar junto, solos, cifras', () => {
  ['function afinar', 'function metStart', 'function fala(', 'function procurarAtualizacao', 'function plStart', 'function tocaSolo', 'function cifraHTML', 'const LIB', 'function pitch', 'function strum'].forEach(f => assert(idx.includes(f), f + ' sumiu'));
});
teste('o progresso antigo não é apagado nem renomeado', () => { assert(idx.includes("localStorage.getItem('violao')") && idx.includes("localStorage.setItem('violao'")); });
teste('todo botão da interface nova tem uma ação (nenhum botão sem função)', () => {
  const fontes = ['tela', 'teste'].map(js).join('\n'), emitidos = new Set([...fontes.matchAll(/data-asc="([a-z]+)/g)].map(m => m[1]));
  const tratados = new Set([...fontes.matchAll(/v === '([a-z]+)'/g)].map(m => m[1])); ['qr', 'qn', 'sn', 'reg', 'mic', 'tini', 'tok', 'trm', 'tfim', 'tneu', 'tmet', 'rfones', 'rmic', 'rfim', 'rsolo', 'rneu'].forEach(v => tratados.add(v));
  emitidos.forEach(v => assert(tratados.has(v), 'botão data-asc="' + v + '" sem ação'));
  const mic = [...js('teste').matchAll(/data-asc="mic:([a-z]+)/g)].map(m => m[1]); mic.forEach(m => assert(/cordas|nota|afinar/.test(m)));
});
teste('as abas do menu existem e o curso de ritmo antigo não deixou ponta solta', () => { assert(!/data-tab="curso"/.test(idx) && !/ritAbre|RIT\[/.test(idx)); [...idx.matchAll(/data-tab="([a-z]+)"/g)].forEach(m => assert(new RegExp('\\b' + m[1] + ':\\[').test(idx), 'aba ' + m[1])); [...js('tela').matchAll(/data-tab="([a-z]+)"/g)].forEach(m => assert(new RegExp('\\b' + m[1] + ':\\[').test(idx), 'aba ' + m[1] + ' (tela.js)')); });
teste('a privacidade do áudio: nada é enviado nem guardado', () => {
  const a = js('audio') + js('teste'); assert(!/fetch\(|XMLHttpRequest|sendBeacon|MediaRecorder|WebSocket/.test(a), 'áudio não pode sair do aparelho nem ser gravado');
  assert(!/tentativa\([^)]*frames/.test(a) && !/med:[^,}]*frames/.test(a), 'amostras de áudio não podem ir para o progresso');
  assert(/connect-src 'self'/.test(idx), 'CSP bloqueia rede externa');
});
teste('a migração dos dados antigos preserva o estado antigo do aluno e a versão é gravada', () => {
  const N = ASC.nucleo, S = { log: { a: 120 }, songs: [{ n: 'x' }], dur: 60, bpm: 70, best: { 'Em-Am': 15 }, rit: 7, done: { '0.1': true, '1.2': true, '2.3': true } }, cop = JSON.stringify(S);
  const A = N.migrar(S, 1); assert.strictEqual(JSON.stringify(S), cop); assert.strictEqual(A.v, N.VERSAO); assert(A.mig.itens >= 6);
  assert(Object.values(A.hab).every(h => h.legado && !h.dom && h.ok === 0));
});
