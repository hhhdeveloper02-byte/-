// بیلد لایه React → یک فایل IIFE (بدون نیاز به سرور یا ماژول؛ index.html مستقیم باز می‌شود)
import { build, context } from 'esbuild';
const opts = {
  entryPoints: ['src/index.jsx'],
  outfile: '../js/react-ui.js',
  bundle: true, format: 'iife', target: ['es2020'], jsx: 'automatic', minify: true, legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  banner: { js: '/* منتورا — لایه React (کد منبع: react/src) */' },
};
if (process.argv.includes('--watch')) { const c = await context(opts); await c.watch(); console.log('watching…'); }
else { await build(opts); console.log('built → js/react-ui.js'); }
