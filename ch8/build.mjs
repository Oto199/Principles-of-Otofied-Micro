// Bundles src/app.js (Three.js + OrbitControls + GSAP) and inlines it into src/page.html,
// producing one self-contained index.html that runs offline and from file://.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

// Same for the students' quiz page: src/quiz.js inlined into src/quiz.html -> quiz.html.
async function page(entry, template, outFile) {
  const out = await build({
    entryPoints: [entry], bundle: true, minify: true, format: 'iife',
    target: 'es2020', write: false, legalComments: 'none',
  });
  const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const html = readFileSync(template, 'utf8').replace('<script>/*__APP__*/</script>', () => `<script>${js}</script>`);
  writeFileSync(outFile, html);
  console.log(`${outFile} written (${(html.length / 1024).toFixed(0)} KB)`);
}
await page('src/app.js', 'src/page.html', 'index.html');
await page('src/quiz.js', 'src/quiz.html', 'quiz.html');
