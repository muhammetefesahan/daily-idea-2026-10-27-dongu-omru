import assert from 'node:assert/strict';
import {
  PRESETS, SAMPLE, parseIso, isoOf, trDate, fmtNum, fmtSure, status, whatIf,
  addCount, dailyAverage, lastDays, cleanItems, exportBackup, importBackup
} from './core.mjs';

let checks = 0;
const ok = fn => { fn(); checks++; };
const T = '2026-10-27';

// 1. Tarih ve yazım
ok(() => assert.equal(isoOf(parseIso(T)), T));
ok(() => assert.equal(parseIso('2026-02-30'), null));
ok(() => assert.equal(trDate(T), '27 Ekim 2026'));
ok(() => assert.equal(fmtNum(75001), '75.001'));
ok(() => assert.equal(fmtSure(45), '45 gün'));
ok(() => assert.equal(fmtSure(300), '10 ay'));
ok(() => assert.equal(fmtSure(1250), '3,4 yıl'));
ok(() => assert.equal(fmtSure(Infinity), 'sonsuza kadar'));

// 2. Reddit'teki sayı: 75.001 katlama, günde 60 katlamayla yaklaşık 3,4 yıl
const yeni = status({ ad: 'X', sinir: 75001, gunluk: 60 }, T);
ok(() => assert.equal(yeni.kullanilan, 0));
ok(() => assert.equal(fmtSure(yeni.toplamGun), '3,4 yıl'));
ok(() => assert.equal(Math.round(yeni.kalanGun), 1250));

// 3. Alış tarihine göre kullanılan
const k = status(SAMPLE[0], T);                // 1 Mart 2025'ten beri 605 gün × 60
ok(() => assert.equal(k.kullanilan, 36300));
ok(() => assert.equal(Math.round(k.yuzde * 10) / 10, 48.4));
ok(() => assert.equal(k.kalanGun, 645));
ok(() => assert.equal(k.bitis, '2028-08-02'));

// 4. Ömrü dolan eşya
const b = status({ ad: 'B', sinir: 100, gunluk: 10, alis: '2026-01-01' }, T);
ok(() => assert.equal(b.bitti, true));
ok(() => assert.equal(b.kullanilan, 100));
ok(() => assert.equal(b.yuzde, 100));

// 5. Hiç kullanılmayan eşya bitmez
ok(() => assert.equal(status({ ad: 'C', sinir: 10, gunluk: 0 }, T).bitis, null));
ok(() => assert.throws(() => status({ ad: 'D', sinir: 0, gunluk: 1 }, T), /Sınır/));

// 6. Daha az kullanınca ne kadar uzar
const w = whatIf(SAMPLE[0], T, 25);
ok(() => assert.equal(w.onceGun, 645));
ok(() => assert.equal(Math.round(w.sonraGun), 860));         // kalan 38.700 katlama ÷ günde 45
ok(() => assert.equal(Math.round(w.kazanc), 215));
ok(() => assert.equal(whatIf(SAMPLE[0], T, 100).sonraGun, Infinity));

// 7. Sayaç ve ortalama (bugün sayılmaz, çünkü gün bitmedi)
let kay = addCount({}, T, 1);
kay = addCount(kay, T, 10);
kay = addCount(kay, T, -1);
ok(() => assert.equal(kay[T], 10));
ok(() => assert.equal(addCount({}, T, -5)[T], 0));
ok(() => assert.equal(dailyAverage(kay, T), null));
const avg = dailyAverage(SAMPLE[0].kayitlar, T);
ok(() => assert.equal(Math.round(avg * 100) / 100, 64.33));
const ld = lastDays(SAMPLE[0].kayitlar, T, 7);
ok(() => assert.equal(ld.length, 7));
ok(() => assert.equal(ld.at(-1).bugun, true));
ok(() => assert.equal(ld.at(-2).adet, 64));

// 8. Temizleme ve yedek
const c = cleanItems([{ ad: '', sinir: 5, gunluk: 1 }, { ad: 'A', sinir: -1, gunluk: 1 }, { ad: 'B', sinir: 5, gunluk: 1, alis: 'dün', kayitlar: { 'kötü': 3, '2026-10-01': 4 } }]);
ok(() => assert.equal(c.length, 1));
ok(() => assert.equal(c[0].alis, ''));
ok(() => assert.deepEqual(c[0].kayitlar, { '2026-10-01': 4 }));
ok(() => assert.deepEqual(importBackup(exportBackup(SAMPLE)), cleanItems(SAMPLE)));
ok(() => assert.throws(() => importBackup('x'), /JSON değil/));
ok(() => assert.throws(() => importBackup('{}'), /eşya listesi yok/));
ok(() => assert.equal(PRESETS.length, 5));

console.log(`${checks} kontrol geçti.`);

// index.html tek dosya ve kaynaklarla güncel mi (çift tıklayınca çalışsın diye)
{
  const { uret } = await import('./yap.mjs');
  const { readFileSync } = await import('node:fs');
  const h = readFileSync(new URL('index.html', import.meta.url), 'utf8');
  if (h !== await uret()) throw new Error('index.html eski: node yap.mjs çalıştır');
  if (/<script[^>]+src=/.test(h) || /href="style\.css"/.test(h)) throw new Error('index.html ayrı dosya yüklüyor');
  console.log('index.html tek dosya ve güncel.');
}
