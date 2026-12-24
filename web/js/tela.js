/* Telas do professor digital. Usa funções do index.html (S, chord, beat, metro, render...) só dentro de funções, depois que tudo carregou. */
(function (g) {
  const ASC = g.ASC = g.ASC || {};
  const cat = ASC.cat, N = ASC.nucleo, Q = ASC.quiz, R = ASC.rotina, Mu = ASC.musicas, D = ASC.dados;
  const E = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const U = ASC.U = { sk: null, modo: 'aula', t: null, evitar: {}, pr: { on: false, t0: 0 }, livre: null };
  const A = () => ASC.A, agora = () => Date.now(), salva = () => N.salvar(localStorage, A());
  const SIM = { bloqueada: '🔒', nova: '○', apresentada: '◔', praticada: '◑', aprendizagem: '◑', consolidacao: '◕', dominada: '●', revisar: '↻' };
  const bd = st => `<span class="bd" data-s="${st}"><span aria-hidden="true">${SIM[st]}</span> ${N.grupo(st)}</span>`;
  const nome = id => cat.get(id).t;
  const nl = t => E(t).replace(/\n/g, '<br>');

  function init(S) {
    ASC.A = N.carregar(localStorage, S, agora());
    if (!R.TEMPOS.includes(S.dur)) { S.dur = S.dur >= 40 ? 45 : S.dur <= 12 ? 10 : 20; save(); }
  }
  /* ---------- navegação ---------- */
  function flush() { const p = U.pr; if (p.on) { const seg = (agora() - p.t0) / 1000; p.on = false; clearInterval(p.id); if (U.sk) { N.praticou(A(), U.sk, seg, agora()); salva(); } S.log[day()] = (S.log[day()] || 0) + Math.round(seg); save(); } }
  function ir(t) {
    flush(); ASC.teste.sair(); metStop(); scStop(); pareFala();
    if (les && les.end && !(t === 'afinar')) { credit(); les.rest = left(); les.end = 0; wakeOff(); }
    tab = t; render(); scrollTo(0, 0);
  }
  function abre(id) { if (!cat.get(id)) return; flush(); U.sk = id; U.modo = 'aula'; U.t = null; const s = cat.get(id); N.viu(A(), id, agora()); salva(); pat = s.pat || (s.rit && s.rit.pat) || null; const e = (s.tipo === 'troca' || s.tipo === 'ritmo') ? N.estrategia(A(), id) : null; S.bpm = (e && e.bpm) || (s.rit && s.rit.bpm) || S.bpm; ir('licao'); }
  const proximaId = () => { const p = N.proxima(A()); return p && p.id; };

  /* ---------- ilustrações (esquemas fiéis, sem adereços) ---------- */
  const svg = (vb, aria, corpo) => `<svg viewBox="${vb}" role="img" aria-label="${E(aria)}" style="width:100%;max-width:420px;display:block;margin:auto" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${corpo}</svg>`;
  const tx = (x, y, t, a) => `<text x="${x}" y="${y}" font-size="12" fill="currentColor" stroke="none" text-anchor="${a || 'start'}">${E(t)}</text>`;
  function demoPartes() {
    let c = '<rect x="140" y="10" width="40" height="70" rx="8"/>'; [25, 45, 65].forEach(y => { c += `<circle cx="130" cy="${y}" r="5"/><circle cx="190" cy="${y}" r="5"/>`; });
    c += '<path d="M143 80H177" stroke-width="5"/><rect x="145" y="80" width="30" height="170"/>';
    [105, 128, 150, 170, 189, 207].forEach(y => { c += `<path d="M145 ${y}H175" stroke-width="1.5"/>`; });
    c += '<path d="M110 250C70 250 60 290 80 315C50 340 60 405 160 412C260 405 270 340 240 315C260 290 250 250 210 250Z"/><circle cx="160" cy="300" r="26"/><rect x="135" y="362" width="50" height="10" rx="3"/>';
    for (let i = 0; i < 6; i++) c += `<path d="M${149 + i * 4.4} 80V362" stroke-width="${1 + (5 - i) * 0.25}" opacity=".7"/>`;
    const L = (y, x, t, xt, a) => `<path d="M${x} ${y}H${xt}" stroke-width="1" opacity=".6"/>` + tx(a === 'end' ? xt - 4 : xt + 4, y + 4, t, a);
    c += L(45, 195, 'Cabeça', 235) + L(25, 135, 'Tarraxas', 95, 'end') + L(80, 178, 'Pestana de cima', 215) + L(128, 177, 'Trastes', 215) + L(170, 177, 'Braço (escala)', 215) + L(330, 215, 'Corpo (tampo)', 255) + L(300, 186, 'Boca', 225) + L(367, 186, 'Cavalete', 225);
    return svg('0 0 340 430', 'Desenho do violão com as partes: cabeça, tarraxas, pestana de cima, braço, trastes, corpo, boca e cavalete', c);
  }
  function demoCordas() {
    const N6 = ['6ª Mi (a mais grossa, grave)', '5ª Lá', '4ª Ré', '3ª Sol', '2ª Si', '1ª Mi (a mais fina, aguda)'];
    let c = ''; N6.forEach((n, i) => { c += `<path d="M110 ${30 + i * 26}H400" stroke-width="${4.2 - i * .6}"/>` + tx(105, 34 + i * 26, n, 'end'); });
    return svg('0 0 420 180', 'As seis cordas numeradas, da 6ª mais grossa à 1ª mais fina', c + tx(260, 170, 'Com o violão no colo, a 6ª fica mais perto do seu rosto.', 'middle')).replace('viewBox="0 0 420 180"', 'viewBox="-90 0 510 180"');
  }
  function demoCasas() {
    let c = '<path d="M60 20V130" stroke-width="7"/>'; for (let f = 1; f <= 5; f++) c += `<path d="M${60 + f * 70} 20V130" stroke-width="2"/>` + tx(60 + f * 70 - 35, 148, 'casa ' + f, 'middle'); for (let i = 0; i < 6; i++) c += `<path d="M60 ${28 + i * 17}H410" stroke-width="${2.4 - i * .3}" opacity=".7"/>`;
    return svg('0 0 430 165', 'Braço do violão com as casas de 1 a 5 e os trastes', c + tx(60, 14, 'pestana de cima', 'middle') + tx(200, 14, 'traste (tira de metal)', 'middle'));
  }
  function demoPerto() {
    const um = (x, dx, t, ok) => `<path d="M${x} 20V70M${x + 90} 20V70" stroke-width="3"/><path d="M${x} 45H${x + 90}" stroke-width="1.5"/><circle cx="${x + dx}" cy="45" r="9" fill="currentColor" stroke="none"/>` + tx(x + 45, 92, (ok ? '✓ ' : '✗ ') + t, 'middle');
    return svg('0 0 400 105', 'Três posições do dedo na casa: certo, longe do traste e em cima do traste', um(10, 78, 'Certo: colado', 1) + um(150, 40, 'Longe: chia', 0) + um(290, 90, 'Em cima: abafa', 0)) + '<div class="m" style="text-align:center">O traste é a linha grossa. O dedo vai dentro da casa, colado no traste do lado da boca.</div>';
  }
  function demoMao() {
    let c = '<rect x="60" y="100" width="150" height="60" rx="14"/>'; [[75, 60, 1, 'indicador'], [110, 45, 2, 'médio'], [145, 55, 3, 'anelar'], [180, 75, 4, 'mindinho']].forEach(([x, y, n, t]) => { c += `<rect x="${x - 10}" y="${y}" width="22" height="${100 - y + 5}" rx="11"/>` + tx(x + 1, y - 6, n, 'middle') + tx(x + 1, 178 + (n % 2) * 14, t, 'middle'); });
    c += '<ellipse cx="38" cy="130" rx="14" ry="24" transform="rotate(-25 38 130)"/>' + tx(38, 178, 'polegar', 'middle');
    return svg('0 0 240 205', 'Esquema da mão esquerda com os dedos numerados: 1 indicador, 2 médio, 3 anelar, 4 mindinho; o polegar não tem número', c) + '<div class="m" style="text-align:center">O polegar não tem número: fica atrás do braço.</div>';
  }
  const DEMOS = { partes: demoPartes, cordas: demoCordas, casas: demoCasas, perto: demoPerto, dedosMao: demoMao, diagEm: () => chords(['Em']) + '<div class="m">Neste diagrama: a 6ª corda é a primeira linha da esquerda. Nas 2 bolinhas, aperte as cordas 5 e 4 na casa 2. As outras cordas ficam soltas.</div>' };

  /* ---------- aula individual ---------- */
  const dedosTxt = n => (D.DEDOS[n] || []).map(d => d[0] === 'P' ? `Dedo ${d[2]} faz a pestana na casa ${d[1]}, da ${d[3]}ª até a ${d[4]}ª corda` : `Dedo ${d[2]} (${cat.DEDO[d[2]]}): ${d[0]}ª corda, casa ${d[1]}`);
  function ferramentas(s) {
    let h = '';
    const ch = s.troca && s.troca.a ? [s.troca.a, s.troca.b] : s.troca && s.troca.seq ? s.troca.seq : s.ac ? [].concat(s.ac) : [];
    if (ch.length) { h += chords(ch.filter(c => D.CH[c])); h += '<div class="r">' + ch.filter(c => D.CH[c]).map(c => `<button data-asc="ouve:acorde:${c}">Ouvir ${c}</button>`).join('') + (s.tipo === 'acorde' ? `<button data-asc="ouve:cordas:${s.ac}">Ouvir corda por corda</button><button data-asc="ouve:abafado:${s.ac}">Ouvir como soa abafado</button>` : '') + '</div>'; }
    if (s.tipo === 'acorde' && D.DEDOS[s.ac]) h += `<div class="c"><b>Dedos</b><ul>${dedosTxt(s.ac).map(t => `<li>${E(t)}</li>`).join('')}</ul></div>`;
    const pt = s.pat || (s.rit && s.rit.pat); if (pt) h += beat(pt);
    if (s.met || s.tipo === 'troca' || s.tipo === 'ritmo') h += metro();
    if (s.tun) h += '<button data-tab="afinar">Abrir o afinador</button>';
    if (s.exe !== undefined) { const e = SOLOS[s.exe]; h += `<div class="c"><b>${e.n}</b><div class="m">${e.d}</div><pre style="overflow-x:auto;white-space:pre">${tabHTML(e.x)}</pre><button class="p" data-solo="${s.exe}">Tocar exercício</button> <button data-a="solox">Parar</button></div>`; }
    if (s.musicas) h += sugestoes(s);
    return h;
  }
  function sugestoes(s) {
    const l = Mu.paraEtapa(todas(), A(), s.musicas, 4); if (!l.length) return '<div class="c m">Nenhuma música da biblioteca tem exatamente esse número de acordes. Use "Adicionar uma cifra minha" em Músicas.</div>';
    return `<div class="c"><b>Músicas sugeridas para esta etapa</b>${l.map(o => `<div class="m">${E(o.x.n)} · ${o.r.rotulo} · ${o.r.faltam.length ? 'faltam ' + o.r.faltam.length + ' habilidade(s)' : 'você já pode tocar'}</div>`).join('')}<div class="r"><button data-tab="musicas">Abrir a biblioteca</button></div></div>`;
  }
  function textoVoz(s) { return [s.t + '.', 'O que você vai aprender. ' + s.obj, s.exp, 'Como fazer.', ...s.como.map((x, i) => 'Passo ' + (i + 1) + '. ' + x), s.obs.length ? 'Observe isto. ' + s.obs.join(' ') : '', 'Faça agora. ' + (typeof s.faca === 'string' ? s.faca : '')].join(' '); }
  function licao() {
    const s = cat.get(U.sk); if (!s) return '<h1>Aula</h1><button data-asc="trilha">Ir para a trilha</button>';
    if (U.modo === 'teste') return `<button data-asc="aula">Voltar à aula</button><h1>${E(s.t)}</h1><div id="tp">${ASC.teste.tela()}</div>`;
    const a = A(), st = N.status(a, s.id), h = a.hab[s.id], bloq = st === 'bloqueada', falta = N.pratFalta(a, s.id), est = (s.tipo === 'troca' || s.tipo === 'ritmo') ? N.estrategia(a, s.id) : null;
    const termos = Object.entries(s.term); const fs = N.falhasSeguidas(a, s.id);
    const status = `<div class="r">${bd(st)}<span class="m">${N.conteudo(st)} · ${h ? h.ok : 0} de ${s.par.n} tentativas válidas${h && h.dom ? ' · reteste confirmado' : ''}</span></div><progress max="${s.par.n}" value="${Math.min(h ? h.ok : 0, s.par.n)}"></progress>`;
    const bl = bloq ? `<div class="c" role="status"><b>Etapa bloqueada por enquanto.</b> Para liberar, falta firmar:<ul>${N.motivoBloqueio(a, s.id).map(m => `<li>${E(m.t)} <button data-asc="abre:${m.id}">Ir para esta aula</button></li>`).join('')}</ul><div class="m">Você pode ler a aula, mas o teste só abre quando essas habilidades estiverem firmes. Já toca bem? Faça o teste delas: é rápido.</div></div>` : '';
    return `<button data-asc="trilha">Voltar à trilha</button><div class="m" style="margin-top:10px">Nível ${s.nv}: ${E(cat.NIVEIS[s.nv])}</div><h1>${E(s.t)}</h1>${status}${bl}
<div class="r"><button data-asc="fala">Ouvir a explicação</button></div>
<div class="c"><h2 style="margin-top:0">O que você vai aprender</h2><div>${E(s.obj)}</div><div class="m" style="margin-top:8px">${E(s.exp)}</div>${termos.length ? `<div class="m" style="margin-top:8px"><b>Palavras novas:</b> ${termos.map(([k, v]) => E(k) + ' = ' + E(v)).join('; ')}.</div>` : ''}</div>
${s.demo ? `<div class="c">${DEMOS[s.demo]()}</div>` : ''}
<div class="c"><h2 style="margin-top:0">Como fazer</h2><ol>${s.como.map(x => `<li>${E(x)}</li>`).join('')}</ol></div>
${s.obs.length ? `<div class="c"><h2 style="margin-top:0">Observe isto</h2><ul>${s.obs.map(x => `<li>${E(x)}</li>`).join('')}</ul></div>` : ''}
${s.tipo === 'acorde' ? `<div class="c"><b>Por que os dedos ficam assim?</b><div class="m">${E(porque(s))}</div></div>` : ''}
<div class="c"><h2 style="margin-top:0">Faça agora</h2><div>${E(typeof s.faca === 'string' ? s.faca : '')}</div>${est ? `<div class="m" style="margin-top:6px">Sugestão agora: ${E(est.texto)}</div>` : ''}<div class="r"><button class="p" data-asc="prat" aria-pressed="${U.pr.on}">${U.pr.on ? 'Parar de praticar' : 'Começar a praticar'}</button><span class="m">Praticado: <span id="prt">${fmt(Math.round((h ? h.prat : 0) + (U.pr.on ? (agora() - U.pr.t0) / 1000 : 0)))}</span></span></div></div>
${ferramentas(s)}
<div class="c"><h2 style="margin-top:0">Como saber se está correto</h2><ul>${s.crit.map(c => `<li>${E(c.t)}</li>`).join('')}</ul>${s.tipo === 'quiz' ? '' : '<div class="m">Valem duas tentativas boas, em momentos diferentes, e um reteste depois, para confirmar que você não esqueceu.</div>'}</div>
<div class="c"><h2 style="margin-top:0">Se estiver difícil</h2>${fs ? `<div><b>Mudança de estratégia (você errou ${fs} vez${fs > 1 ? 'es' : ''} seguida${fs > 1 ? 's' : ''}):</b> ${E(N.estrategia(a, s.id).texto)}</div>` : ''}<ol>${s.dif.map(x => `<li>${E(x)}</li>`).join('')}</ol>${(s.rec || []).length ? `<div class="r">${s.rec.map(i => `<button data-asc="abre:${i}">Rever: ${E(nome(i))}</button>`).join('')}</div>` : ''}</div>
<div class="c"><h2 style="margin-top:0">Pronto para testar?</h2>${bloq ? '<div class="m">Esta etapa ainda está bloqueada (veja acima).</div>' : falta ? `<div class="m">Pratique mais ${Math.ceil(falta / 60)} min antes do teste: treinar primeiro faz parte do aprendizado.</div>` : '<div class="m">Quando achar que está pronto, faça o teste. Se errar, o app mostra o que melhorar. Errar faz parte.</div>'}<div class="r"><button class="p" data-asc="teste" ${bloq || falta ? 'disabled' : ''}>Fazer o teste</button></div></div>`;
  }
  function porque(s) {
    const f = D.CH[s.ac] || '', nao = [...f].map((c, i) => c === 'x' ? (6 - i) + 'ª' : '').filter(Boolean), soltas = [...f].map((c, i) => c === '0' ? (6 - i) + 'ª' : '').filter(Boolean);
    return 'Cada dedo fica na casa que faz a corda soar na nota certa do acorde.' + (soltas.length ? ' As cordas ' + soltas.join(', ') + ' soam soltas, por isso nenhum dedo pode encostar nelas.' : '') + (nao.length ? ' A ' + nao.join(' e ') + ' corda fica de fora porque a nota dela não combina com o acorde.' : '');
  }
  const fmt2 = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const fmt = s => fmt2(s);

  /* ---------- trilha de competências ---------- */
  function trilha() {
    const a = A(), r = N.resumo(a), prox = [], dom = r.dominadas, praticando = r.emCurso, melhorar = cat.SK.filter(s => N.status(a, s.id) === 'revisar' || (N.falhasSeguidas(a, s.id) > 0 && !N.pronta(a, s.id))).length, aprendeu = r.consolidacao + r.dominadas;
    cat.ordem.forEach(s => { if (prox.length < 3 && N.status(a, s.id) === 'nova') prox.push(s); });
    const x = xp(), n = Math.floor(x / 500) + 1, atual = (N.proxima(a) || {}).nv;
    const badges = [['Primeira aula', totalMin() >= 10], ['7 dias seguidos', streak() >= 7], ['10 horas', totalMin() >= 600], ['Primeiro acorde firme', cat.SK.some(s => s.tipo === 'acorde' && N.pronta(a, s.id))], ['Primeira troca firme', N.pronta(a, 'n2.Em-Am')], ['Ritmo firme', N.pronta(a, 'n3.b1')], ['Pestana firme', N.pronta(a, 'n6.F')], ['Mão rápida: 30 trocas', (S.hi.troca || 0) >= 30], ['Bom ouvido: 10 seguidas', (S.hi.ouvido || 0) >= 10], ['Palco: 20 músicas tocadas junto', S.songsPlayed >= 20]];
    return `<h1>Trilha de habilidades</h1><div class="m">Aqui você avança por domínio, não por dias: cada habilidade abre quando as anteriores estão firmes.</div>
<div class="stats"><div class="c"><b>${aprendeu}</b><span class="m">aprendeu</span></div><div class="c"><b>${praticando}</b><span class="m">praticando</span></div><div class="c"><b>${melhorar}</b><span class="m">precisa melhorar</span></div><div class="c"><b>${dom}</b><span class="m">dominou</span></div></div>
${prox.length ? `<div class="c"><b>Será desbloqueado em seguida</b><div class="m">${prox.map(s => E(s.t)).join(' · ')}</div></div>` : ''}
<div class="c"><b>Dedicação (XP): nível ${n}</b> <span class="m">${x} XP. Cada minuto vale 10 e cada teste feito vale 20. XP mostra dedicação, não domínio.</span><progress max="500" value="${x % 500}"></progress></div>
${cat.NIVEIS.map((nm, i) => { const rn = N.resumoNivel(a, i), lista = cat.ordem.filter(s => s.nv === i); return `<details class="c" ${i === atual ? 'open' : ''}><summary><b>Nível ${i}: ${E(nm)}</b> <span class="m">${rn.prontas}/${rn.total} firmes</span></summary>${lista.map(s => { const st = N.status(a, s.id), fl = cat.filhos(s.id); return `<button class="song" data-asc="abre:${s.id}" ${st === 'bloqueada' ? 'style="opacity:.7"' : ''}><span style="flex:1"><b>${E(s.t)}</b><small>${bd(st)} ${st === 'bloqueada' ? '· falta: ' + N.motivoBloqueio(a, s.id).map(m => E(m.t)).join(', ') : N.pronta(a, s.id) && fl.length ? '· libera: ' + fl.slice(0, 2).map(i2 => E(nome(i2))).join(', ') : '· ' + N.conteudo(st)}</small></span></button>`; }).join('')}</details>`; }).join('')}
<h2>Conquistas</h2><div class="r">${badges.map(b => `<div class="c ${b[1] ? '' : 'lock'}">${b[1] ? '★' : '☆'} ${b[0]}</div>`).join('')}</div>`;
  }
  const xpExtra = () => N.tentativasTotal(A()) * 20 + Object.values(S.done || {}).filter(Boolean).length * 50;

  /* ---------- Seu professor recomenda ---------- */
  function blocoRec(r) {
    if (r.tipo === 'fim') return '<div class="c"><b>Você concluiu toda a trilha.</b> Agora é manter o repertório e tocar com outras pessoas.</div>';
    return `<div class="c"><div class="m">${r.tipo === 'dificuldade' ? 'Dificuldade para trabalhar agora' : r.tipo === 'revisao' ? 'Revisão recomendada' : 'Próximo passo'}</div><h2 style="margin:4px 0">${E(r.problema)}</h2><dl style="margin:0"><dt class="m">Por que isso acontece</dt><dd style="margin:0 0 8px">${E(r.porque || '')}</dd><dt class="m">Habilidade que precisa melhorar</dt><dd style="margin:0 0 8px">${E(r.melhorar || '')}</dd><dt class="m">O que fazer</dt><dd style="margin:0 0 8px">${E(r.exercicio || '')}</dd><dt class="m">Como saber se melhorou</dt><dd style="margin:0">${E(r.verificar || '')}</dd></dl>${r.hab ? `<div class="r"><button class="p" data-asc="abre:${r.hab}">Abrir a aula</button></div>` : r.musica ? '<div class="r"><button class="p" data-tab="musicas">Abrir as músicas</button></div>' : ''}</div>`;
  }
  function prof() {
    const a = A(), d = N.diagnosticos(a, agora()), rev = N.revisoes(a, agora()), rec = N.recomenda(a, agora());
    return `<h1>Seu professor recomenda</h1>${blocoRec(rec)}${d.length > 1 ? `<h2>Outras dificuldades</h2>${d.slice(1, 5).map(x => `<div class="c"><b>${E(x.problema)}</b><div class="m">${E(x.exercicio)}</div>${x.hab ? `<button data-asc="abre:${x.hab}">Abrir a aula</button>` : ''}</div>`).join('')}` : ''}<h2>Revisões pendentes</h2>${rev.length ? rev.slice(0, 6).map(x => `<div class="c"><b>${E(nome(x.id))}</b><div class="m">${E(x.motivo)}</div><button data-asc="abre:${x.id}">Revisar</button></div>`).join('') : '<div class="c m">Nenhuma revisão pendente agora.</div>'}`;
  }

  /* ---------- início ---------- */
  function inicio() {
    const a = A(), h = new Date().getHours(), r = N.resumo(a), prox = N.proxima(a), rec = N.recomenda(a, agora()), rev = N.revisoes(a, agora());
    const hp = prox && a.hab[prox.id], ok = hp ? hp.ok : 0;
    const niveis = cat.NIVEIS.map((nm, i) => { const x = N.resumoNivel(a, i); return `<div class="m">${E(nm)}: ${x.prontas}/${x.total}</div>`; }).join('');
    return `<div class="home"><div class="m">${h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'}</div><h1>ASC Academy</h1>
${a.salvarFalhou ? '<div class="c" role="alert"><b>Atenção:</b> não consegui salvar o seu progresso neste aparelho. Libere espaço de armazenamento ou saia do modo privado.</div>' : ''}
<div class="c"><div class="m">Continuar aprendendo</div>${prox ? `<h2 style="margin:4px 0">${E(prox.t)}</h2><div class="m">${E(prox.obj)}</div><div class="r">${bd(N.status(a, prox.id))}<span class="m">${ok} de ${prox.par.n} tentativas válidas</span></div><button class="p entrar" style="width:100%" data-asc="abre:${prox.id}">Continuar</button>` : '<b>Você concluiu a trilha. Parabéns!</b>'}</div>
<div class="c"><div class="m">Aula recomendada</div><div>O app monta a aula de hoje com o que você mais precisa: aquecimento, revisão, habilidade prioritária e teste.</div><div class="r" role="group" aria-label="Duração">${R.TEMPOS.map(v => `<button data-dur="${v}" aria-pressed="${S.dur === v}">${v} min</button>`).join('')}</div><button class="p" style="width:100%" data-tab="hoje">Ver a aula de ${S.dur} minutos</button></div>
${rec.tipo !== 'fim' ? `<div class="c"><div class="m">Seu professor recomenda</div><b>${E(rec.problema)}</b><div class="m">${E(rec.exercicio || '')}</div><div class="r"><button data-tab="prof">Ver a recomendação completa</button></div></div>` : ''}
<div class="c"><div class="m">Progresso real</div><b>${r.dominadas} dominadas, ${r.consolidacao} em consolidação, ${r.emCurso} em estudo</b> <span class="m">de ${r.total} habilidades</span><progress max="${r.total}" value="${r.dominadas + r.consolidacao}"></progress><details><summary class="m">Ver por nível</summary>${niveis}</details></div>
${rev.length ? `<div class="c"><div class="m">Revisões pendentes: ${rev.length}</div>${rev.slice(0, 2).map(x => `<button data-asc="abre:${x.id}" style="margin:4px 4px 0 0">Revisar: ${E(nome(x.id))}</button>`).join('')}</div>` : ''}
<div class="stats"><div class="c"><b>${streak()}</b><span class="m">dias seguidos</span></div><div class="c"><b>${totalMin()}</b><span class="m">minutos</span></div><div class="c"><b>${Math.floor(xp() / 500) + 1}</b><span class="m">nível de dedicação</span></div></div>
<div class="tiles"><button data-tab="trilha"><b>Trilha</b><small>Todas as habilidades</small></button><button data-tab="afinar"><b>Afinador</b><small>Afine pelo microfone</small></button><button data-tab="ritmo"><b>Metrônomo</b><small>Clique e batidas</small></button><button data-tab="config"><b>Configurações</b><small>Versão e atualização</small></button></div><div class="m" style="text-align:center">versão ${versaoTxt()}</div></div>`;
  }

  /* ---------- aula do dia ---------- */
  function musicaPronta() {
    const l = todas().map(x => ({ x, r: Mu.req(x, A()) })).filter(o => o.r.pronta && o.r.acordes.length >= 2).sort((p, q) => q.r.pts - p.r.pts).slice(0, 6); if (!l.length) return null;
    const o = l[new Date().getDate() % l.length]; return { n: o.x.n, ch: o.r.acordes.slice(0, 4), pat: BAT[o.x.b][1], bpm: o.r.bpm };
  }
  const plano = () => R.rotina(A(), S.dur, agora(), { musica: musicaPronta() });
  function aulaHome() {
    const p = plano(), min = Math.floor((S.log[day()] || 0) / 60); let dias = '';
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const m = Math.floor((S.log[day(d)] || 0) / 60); dias += `<div style="flex:1;text-align:center"><div style="height:60px;display:flex;align-items:flex-end"><div style="width:100%;height:${Math.min(100, m / 45 * 100)}%;background:var(--ac)"></div></div><div class="m">${'DSTQQSS'[d.getDay()]}<br>${m}</div></div>`; }
    return `<div class="hero"><h1>${streak() ? streak() + ' dia(s) seguidos' : 'Bora tocar?'}</h1>${rosa(min)}<button class="p" data-a="go">Iniciar aula</button></div><div class="r" role="group" aria-label="Duração">${R.TEMPOS.map(v => `<button data-dur="${v}" aria-pressed="${S.dur === v}">${v} min</button>`).join('')}</div><div class="tiles"><button data-tab="afinar">Afinador</button><button data-tab="ritmo">Metrônomo</button><button data-tab="prof">Seu professor</button></div>${p.explica.map(e => `<div class="c m">${E(e)}</div>`).join('')}<h2>Roteiro de hoje</h2>${p.itens.map((x, i) => `<div class="song"><div class="cover" style="--h:${i % 2 ? '#7dd3fc' : '#5eead4'}">${i + 1}</div><span><b>${E(x.t)}</b><small>${Math.round(x.m * 10) / 10} min · ${E(x.why)}</small></span></div>`).join('')}<h2>Últimos 7 dias</h2><div class="c" style="display:flex;gap:6px">${dias}</div>`;
  }

  /* ---------- treinos por habilidade e prática livre ---------- */
  const primeira = pred => cat.ordem.find(s => pred(s) && N.liberada(A(), s.id) && !N.pronta(A(), s.id)) || cat.ordem.filter(pred).filter(s => N.pronta(A(), s.id)).pop() || null;
  function treinosExtra() {
    const a = A(), rec = N.recomenda(a, agora()), CATS = [
      ['Montagem de acordes', s => s.tipo === 'acorde'], ['Troca de acordes', s => s.tipo === 'troca'], ['Independência dos dedos', s => s.id === 'n5.indep'], ['Coordenação das mãos', s => ['n3.mao', 'n3.abafada', 'n3.troca-bat'].includes(s.id)],
      ['Ritmo', s => s.bat !== undefined], ['Palhetada', s => s.id === 'n5.pal'], ['Dedilhado', s => ['n5.arp', 'n5.dedil'].includes(s.id)]];
    const itens = CATS.map(([t, f]) => { const s = primeira(f); return { t, s, rec: s && rec.hab === s.id }; });
    itens.sort((x, y) => y.rec - x.rec);
    const livres = [['Memorização de acordes', 'memoria'], ['Leitura de cifras', 'cifra'], ['Leitura de tablaturas', 'tab'], ['Reconhecimento de notas (letras)', 'nota']];
    return `<h2>Exercícios por habilidade</h2><div class="m">O app destaca o que combina com a sua dificuldade agora.</div>${itens.map(i => i.s ? `<button class="song" data-asc="abre:${i.s.id}"><span style="flex:1"><b>${i.t}</b>${i.rec ? ' <span class="bd">Recomendado agora</span>' : ''}<small>${E(i.s.t)} · ${N.grupo(N.status(a, i.s.id))}</small></span></button>` : `<div class="c m">${i.t}: ainda sem exercício disponível.</div>`).join('')}<h2>Prática livre</h2><div class="m">Não muda o seu domínio: serve para treinar.</div><div class="r">${livres.map(([t, k]) => `<button data-asc="livre:${k}">${t}</button>`).join('')}<button data-g="ouvido">Percepção auditiva (ouvido)</button><button data-g="nota">Notas no braço</button></div>`;
  }
  function livre() {
    const L = U.livre; if (!L) return '<button data-tab="treinos">Voltar</button>';
    if (L.i >= L.q.length) return `<h1>Prática livre</h1><div class="c" role="status"><b>${L.certas} de ${L.q.length}</b> certas.<div class="m">Esta prática não altera o seu domínio.</div></div><div class="r"><button class="p" data-asc="livre:${L.k}">Mais seis perguntas</button><button data-tab="treinos">Voltar aos treinos</button></div>`;
    const q = L.q[L.i]; let dg = ''; if (q.ch) { dg = chord(q.ch); if (q.semNome) dg = dg.replace(/<b>[^<]*<\/b>/, '').replace(/aria-label="[^"]*"/, 'aria-label="diagrama de acorde"'); dg = `<div class="r" style="justify-content:center">${dg}</div>`; }
    return `<button data-tab="treinos">Sair</button><h1>Prática livre</h1><div class="m">Pergunta ${L.i + 1} de ${L.q.length}</div><div class="c"><b>${nl(q.q)}</b>${dg}</div><div class="r" style="flex-direction:column;align-items:stretch">${q.o.map((o, k) => `<button data-asc="lr:${k}" ${L.fb ? 'disabled' : ''}>${L.fb ? (k === q.a ? '✓ ' : k === L.fb.k ? '✗ ' : '') : ''}${E(o)}</button>`).join('')}</div>${L.fb ? `<div class="c" role="status">${L.fb.ok ? '<b>Certo.</b>' : '<b>Quase.</b> Era: ' + E(q.o[q.a])}</div><button class="p" data-asc="ln">${L.i + 1 >= L.q.length ? 'Ver resultado' : 'Próxima'}</button>` : ''}`;
  }

  /* ---------- músicas ---------- */
  const mrot = x => { const r = Mu.req(x, A()); return r.rotulo + (r.pronta ? ' · você já pode tocar' : ' · faltam ' + r.faltam.length + ' habilidade(s)'); };
  const MF = [['pronta', 'Pelo meu nível'], ['2', '2 acordes'], ['3', '3 acordes'], ['4', '4 acordes'], ['pestana', 'Com pestana']];
  const mchips = () => `<div class="r" role="group" aria-label="Filtro por habilidade">${MF.map(([k, t]) => `<button data-asc="mf:${k}" aria-pressed="${lib.f === k}">${t}</button>`).join('')}</div>`;
  const mf = x => { if (!lib.f) return true; const r = Mu.req(x, A()); return lib.f === 'pronta' ? r.pronta : lib.f === 'pestana' ? r.pestana : lib.f === '4' ? r.acordes.length >= 4 && !r.pestana : String(r.acordes.length) === lib.f && !r.pestana; };
  function musicaCard(x) {
    const a = A(), r = Mu.req(x, a), m = a.musicas[Mu.chave(x)] || { etapas: [0, 0, 0] };
    const et = Mu.ETAPAS.map((t, k) => `<div class="r"><span style="flex:1"><b>${k + 1}. ${E(t)}</b><span class="m"> · ${m.etapas[k] || 0} vez(es)</span></span>${k < 2 ? `<button data-asc="mtoca:${k}">Tocar junto</button>` : ''}<button data-asc="mreg:${k}:1">Consegui</button><button data-asc="mreg:${k}:0">Ainda não</button></div>`).join('');
    return `<div class="c"><h3>Esta música e as suas habilidades</h3><div><b>${r.rotulo}</b> <span class="m">(considera trocas, batida, andamento e pestana, não só a quantidade de acordes)</span></div><div class="m">Andamento recomendado: ${r.bpm} BPM. Para aprender, comece perto de ${Math.round(r.bpm * 0.7)} BPM.${r.trechoDificil ? ' Troca mais difícil: ' + r.trechoDificil.join(' e ') + '.' : ''}${r.estrutura.length ? ' Estrutura: ' + E(r.estrutura.join(', ')) + '.' : ''}</div>${r.pronta ? '<div style="margin-top:8px">✓ Você já tem as habilidades que esta música pede.</div>' : `<div style="margin-top:8px"><b>Ainda faltam:</b> você pode tocar assim mesmo, mas estes exercícios ajudam.<ul>${r.faltam.map(f => `<li>${E(f.t)} <button data-asc="abre:${f.id}">Exercício preparatório</button></li>`).join('')}</ul></div>`}<h3>Passo a passo da música</h3>${et}</div>`;
  }

  /* ---------- cliques ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-asc]'); if (!b) return; const p = b.dataset.asc.split(':'), v = p[0];
    if (ASC.teste.acao(p, b)) return;
    if (v === 'abre') abre(p.slice(1).join(':')); else if (v === 'trilha') ir('trilha'); else if (v === 'aula') { U.modo = 'aula'; ir('licao'); }
    else if (v === 'teste') { const daAula = !!p[1]; if (daAula) abre(p.slice(1).join(':')); if (!N.liberada(A(), U.sk) || (!daAula && N.pratFalta(A(), U.sk))) { render(); return; } flush(); ASC.teste.inicia(U.sk); ir('licao'); }
    else if (v === 'prox') { const i = proximaId(); i ? abre(i) : ir('trilha'); }
    else if (v === 'prat') { const pr = U.pr; if (pr.on) { flush(); render(); } else { pr.on = true; pr.t0 = agora(); pr.id = setInterval(() => { const el = document.getElementById('prt'); if (el) el.textContent = fmt(Math.round((A().hab[U.sk] ? A().hab[U.sk].prat : 0) + (agora() - pr.t0) / 1000)); }, 1000); render(); } }
    else if (v === 'fala') fala(textoVoz(cat.get(U.sk)));
    else if (v === 'ouve') { const n = p[2], a = ctx(), f = D.CH[n]; if (!f) return; if (p[1] === 'acorde') strum(n, false, .25); else if (p[1] === 'abafado') strum(n, false, .22, .1); else [...f].forEach((c, i) => { if (c !== 'x') pluck(D.hz(D.MIDI[i] + +c), a.currentTime + .1 + [...f].slice(0, i).filter(z => z !== 'x').length * .6, .5, null, true); }); }
    else if (v === 'livre') { U.livre = { k: p[1], q: Q.sorteia(p[1], 6), i: 0, certas: 0, fb: null }; ir('livre'); }
    else if (v === 'lr') { const L = U.livre; if (L.fb) return; const ok = +p[1] === L.q[L.i].a; if (ok) L.certas++; L.fb = { k: +p[1], ok }; render(); }
    else if (v === 'ln') { U.livre.i++; U.livre.fb = null; render(); scrollTo(0, 0); }
    else if (v === 'mf') { lib.f = lib.f === p[1] ? null : p[1]; render(); }
    else if (v === 'mreg') { const x = todas()[lib.open]; Mu.registra(A(), x, +p[1], p[2] === '1', agora()); salva(); render(); }
    else if (v === 'mtoca') { const x = todas()[lib.open], r = Mu.req(x, A()); cfg.seq = Mu.sequencia(x).join(' '); cfg.b = x.b; S.bpm = Math.round(r.bpm * (+p[1] ? 1 : 0.7)); save(); tab = 'tocar'; render(); scrollTo(0, 0); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { ASC.audio.para(); ASC.teste.sair(); flush(); } });
  function zera() { U.sk = null; U.t = null; ASC.A = N.novo(); ASC.A.mig = { de: 'zerado', em: agora(), itens: 0 }; salva(); }
  function fimTeste() { /* nada a limpar */ }
  /* ao sair da aula: fecha o cronômetro de prática, o microfone e os timers do teste */
  function deixa() { flush(); ASC.teste.sair(); }

  ASC.tela = { init, inicio, trilha, licao, prof, aulaHome, plano, treinosExtra, livre, mrot, mchips, mf, musicaCard, xpExtra, zera, fimTeste, deixa, ir, abre };
  if (typeof module !== 'undefined') module.exports = ASC;
})(typeof window !== 'undefined' ? window : globalThis);
