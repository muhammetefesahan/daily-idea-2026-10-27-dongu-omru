// Döngü Ömrü: ekrana dokunmayan hesaplar (test.mjs bunları sınar)
// Sınır sayıları örnektir; kendi cihazımın kutusunda ya da sitesinde yazan sayıyı kullanmalıyım.

const DAY = 86400000;
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export const PRESETS = [
  { id: 'katlama', ad: 'Katlanabilir ekran', birim: 'katlama', sinir: 75000, gunluk: 60 },
  { id: 'batarya', ad: 'Telefon bataryası (%80 sağlığa kadar)', birim: 'tam şarj', sinir: 800, gunluk: 1 },
  { id: 'klavye', ad: 'Klavye tuşu', birim: 'basış', sinir: 50000000, gunluk: 3000 },
  { id: 'fare', ad: 'Fare sol tuşu', birim: 'tık', sinir: 20000000, gunluk: 4000 },
  { id: 'kol', ad: 'Oyun kolu düğmesi', birim: 'basış', sinir: 1000000, gunluk: 1500 }
];

export function parseIso(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(t);
  if (d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return null;
  return t / DAY;
}
export const isoOf = day => new Date(day * DAY).toISOString().slice(0, 10);
export function trDate(iso) {
  const d = new Date(parseIso(iso) * DAY);
  return `${d.getUTCDate()} ${AYLAR[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function fmtNum(n) {
  return Math.round(n).toLocaleString('tr-TR');
}

export function fmtSure(days) {
  if (!Number.isFinite(days)) return 'sonsuza kadar';
  if (days < 1) return 'bugün';
  if (days < 60) return `${Math.round(days)} gün`;
  const y = days / 365.2425;
  if (y < 2) return `${Math.round(days / 30.44)} ay`;
  return `${y.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} yıl`;
}

// Bir eşyanın durumu: ne kadarını kullandım, ne kadar kaldı, ne zaman biter
export function status(item, todayIso) {
  const sinir = Number(item.sinir), gunluk = Number(item.gunluk);
  if (!(sinir > 0)) throw new Error('Sınır sıfırdan büyük olmalı.');
  if (!(gunluk >= 0)) throw new Error('Günlük kullanım eksi olamaz.');
  const today = parseIso(todayIso);
  const bought = parseIso(item.alis) ?? today;
  const gecenGun = Math.max(0, today - bought);
  const kullanilan = Math.min(sinir, gecenGun * gunluk + Math.max(0, Number(item.ekKullanim) || 0));
  const kalan = sinir - kullanilan;
  const kalanGun = gunluk > 0 ? kalan / gunluk : Infinity;
  const toplamGun = gunluk > 0 ? sinir / gunluk : Infinity;
  return {
    kullanilan,
    kalan,
    yuzde: kullanilan / sinir * 100,
    kalanGun,
    toplamGun,
    bitis: Number.isFinite(kalanGun) ? isoOf(today + Math.ceil(kalanGun)) : null,
    bitti: kalan <= 0
  };
}

// "Günde %x daha az kullansam" ne kadar uzar?
export function whatIf(item, todayIso, azaltYuzde) {
  // Geçmişte kullandığım değişmez; sadece bundan sonraki günlük kullanım azalır
  const now = status(item, todayIso);
  const yeniGunluk = Number(item.gunluk) * (1 - azaltYuzde / 100);
  const sonraGun = yeniGunluk > 0 ? now.kalan / yeniGunluk : Infinity;
  return { onceGun: now.kalanGun, sonraGun, kazanc: sonraGun - now.kalanGun };
}

/* ---------- sayaç kayıtları ---------- */

// kayitlar: { '2026-10-27': 54, ... }
export function addCount(kayitlar, todayIso, n = 1) {
  const out = { ...kayitlar };
  out[todayIso] = Math.max(0, (out[todayIso] || 0) + n);
  return out;
}

// Bugün hariç son günlerin ortalaması (bugün henüz bitmedi)
export function dailyAverage(kayitlar, todayIso, gun = 7) {
  const today = parseIso(todayIso);
  const vals = [];
  for (let i = 1; i <= gun; i++) {
    const k = isoOf(today - i);
    if (k in kayitlar) vals.push(kayitlar[k]);
  }
  if (!vals.length) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

export function lastDays(kayitlar, todayIso, gun = 7) {
  const today = parseIso(todayIso);
  return Array.from({ length: gun }, (_, i) => {
    const k = isoOf(today - (gun - 1 - i));
    return { tarih: k, adet: kayitlar[k] || 0, bugun: i === gun - 1 };
  });
}

export function cleanItems(list) {
  const out = [];
  for (const r of Array.isArray(list) ? list : []) {
    const ad = String(r.ad || '').trim().slice(0, 40);
    const sinir = Number(r.sinir), gunluk = Number(r.gunluk);
    if (!ad || !(sinir > 0) || !(gunluk >= 0)) continue;
    out.push({
      id: String(r.id || ad).slice(0, 40),
      ad,
      birim: String(r.birim || 'kullanım').slice(0, 20),
      sinir,
      gunluk,
      alis: parseIso(r.alis) !== null ? r.alis : '',
      ekKullanim: Math.max(0, Number(r.ekKullanim) || 0),
      kayitlar: r.kayitlar && typeof r.kayitlar === 'object' ? Object.fromEntries(Object.entries(r.kayitlar).filter(([k, v]) => parseIso(k) !== null && Number(v) >= 0).map(([k, v]) => [k, Math.round(Number(v))])) : {}
    });
  }
  return out;
}

export function exportBackup(items) { return JSON.stringify({ surum: 1, esyalar: cleanItems(items) }, null, 2); }
export function importBackup(text) {
  let d;
  try { d = JSON.parse(text); } catch { throw new Error('Bu dosya JSON değil.'); }
  if (!d || !Array.isArray(d.esyalar)) throw new Error('Yedekte eşya listesi yok.');
  return cleanItems(d.esyalar);
}

// Örnek eşyalar ve tarihler uydurmadır
export const SAMPLE = [
  { id: 'katlama', ad: 'Katlanabilir telefonum', birim: 'katlama', sinir: 75000, gunluk: 60, alis: '2025-03-01', kayitlar: { '2026-10-24': 58, '2026-10-25': 71, '2026-10-26': 64 } },
  { id: 'batarya', ad: 'Telefon bataryam', birim: 'tam şarj', sinir: 800, gunluk: 1.2, alis: '2025-03-01', kayitlar: {} },
  { id: 'fare', ad: 'Oyun faremin sol tuşu', birim: 'tık', sinir: 20000000, gunluk: 6000, alis: '2024-09-15', kayitlar: {} }
];
