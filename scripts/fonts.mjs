/**
 * サイトで実際に使っている文字だけを入れた日本語フォントを作る（ビルドの直前に自動で動く）。
 * Google Fonts の日本語は 100 以上のファイルに分かれていて、読み込みの途中で
 * 1 つの言葉の中に別の書体が混ざって見える。1 ファイルにまとめて、それを防ぐ。
 */
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import subsetFont from 'subset-font';

const ROOT = join(import.meta.dirname, '..');
const FROM = join(ROOT, 'node_modules/@expo-google-fonts/zen-kaku-gothic-new');
const OUT = join(ROOT, 'src/fonts');

const chars = new Set();
const range = (a, b) => { for (let i = a; i <= b; i++) chars.add(String.fromCodePoint(i)); };
range(0x20, 0x7e); // 英数字
range(0x3000, 0x30ff); // 約物・ひらがな・カタカナ
range(0xff01, 0xff5e); // 全角の英数字と記号

for (const e of await readdir(join(ROOT, 'src'), { recursive: true, withFileTypes: true })) {
  if (e.isFile() && /\.(tsx?|json)$/.test(e.name)) for (const c of await readFile(join(e.parentPath, e.name), 'utf8')) chars.add(c);
}

await mkdir(OUT, { recursive: true });
const text = [...chars].join('');
await Promise.all([['400Regular', 400], ['700Bold', 700]].map(async ([dir, weight]) => {
  const font = await subsetFont(await readFile(join(FROM, dir, `ZenKakuGothicNew_${dir}.ttf`)), text, { targetFormat: 'woff2' });
  await writeFile(join(OUT, `jp-${weight}.woff2`), font);
  console.log(`jp-${weight}.woff2 ${chars.size}字 ${Math.round(font.length / 1024)}KB`);
}));
