/* Dados compartilhados: formas dos acordes, dedos e batidas. Fonte única (o index.html usa daqui). */
(function (g) {
  const ASC = g.ASC = g.ASC || {};
  /* 6 caracteres, da 6ª corda (grave) para a 1ª (fina). x = não toca, 0 = solta */
  const CH = {
    C: 'x32010', D: 'xx0232', E: '022100', G: '320003', A: 'x02220', Am: 'x02210', Em: '022000', Dm: 'xx0231',
    A7: 'x02020', D7: 'xx0212', E7: '020100', B7: 'x21202', F: '133211', Bm: 'x24432',
    G7: '320001', Cmaj7: 'x32000', Am7: 'x02010', Em7: '022030', Dm7: 'xx0211', Fmaj7: 'xx3210',
    A5: 'x022xx', E5: '022xxx', D5: 'xx023x', G5: '355xxx', C5: 'x355xx',
    C7: 'x32310', Gm: '355333', 'F#m': '244222',
    'C/E': '032010', 'G/B': 'x20003', 'D/F#': '2x0232', Fp: 'xx3211'
  };
  /* dedos: [corda (1 fina ... 6 grave), casa, dedo]. 'P' = pestana: ['P', casa, dedo, cordaGrave, cordaFina] */
  const DEDOS = {
    Em: [[5, 2, 2], [4, 2, 3]], Am: [[2, 1, 1], [4, 2, 2], [3, 2, 3]], A: [[4, 2, 1], [3, 2, 2], [2, 2, 3]],
    D: [[3, 2, 1], [1, 2, 2], [2, 3, 3]], E: [[3, 1, 1], [5, 2, 2], [4, 2, 3]], Dm: [[1, 1, 1], [3, 2, 2], [2, 3, 3]],
    C: [[2, 1, 1], [4, 2, 2], [5, 3, 3]], G: [[5, 2, 2], [6, 3, 3], [1, 3, 4]],
    A7: [[4, 2, 1], [2, 2, 2]], G7: [[6, 3, 3], [5, 2, 2], [1, 1, 1]], D7: [[3, 2, 2], [2, 1, 1], [1, 2, 3]], E7: [[5, 2, 2], [3, 1, 1]],
    B7: [[5, 2, 2], [4, 1, 1], [3, 2, 3], [1, 2, 4]],
    F: [['P', 1, 1, 6, 1], [5, 3, 3], [4, 3, 4], [3, 2, 2]], Bm: [['P', 2, 1, 5, 1], [4, 4, 3], [3, 4, 4], [2, 3, 2]],
    Fp: [[4, 3, 3], [3, 2, 2], ['P', 1, 1, 2, 1]]
  };
  /* batidas: prefixo 2, 3 ou 6 = compasso 2/4, 3/4 ou 6/8; sem prefixo = 4/4. s = cada passo é uma semicolcheia.
     D baixo, U cima, u cima curto, B baixo na corda grave, b baixo alternado, X acorde abafado, M baixo abafado, - mão passa sem tocar */
  const BAT = [['Só para baixo', 'D-D-D-D-'], ['Pop universal / balada', 'D-DU-UDU'], ['Pop com baixo nos 4 tempos', 'D-DUD-DU'], ['Valsa (3/4)', '3B-D-D-'],
    ['Guarânia (3 tempos, lenta)', '3B-D-DU'], ['Vanerão caipira (↓ tic ↑ tic ↑)', '2sD---XuXu'], ['Baixo e rasgueado (palheta)', 'B-DUb-DU'], ['Balada em 6/8', '6D-DUDU'],
    ['Xote', 'B-U-X-U-'], ['Baião (mesma célula do xote, mais rápida)', '2BUXU'], ['Samba', 'B-DUBXDU'], ['Bossa nova', 'B-DD-DB-'],
    ['Reggae 1 (↓ abafado, ↑ no contratempo)', 'MuMuMuMu'], ['Reggae 3 (a mais comum: ↓ e ↑↑)', 'sM-uuM-uuM-uuM-uu'], ['Vanerão simples (↓ tic ↓ tic)', '2DXDX']];
  const BPMS = [70, 70, 75, 90, 60, 120, 85, 65, 90, 100, 100, 75, 70, 70, 120];
  const pm = p => {
    p = p || 'DUDUDUDU';
    const m = /^[236]/.test(p) ? p[0] : '4';
    let s = m === '4' ? p : p.slice(1);
    const f = s[0] === 's'; if (f) s = s.slice(1);
    return { s, n: s.length, m, f, dt: f ? 15 : 30,
      lab: f ? Array.from({ length: s.length }, (_, i) => i % 4 === 0 ? String(i / 4 + 1) : ['', 'e', '&', 'a'][i % 4]) : { '4': ['1', 'e', '2', 'e', '3', 'e', '4', 'e'], '2': ['1', 'e', '2', 'e'], '3': ['1', 'e', '2', 'e', '3', 'e'], '6': ['1', 'la', 'li', '2', 'la', 'li'] }[m],
      st: i => f ? i % 4 === 0 : m === '6' ? i % 3 === 0 : i % 2 === 0 };
  };
  const CIFRA = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const MIDI = [40, 45, 50, 55, 59, 64];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  ASC.dados = { CH, DEDOS, BAT, BPMS, pm, CIFRA, MIDI, hz };
  if (typeof module !== 'undefined') module.exports = ASC;
})(typeof window !== 'undefined' ? window : globalThis);
