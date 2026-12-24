['dados', 'quiz', 'catalogo', 'nucleo'].forEach(m => require('../web/js/' + m + '.js'));
const N = ASC.nucleo, { POR, SK } = ASC.cat; const T0 = 1e12, M = 60000, H = 3600000, D = 86400000;
const arm = () => { const d = {}; return { getItem: k => k in d ? d[k] : null, setItem: (k, v) => { d[k] = v; }, removeItem: k => { delete d[k]; }, d }; };
const passa = (A, id, t) => N.tentativa(A, id, { ok: true, crit: {}, now: t });
teste('aluno novo: só habilidades sem pré-requisito estão liberadas', () => {
  const A = N.novo(); assert.strictEqual(N.status(A, 'n0.partes'), 'nova'); assert.strictEqual(N.status(A, 'n1.Em'), 'bloqueada'); assert.strictEqual(N.proxima(A).id, 'n0.partes');
});
teste('habilidade bloqueada explica quais pré-requisitos faltam', () => {
  const A = N.novo(); const m = N.motivoBloqueio(A, 'n0.tipos'); assert.deepStrictEqual(m.map(x => x.id), ['n0.partes']);
});
teste('uma execução satisfatória não basta: precisa de duas em tentativas distintas', () => {
  const A = N.novo(); passa(A, 'n0.partes', T0); assert.strictEqual(N.status(A, 'n0.partes'), 'aprendizagem'); assert.strictEqual(N.status(A, 'n0.tipos'), 'bloqueada');
  passa(A, 'n0.partes', T0 + 1); assert.strictEqual(N.status(A, 'n0.partes'), 'consolidacao'); assert.strictEqual(N.status(A, 'n0.tipos'), 'nova');
});
teste('duas tentativas muito seguidas (física) contam como uma só', () => {
  const A = N.novo(), id = 'n0.postura'; passa(A, 'n0.partes', T0); passa(A, 'n0.partes', T0 + 1); const r1 = passa(A, id, T0), r2 = passa(A, id, T0 + M);
  assert(r1.contou && !r2.contou && r2.nota === 'cedo'); assert.strictEqual(N.status(A, id), 'aprendizagem');
  const r3 = passa(A, id, T0 + 5 * M); assert(r3.contou); assert.strictEqual(N.status(A, id), 'consolidacao');
});
teste('dominado só depois de reteste após o intervalo de retenção', () => {
  const A = N.novo(), id = 'n0.partes'; passa(A, id, T0); passa(A, id, T0 + 1);
  passa(A, id, T0 + 2 * H); assert.strictEqual(N.status(A, id), 'consolidacao');
  passa(A, id, T0 + 13 * H); assert.strictEqual(N.status(A, id), 'dominada');
});
teste('perda de desempenho: dominado volta para revisão e depois recupera', () => {
  const A = N.novo(), id = 'n0.partes'; passa(A, id, T0); passa(A, id, T0 + 1); passa(A, id, T0 + 13 * H);
  N.tentativa(A, id, { ok: false, crit: { acerto: false }, now: T0 + 3 * D });
  assert.strictEqual(N.status(A, id), 'revisar'); assert(N.pronta(A, id), 'ainda libera os seguintes');
  passa(A, id, T0 + 3 * D + M); assert.strictEqual(N.status(A, id), 'consolidacao');
  passa(A, id, T0 + 4 * D); assert.strictEqual(N.status(A, id), 'dominada');
});
teste('erro não zera tudo: só desce um degrau antes de dominar', () => {
  const A = N.novo(), id = 'n0.partes'; passa(A, id, T0); passa(A, id, T0 + 1);
  N.tentativa(A, id, { ok: false, now: T0 + 2 }); assert.strictEqual(N.status(A, id), 'aprendizagem');
  passa(A, id, T0 + 3); assert.strictEqual(N.status(A, id), 'consolidacao');
});
teste('tempo de estudo e abrir a aula não dão domínio', () => {
  const A = N.novo(), id = 'n0.postura'; N.viu(A, id, T0); assert.strictEqual(N.status(A, 'n0.postura'), 'bloqueada');
  const B = N.novo(); passa(B, 'n0.partes', T0); passa(B, 'n0.partes', T0 + 1); N.viu(B, id, T0); assert.strictEqual(N.status(B, id), 'apresentada');
  N.praticou(B, id, 600, T0); assert.strictEqual(N.status(B, id), 'praticada'); assert(!N.pronta(B, id));
});
teste('parâmetros são configuráveis por habilidade', () => {
  const A = N.novo(), id = 'n0.partes', ant = POR[id].par.n; POR[id].par.n = 3;
  try { passa(A, id, T0); passa(A, id, T0 + 1); assert.strictEqual(N.status(A, id), 'aprendizagem'); passa(A, id, T0 + 2); assert.strictEqual(N.status(A, id), 'consolidacao'); } finally { POR[id].par.n = ant; }
});
teste('estratégia muda quando o aluno erra de novo (troca de acordes)', () => {
  const A = N.novo(), id = 'n2.Em-Am'; const falha = t => N.tentativa(A, id, { ok: false, crit: {}, now: t, bpm: 80 });
  assert.strictEqual(N.estrategia(A, id).etapa, 0); falha(T0); assert.strictEqual(N.estrategia(A, id).etapa, 1); assert.strictEqual(N.estrategia(A, id).met, false);
  falha(T0 + 1); assert.strictEqual(N.estrategia(A, id).etapa, 2); falha(T0 + 2); const e = N.estrategia(A, id); assert.strictEqual(e.etapa, 3); assert.strictEqual(e.bpm, 50);
});
teste('andamento sobe depois de acertar e desce depois de errar', () => {
  const A = N.novo(), id = 'n3.b1'; N.tentativa(A, id, { ok: true, now: T0, bpm: 50 }); assert.strictEqual(A.hab[id].bpm, 60);
  N.tentativa(A, id, { ok: false, now: T0 + 1, bpm: 60 }); assert.strictEqual(A.hab[id].bpm, 50);
});
teste('diagnóstico: forma os acordes mas não troca', () => {
  const A = N.novo(); ['n1.Em', 'n1.Am'].forEach(i => { const h = N.reg(A, i); h.ok = 2; });
  N.tentativa(A, 'n2.Em-Am', { ok: false, crit: { limpeza: false, continuidade: true }, now: T0 });
  const d = N.diagnosticos(A, T0); assert(d[0].problema.includes('mas ainda não consegue trocar'), d[0].problema);
  assert(d[0].porque && d[0].melhorar && d[0].exercicio && d[0].verificar, 'os 5 campos da recomendação');
  assert.strictEqual(N.recomenda(A, T0).tipo, 'dificuldade');
});
teste('diagnóstico: erra quando aumenta a velocidade', () => {
  const A = N.novo(), id = 'n3.b1'; N.tentativa(A, id, { ok: true, now: T0, bpm: 50 }); N.tentativa(A, id, { ok: false, crit: { andamento: false }, now: T0 + 1, bpm: 70 });
  assert(N.diagnosticos(A, T0 + 2).some(x => x.problema.includes('erra quando o andamento sobe')));
});
teste('diagnóstico por critério aponta o que melhorar e como', () => {
  const A = N.novo(); N.tentativa(A, 'n0.partes', { ok: false, crit: { acerto: false }, now: T0 });
  const d = N.diagnosticos(A, T0)[0]; assert(d.problema.includes('Conhecendo o violão')); assert(d.exercicio.length > 5);
});
teste('revisão aparece quando falta reteste e prioriza o que importa mais', () => {
  const A = N.novo(); passa(A, 'n0.partes', T0); passa(A, 'n0.partes', T0 + 1);
  assert.strictEqual(N.revisoes(A, T0 + 2 * H).length, 0); const r = N.revisoes(A, T0 + 13 * H); assert.strictEqual(r[0].id, 'n0.partes');
  N.tentativa(A, 'n0.partes', { ok: true, now: T0 + 13 * H }); assert.strictEqual(N.revisoes(A, T0 + 13 * H + 1).length, 0);
});
teste('quem falha mais é revisado antes (instabilidade encurta o intervalo)', () => {
  const A = N.novo(); ['n0.partes', 'n0.cordas'].forEach(id => { passa(A, id, T0); passa(A, id, T0 + 1); });
  N.tentativa(A, 'n0.cordas', { ok: false, now: T0 + 2 }); passa(A, 'n0.cordas', T0 + 3);
  const r = N.revisoes(A, T0 + 9 * H); assert(r.length && r[0].id === 'n0.cordas', JSON.stringify(r.map(x => x.id)));
});
teste('migração: dados antigos viram "praticada", nunca "dominada", e não mexem no objeto antigo', () => {
  const S = { done: { '0.1': true, '1.1': true }, rit: 3, best: { 'Em-Am': 14 }, log: { x: 30 } }; const copia = JSON.stringify(S);
  const A = N.migrar(S, T0); assert.strictEqual(JSON.stringify(S), copia);
  ['n1.Em', 'n2.G-D', 'n3.pulso', 'n3.contar', 'n3.mao', 'n2.Em-Am'].forEach(id => { assert(A.hab[id] && A.hab[id].legado, id); assert(!N.pronta(A, id), id + ' não pode estar pronta'); assert.notStrictEqual(N.status(A, id), 'dominada'); });
  assert.strictEqual(A.hab['n2.Em-Am'].recorde, 14); assert.strictEqual(A.mig.de, 'violao');
});
teste('migração: habilidade antiga libera o próximo teste mas só vale domínio depois de testar', () => {
  const A = N.migrar({ done: { '0.1': true } }, T0); assert.strictEqual(N.status(A, 'n1.Am'), 'nova');
  passa(A, 'n1.Em', T0); passa(A, 'n1.Em', T0 + 10 * M); assert(N.pronta(A, 'n1.Em'));
});
teste('armazenamento: cria na primeira vez, preserva na segunda, versão gravada', () => {
  const a = arm(), S = { done: { '0.1': true } }; const A1 = N.carregar(a, S, T0); assert(a.d.asc2); assert.strictEqual(JSON.parse(a.d.asc2).v, N.VERSAO);
  passa(A1, 'n0.partes', T0); N.salvar(a, A1); const A2 = N.carregar(a, { done: {} }, T0 + 5); assert.strictEqual(A2.hab['n0.partes'].tent.length, 1); assert(A2.hab['n1.Em'].legado);
});
teste('armazenamento: dado corrompido vira cópia de segurança, não perda silenciosa', () => {
  const a = arm(); a.d.asc2 = '{quebrado'; const A = N.carregar(a, {}, T0); assert.strictEqual(a.d.asc2_bak, '{quebrado'); assert(A.hab);
});
teste('armazenamento cheio: avisa em vez de fingir que salvou', () => {
  const a = arm(); a.setItem = () => { throw new Error('cheio'); }; const A = N.carregar(a, {}, T0); assert.strictEqual(A.salvarFalhou, true); assert.strictEqual(N.salvar(a, A), false);
});
teste('versão futura não é destruída', () => { const a = arm(); a.d.asc2 = JSON.stringify({ v: 99, hab: { x: 1 }, musicas: {} }); const A = N.carregar(a, {}, T0); assert.strictEqual(A.v, 99); assert(A.hab.x); });
teste('percorrer o curso inteiro: cada habilidade só libera depois dos pré-requisitos', () => {
  const A = N.novo(); let t = T0, guarda = 0, n = 0;
  for (;;) { const p = N.proxima(A); if (!p || guarda++ > 400) break; assert(N.liberada(A, p.id), p.id); passa(A, p.id, t); t += 10 * M; passa(A, p.id, t); t += 10 * M; n++; }
  assert.strictEqual(n, SK.length, 'chegou a ' + n + ' de ' + SK.length); assert.strictEqual(N.proxima(A), null); assert.strictEqual(N.recomenda(A, t).tipo === 'dificuldade', false);
});
