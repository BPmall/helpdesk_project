/* node tests/run.js — ทดสอบตัวสร้างแบบและตัวคำนวณ */
const fs = require('fs'), vm = require('vm'), path = require('path'), J = path.join(__dirname, '../js');
const files = ['core', 'catalog', 'parser', 'layout', 'engine'].filter(f => fs.existsSync(`${J}/${f}.js`)), code = files.map(f => fs.readFileSync(`${J}/${f}.js`, 'utf8')).join('\n');
const T = fs.readFileSync(path.join(__dirname, 'cases.js'), 'utf8'); vm.runInNewContext(code + '\n' + T, { console, process, module: undefined, document: undefined, structuredClone });
