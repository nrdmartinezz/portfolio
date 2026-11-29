import fs from 'node:fs';

const h = fs.readFileSync(process.env.TEMP + '/thanks.html', 'utf8');
const needle = 'meetings-iframe-container"';
let i = 0;
let n = 0;
while ((i = h.indexOf(needle, i)) !== -1 && n < 6) {
  console.log('\n--- match', n, 'at', i, '---');
  console.log(h.slice(Math.max(0, i - 180), i + 220));
  i += needle.length;
  n += 1;
}
