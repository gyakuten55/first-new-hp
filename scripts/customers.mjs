// 納車写真の縮小版（-s 幅400、-m 幅800）を作る。まだ無いものだけを作るので、何度実行してもよい
import { existsSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const DIR = path.join(import.meta.dirname, '../public/img/customers');
let made = 0;
for (const file of (await readdir(DIR)).filter((f) => /^\d+\.webp$/.test(f))) {
  for (const [suffix, width] of [['s', 400], ['m', 800]]) {
    const out = path.join(DIR, file.replace('.webp', `-${suffix}.webp`));
    if (existsSync(out)) continue;
    await sharp(path.join(DIR, file)).resize(width).webp({ quality: 74 }).toFile(out);
    made++;
  }
}
console.log(`縮小版を ${made} 枚作りました`);
