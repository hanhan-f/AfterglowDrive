import {build} from 'esbuild';
import {copyFileSync,lstatSync, readdirSync, readFileSync} from 'node:fs';

for(const kind of ['ambulance','truck','nitro','stunt'])
  copyFileSync('src/art/vehicles/'+kind+'.glb','fleet/'+kind+'.bin');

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

// 按本地文件原始字节估算，便于发现误放进主包的资源。
const {subpackages} = JSON.parse(readFileSync('game.json', 'utf8'));
const {packOptions} = JSON.parse(readFileSync('project.config.json', 'utf8'));
const ignored = new Set(['.git', 'project.config.json', 'project.private.config.json',
  ...packOptions.ignore.map(item => item.value)]);

function fileBytes(path) {
  if (ignored.has(path)) return 0;
  const stat = lstatSync(path);
  if (!stat.isDirectory()) return stat.isFile() ? stat.size : 0;
  return readdirSync(path).reduce((sum, name) => sum + fileBytes(path + '/' + name), 0);
}

const sizes = new Map();
for (const {name, root} of subpackages) {
  const folder = root.replace(/\/$/, '');
  sizes.set(name, fileBytes(folder));
  ignored.add(folder);
}
const main = readdirSync('.').reduce((sum, name) => sum + fileBytes(name), 0);
const total = [...sizes.values()].reduce((sum, bytes) => sum + bytes, main);
const mib = bytes => (bytes / 1048576).toFixed(2) + ' MiB';
console.log('本地包体积估算', '主包', mib(main), '合计', mib(total));
for (const [name, bytes] of sizes) console.log('  ', name, mib(bytes));
