import { build, context } from 'esbuild';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const watch = process.argv.includes('--watch');
const minify = process.argv.includes('--minify');

const options = {
  entryPoints: [resolve(root, 'src/main.js')],
  outfile: resolve(root, 'game.js'),
  bundle: true,
  format: 'esm',
  target: ['es2020'],
  nodePaths: [resolve(root, 'tools/node_modules')],
  define: { 'process.env.NODE_ENV': '"production"' },
  minify,
  sourcemap: false,
  logLevel: 'info',
  banner: { js: '/* THOR — Le Serment du Tonnerre | build généré depuis src/ */' },
};

if (watch) {
  const ctx = await context(options);
  await ctx.watch();
  console.log('Build en veille — modifiez src/ puis rechargez la page.');
} else {
  await build(options);
  console.log('Build terminé : game.js');
}
