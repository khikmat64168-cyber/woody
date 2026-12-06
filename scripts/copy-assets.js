// tsc faqat .ts fayllarni dist/ ga chiqaradi. EJS view'lar va statik
// public/ fayllar ham dist/ ichida bo'lishi kerak, chunki app.ts ularni
// __dirname (dist/) ga nisbatan qidiradi.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
for (const dir of ['views', 'public']) {
  const from = path.join(root, 'src', dir);
  const to = path.join(root, 'dist', dir);
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(from, to, { recursive: true });
  console.log(`copied src/${dir} -> dist/${dir}`);
}
