/* Núcleo pedagógico: domínio de habilidades, bloqueio, revisão, diagnóstico, recomendação, migração e armazenamento versionado. Sem DOM. */
(function (g) {
  const ASC = g.ASC = g.ASC || {};
  const { POR, SK, ordem, filhos } = ASC.cat || require('./catalogo.js').cat;
  const MIN = 60000, DIA = 86400000, VERSAO = 1, CHAVE = 'asc2', ANTIGA = 'violao';
  const RANK = { bloqueada: 0, nova: 0, apresentada: 1, praticada: 1, aprendizagem: 2, revisar: 3, consolidacao: 3, dominada: 4 };
  const novo = () => ({ v: VERSAO, hab: {}, musicas: {}, mig: null });
  const reg = (A, id) => A.hab[id] || (A.hab[id] = { vista: 0, prat: 0, tent: [], ok: 0, okAt: 0, lastOkT: 0, dom: false });
  const pronta = (A, id) => { const h = A.hab[id]; if (!h) return false; return !!(h.dom || h.revisar || h.ok >= POR[id].par.n); };
  /* pré-requisito cumprido: habilidade já consolidada, ou marcada em versão antiga (libera só para testar, nunca vale como domínio) */
  const preOk = (A, id) => pronta(A, id) || !!(A.hab[id] && A.hab[id].legado && !A.hab[id].tent.length);

  function faltam(A, id) { return POR[id].pre.filter(p => !preOk(A, p)); }
  function liberada(A, id) { return faltam(A, id).length === 0; }
  function status(A, id) {
    const s = POR[id], h = A.hab[id];
    if (h) {
      if (h.revisar) return 'revisar'; if (h.dom) return 'dominada'; if (h.ok >= s.par.n) return 'consolidacao';
      if (h.tent.length) return liberada(A, id) ? 'aprendizagem' : 'bloqueada';
      if (h.prat > 0 && h.prat >= s.par.prat) return liberada(A, id) ? 'praticada' : 'bloqueada';
      if (h.vista) return liberada(A, id) ? 'apresentada' : 'bloqueada';
    }
    return liberada(A, id) ? 'nova' : 'bloqueada';
  }
  /* nome para o aluno: os 3 estados pedidos + "precisa de revisão" */
  const GRUPO = { bloqueada: 'Bloqueada', nova: 'Em aprendizagem', apresentada: 'Em aprendizagem', praticada: 'Em aprendizagem', aprendizagem: 'Em aprendizagem', consolidacao: 'Em consolidação', dominada: 'Dominado', revisar: 'Precisa de revisão' };
  const CONTEUDO = { bloqueada: 'Bloqueada', nova: 'Ainda não vista', apresentada: 'Apresentada', praticada: 'Praticada', aprendizagem: 'Em desenvolvimento', consolidacao: 'Em desenvolvimento', dominada: 'Dominada', revisar: 'Precisa de revisão' };
  const grupo = st => GRUPO[st]; const conteudo = st => CONTEUDO[st];
  const motivoBloqueio = (A, id) => faltam(A, id).map(p => ({ id: p, t: POR[p].t, status: status(A, p) }));

  function viu(A, id, now) { const h = reg(A, id); if (!h.vista) h.vista = now; return h; }
  function praticou(A, id, seg, now) { const h = reg(A, id); if (!h.vista) h.vista = now; h.prat += Math.max(0, Math.round(seg)); h.ultPrat = now; return h; }
  const pratFalta = (A, id) => Math.max(0, POR[id].par.prat - ((A.hab[id] && A.hab[id].prat) || 0));
  const pode = (A, id) => liberada(A, id);

  /* registra uma tentativa de avaliação. r = {ok, crit:{id:bool}, med?, bpm?, auto?, now} */
  function tentativa(A, id, r) {
    const s = POR[id], h = reg(A, id), now = r.now == null ? Date.now() : r.now, par = s.par;
    if (!h.vista) h.vista = now;
    const falta = h.ok > 0 ? Math.max(0, par.gap - (now - h.lastOkT)) : 0;
    const conta = !!r.ok && falta === 0;
    const t = { t: now, ok: !!r.ok, c: conta, crit: r.crit || {}, med: r.med || null, bpm: r.bpm || null, auto: !!r.auto };
    h.tent.push(t); if (h.tent.length > 40) h.tent.shift();
    let nota = '';
    if (r.ok) {
      if (conta) {
        h.ok++; h.lastOkT = now; h.revisar = false;
        if (h.ok >= par.n && !h.okAt) h.okAt = now;
        else if (h.ok >= par.n && !h.dom && now - h.okAt >= par.ret) { h.dom = true; h.domT = now; }
        else if (h.dom) h.revOk = (h.revOk || 0) + 1;
        if (r.bpm && s.rit) h.bpm = Math.min(s.rit.alvo, r.bpm + 10);
        else if (r.bpm) h.bpm = r.bpm;
      } else nota = 'cedo';
    } else {
      if (h.dom) { h.dom = false; h.revisar = true; h.okAt = now; }
      else { h.ok = Math.max(0, h.ok - 1); if (h.ok < par.n) h.okAt = 0; }
      if (r.bpm) h.bpm = Math.max(40, r.bpm - 10);
    }
    return { contou: conta, nota, falta, estado: status(A, id) };
  }
  const falhasSeguidas = (A, id) => { const h = A.hab[id]; let n = 0; if (!h) return 0; for (let i = h.tent.length - 1; i >= 0 && !h.tent[i].ok; i--) n++; return n; };

  /* estratégia adaptativa: muda o jeito de treinar quando o aluno erra de novo */
  function estrategia(A, id) {
    const s = POR[id], h = A.hab[id], f = falhasSeguidas(A, id);
    if (s.tipo === 'troca') {
      const bpm = (h && h.bpm) || 60;
      if (f === 0) return { etapa: 0, met: true, bpm, texto: 'Treine com o metrônomo em ' + bpm + ' BPM.' };
      if (f === 1) return { etapa: 1, met: false, texto: 'Tire o metrônomo. Treine só a mudança, devagar, olhando para onde cada dedo vai.' };
      if (f === 2) return { etapa: 2, met: false, texto: 'Reduza o movimento: troque só o dedo que mais atrasa e deixe os outros esperando.' };
      return { etapa: 3, met: true, bpm: 50, texto: 'Volte o metrônomo para 50 BPM e faça trocas lentas. A quantidade não importa agora.' };
    }
    if (s.tipo === 'ritmo' && s.rit) {
      const bpm = (h && h.bpm) || s.rit.bpm;
      if (f === 0) return { etapa: 0, met: true, bpm, texto: 'Toque em ' + bpm + ' BPM.' };
      if (f === 1) return { etapa: 1, met: true, bpm: Math.max(40, bpm - 10), texto: 'Diminua o andamento e treine só a mão com as cordas abafadas.' };
      return { etapa: 2, met: true, bpm: Math.max(40, bpm - 10), texto: 'Volte um passo: faça só a contagem e a mão no ar, sem tocar. Depois toque de novo bem devagar.' };
    }
    return { etapa: Math.min(f, Math.max(0, s.dif.length - 1)), met: false, texto: s.dif[Math.min(f, s.dif.length - 1)] || '' };
  }

  function ultima(A, id) { const h = A.hab[id]; return h && h.tent.length ? h.tent[h.tent.length - 1].t : 0; }
  /* revisão: nota alta = mais urgente. Depende de erros, tempo, consistência e importância; o reteste é quem decide. */
  function revisoes(A, now) {
    const out = [];
    SK.forEach(s => {
      const h = A.hab[s.id]; if (!h || !(pronta(A, s.id))) return;
      const ult = Math.max(ultima(A, s.id), h.ultPrat || 0), ultT = h.tent.slice(-5), falhas = ultT.length ? ultT.filter(t => !t.ok).length / ultT.length : 0;
      const base = h.dom ? Math.min(30 * DIA, 3 * DIA * Math.pow(1.7, h.revOk || 0)) : s.par.ret;
      const idade = (now - ult) / (base / (1 + 2 * falhas)), imp = 1 + Math.min(3, filhos(s.id).length) / 6;
      const score = h.revisar ? 5 + idade : idade * imp;
      if (score >= 1) out.push({ id: s.id, score, motivo: h.revisar ? 'Você errou no último teste. Vale rever.' : h.dom ? 'Faz um tempo que você não revisa. Um reteste confirma se está firme.' : 'Falta o reteste para confirmar que você realmente aprendeu.' });
    });
    return out.sort((a, b) => b.score - a.score);
  }

  function proxima(A) {
    const emCurso = ordem.find(s => ['aprendizagem', 'praticada', 'apresentada', 'revisar'].includes(status(A, s.id)) && liberada(A, s.id) && !pronta(A, s.id));
    return emCurso || ordem.find(s => status(A, s.id) === 'nova') || null;
  }

  /* ---------- diagnóstico ---------- */
  const falhou = (A, id) => { const h = A.hab[id]; return !!(h && h.tent.length && !h.tent[h.tent.length - 1].ok); };
  const jaTeve = (A, id) => { const h = A.hab[id]; return !!(h && h.tent.length); };
  function diagnosticos(A, now) {
    const d = [];
    const troca = SK.filter(s => s.tipo === 'troca' && s.troca && s.troca.a);
    troca.forEach(t => {
      if (falhou(A, t.id) && !pronta(A, t.id) && pronta(A, 'n1.' + t.troca.a) && pronta(A, 'n1.' + t.troca.b) || (falhou(A, t.id) && t.nv === 6 && pronta(A, 'n6.F') && !pronta(A, t.id)))
        d.push({ id: 'p1.' + t.id, prio: 90, hab: t.id, problema: 'Você forma os acordes ' + t.troca.a + ' e ' + t.troca.b + ', mas ainda não consegue trocar entre eles.', porque: 'Montar um acorde e trocar entre dois acordes são habilidades diferentes. Os dedos ainda não sabem sair de um e chegar no outro.', melhorar: t.t, exercicio: estrategia(A, t.id).texto, verificar: 'Faça o teste de troca: ' + t.troca.meta + ' trocas limpas em 1 minuto, sem parar.' });
    });
    if (falhou(A, 'n3.troca-bat') && pronta(A, 'n2.Am-C')) d.push({ id: 'p2', prio: 88, hab: 'n3.troca-bat', problema: 'Você consegue trocar de acorde, mas perde o ritmo.', porque: 'A mão direita tende a parar enquanto a esquerda procura o acorde.', melhorar: 'Batida com troca de acordes', exercicio: 'Mexa a mão direita sem parar, mesmo errando o acorde. Troque a cada 4 compassos e depois a cada 2.', verificar: 'Refaça o teste de batida com troca.' });
    const bats = SK.filter(s => s.tipo === 'ritmo' && s.bat !== undefined && falhou(A, s.id) && !pronta(A, s.id));
    if (bats.length && (pronta(A, 'n3.pulso') || pronta(A, 'n3.contar'))) d.push({ id: 'p3', prio: 85, hab: bats[0].id, problema: 'Você acompanha o metrônomo, mas ainda não mantém a batida.', porque: 'Acompanhar o clique é uma habilidade; manter uma batida com mão e acorde é outra.', melhorar: bats[0].t, exercicio: estrategia(A, bats[0].id).texto, verificar: 'Refaça o teste de ritmo. O app ouve o tempo, a regularidade e as pausas.' });
    SK.forEach(s => {
      const h = A.hab[s.id]; if (!h || !h.tent.length) return;
      const ult = h.tent[h.tent.length - 1], okAntes = h.tent.filter(t => t.ok && t.bpm).pop();
      if (!ult.ok && ult.bpm && okAntes && ult.bpm > okAntes.bpm) d.push({ id: 'p4.' + s.id, prio: 84, hab: s.id, problema: 'Você toca devagar, mas erra quando o andamento sobe.', porque: 'Em andamento rápido a mão ainda precisa de mais repetição para fazer sozinha.', melhorar: s.t, exercicio: 'Volte para ' + okAntes.bpm + ' BPM, onde deu certo, e suba de 5 em 5.', verificar: 'Refaça o teste no andamento que falhou.' });
    });
    Object.entries(A.musicas || {}).forEach(([k, m]) => { if ((m.falhas || 0) >= 2 && !m.ok) d.push({ id: 'p5.' + k, prio: 80, musica: k, problema: 'Você conhece os acordes, mas ainda não toca "' + (m.nome || k) + '" inteira.', porque: 'A música junta acordes, trocas e batida ao mesmo tempo. Isso pede treino em partes.', melhorar: 'Treino por partes', exercicio: 'Escolha o trecho mais difícil e toque só ele, devagar, 5 minutos. Depois toque do começo ao fim em andamento mais lento.', verificar: 'Toque a música de novo, devagar, e registre.' }); });
    SK.forEach(s => {
      if (!falhou(A, s.id) || pronta(A, s.id)) return;
      const h = A.hab[s.id], ult = h.tent[h.tent.length - 1];
      s.crit.filter(c => ult.crit[c.id] === false).forEach(c => d.push({ id: 'c.' + s.id + '.' + c.id, prio: 60 - s.nv, hab: s.id, problema: s.t + ': ' + c.t.replace(/\.$/, '') + ' ainda não está firme.', porque: c.pq + '.', melhorar: s.t, exercicio: c.fix, verificar: 'Refaça o teste de "' + s.t + '".' }));
    });
    return d.sort((a, b) => b.prio - a.prio);
  }
  function recomenda(A, now) {
    const d = diagnosticos(A, now); if (d.length) return Object.assign({ tipo: 'dificuldade' }, d[0]);
    const r = revisoes(A, now); if (r.length) return { tipo: 'revisao', hab: r[0].id, problema: 'Hora de revisar: ' + POR[r[0].id].t, porque: r[0].motivo, melhorar: POR[r[0].id].t, exercicio: 'Faça o teste desta habilidade.', verificar: 'Se passar, o app marca como firme de novo.' };
    const p = proxima(A, now); return p ? { tipo: 'proxima', hab: p.id, problema: 'Próxima habilidade: ' + p.t, porque: p.obj, melhorar: p.t, exercicio: p.faca && p.faca.txt ? p.faca.txt : (typeof p.faca === 'string' ? p.faca : ''), verificar: 'Pratique e faça o teste.' } : { tipo: 'fim' };
  }

  function resumo(A) {
    const por = SK.map(s => status(A, s.id)), n = c => por.filter(x => x === c).length;
    return { total: SK.length, dominadas: n('dominada'), consolidacao: n('consolidacao'), emCurso: n('aprendizagem') + n('praticada') + n('apresentada'), revisar: n('revisar'), bloqueadas: n('bloqueada') };
  }
  const resumoNivel = (A, nv) => { const l = SK.filter(s => s.nv === nv), p = l.filter(s => pronta(A, s.id)).length; return { total: l.length, prontas: p, dominadas: l.filter(s => status(A, s.id) === 'dominada').length }; };
  const tentativasTotal = A => SK.reduce((a, s) => a + (A.hab[s.id] ? A.hab[s.id].tent.length : 0), 0);

  /* ---------- migração: dados antigos (chave "violao") viram marcas "praticada", nunca "dominada" ---------- */
  const MAPA_DONE = { '0.0': ['n0.cordas'], '0.1': ['n1.Em'], '0.2': ['n1.Am'], '0.3': ['n2.Em-Am'], '1.0': ['n1.C', 'n1.G', 'n1.D'], '1.1': ['n2.G-D'], '1.2': ['n2.C-G'], '1.3': ['n2.comb'], '2.0': ['n3.b0'], '2.1': ['n3.b1'], '2.2': ['n3.b1'], '2.3': ['n3.troca-bat'], '3.0': ['n5.A7', 'n5.D7', 'n5.E7'], '3.1': ['n5.blues'], '3.2': ['n5.penta'], '3.3': ['n6.improv'], '4.0': ['n6.F'], '4.1': ['n6.Bm'], '4.2': ['n6.C-F'] };
  const MAPA_RIT = ['n3.pulso', 'n3.contar', 'n3.mao', 'n3.mao', 'n3.b1', 'n3.troca-bat', 'n3.b1'];
  function migrar(S, now) {
    const A = novo(); let n = 0;
    const leg = id => { if (!POR[id]) return; const h = reg(A, id); if (!h.legado) { h.legado = true; n++; } if (!h.vista) h.vista = now; h.prat = Math.max(h.prat, POR[id].par.prat); };
    if (S) {
      Object.entries(S.done || {}).forEach(([k, v]) => { if (v) (MAPA_DONE[k] || []).forEach(leg); });
      for (let i = 0; i < (S.rit || 0) && i < MAPA_RIT.length; i++) leg(MAPA_RIT[i]);
      Object.entries(S.best || {}).forEach(([k, v]) => { const m = /^(.+)-(.+)$/.exec(k); if (!m || !(v > 0)) return; const id = ASC.cat.trocaHab(m[1], m[2]); if (id) { leg(id); reg(A, id).recorde = v; } });
      if ((S.songsPlayed || 0) > 0) { /* músicas tocadas antes não viram habilidade: o aluno ainda precisa fazer o teste da etapa */ }
    }
    A.mig = { de: ANTIGA, em: now, itens: n };
    return A;
  }
  /* versões futuras entram aqui: cada função leva a estrutura de v para v+1 */
  const SOBE = [];
  function atualiza(A) { if (!A || typeof A !== 'object' || !A.hab) return null; if (A.v > VERSAO) return A; while ((A.v || 0) < VERSAO) { const f = SOBE[A.v || 0]; if (f) f(A); A.v = (A.v || 0) + 1; } A.musicas = A.musicas || {}; return A; }
  function carregar(arm, S, now) {
    let raw = null, A = null, falha = false;
    try { raw = arm.getItem(CHAVE); } catch (e) { falha = true; }
    if (raw) { try { A = atualiza(JSON.parse(raw)); } catch (e) { A = null; } if (!A) { try { arm.setItem(CHAVE + '_bak', raw); } catch (e) { /* sem espaço: segue */ } } }
    if (!A) { A = migrar(S, now); if (!falha) { try { arm.setItem(CHAVE, JSON.stringify(A)); } catch (e) { falha = true; } } }
    A.salvarFalhou = falha; return A;
  }
  function salvar(arm, A) { try { arm.setItem(CHAVE, JSON.stringify(A)); A.salvarFalhou = false; return true; } catch (e) { A.salvarFalhou = true; return false; } }
  function zerar(arm) { try { arm.removeItem(CHAVE); arm.removeItem(CHAVE + '_bak'); } catch (e) { /* nada */ } }

  ASC.nucleo = { VERSAO, CHAVE, MIN, DIA, novo, reg, status, grupo, conteudo, rank: st => RANK[st], pronta, liberada, faltam, motivoBloqueio, viu, praticou, pratFalta, pode, tentativa, estrategia, falhasSeguidas, revisoes, proxima, diagnosticos, recomenda, resumo, resumoNivel, tentativasTotal, migrar, atualiza, carregar, salvar, zerar };
  if (typeof module !== 'undefined') module.exports = ASC;
})(typeof window !== 'undefined' ? window : globalThis);
