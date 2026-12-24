/* Executa todos os arquivos tests/*.test.js. Sai com erro se algum teste falhar. */
const fs = require('fs'), path = require('path'), assert = require('assert');
let ok = 0, ruim = 0;
global.teste = (nome, f) => { try { f(); ok++; console.log('  ok  ' + nome); } catch (e) { ruim++; console.log('FALHA ' + nome + '\n      ' + (e.stack || e).toString().split('\n').slice(0, 4).join('\n      ')); } };
global.assert = assert;
for (const f of fs.readdirSync(__dirname).filter(x => x.endsWith('.test.js')).sort()) { console.log('\n# ' + f); require(path.join(__dirname, f)); }
console.log('\n' + ok + ' ok, ' + ruim + ' falhas'); process.exit(ruim ? 1 : 0);
