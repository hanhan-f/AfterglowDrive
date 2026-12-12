import {build} from 'esbuild';

await build({
  entryPoints: ['src/main.ts'],
  outfile: 'runtime/afterglow.js',
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2018',
  minify: true,
  legalComments: 'eof',
  // GLTFLoader 只用 decode 读取 GLB 的 UTF-8 头，小游戏引擎不一定提供 TextDecoder。
  inject: ['src/platform/decoder.js'],
});
