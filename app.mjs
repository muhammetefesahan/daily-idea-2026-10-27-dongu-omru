// Döngü Ömrü: ekran ve düğmeler
import {
  PRESETS, SAMPLE, status, whatIf, addCount, dailyAverage, lastDays, cleanItems,
  fmtNum, fmtSure, trDate, exportBackup, importBackup
} from './core.mjs';

const $ = id => document.getElementById(id);
const STORE = 'dongu-omru-v1';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

let items = [];
let sel = 0;

function save() { try { localStorage.setItem(STORE, JSON.stringify({ items, sel })); } catch { /* gizli sekme */ } }
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(STORE));
    if (!d) return false;
    items = cleanItems(d.items); sel = Math.min(d.sel || 0, Math.max(0, items.length - 1));
    return items.length > 0;
  } catch { return false; }
}

const color = p => p < 50 ? 'var(--green)' : p < 75 ? 'var(--gold)' : p < 90 ? 'var(--orange)' : 'var(--red)';

function renderList() {
  const t = today();
  $('items').innerHTML = items.map((it, i) => {
    const s = status(it, t);
    return `<li class="${i === sel ? 'on' : ''}" data-i="${i}">
      <div class="row1"><b>${esc(it.ad)}</b><button type="button" class="del" data-del="${i}" aria-label="${esc(it.ad)} sil">✕</button></div>
      <div class="mini"><i style="width:${Math.min(100, s.yuzde).toFixed(1)}%;background:${color(s.yuzde)}"></i></div>
      <small>%${Math.round(s.yuzde)} kullanıldı · ${s.bitti ? 'ömrü doldu' : `kalan ${fmtSure(s.kalanGun)}`} · sınır ${fmtNum(it.sinir)} ${esc(it.birim)}</small>
    </li>`;
  }).join('') || '<li>Henüz eşya yok. "Örnek koy" ya da "+ Eşya ekle".</li>';
}

function renderDetail() {
  const it = items[sel];
  $('detail').hidden = !it;
  if (!it) return;
  const t = today(), s = status(it, t);
  $('dName').textContent = it.ad;
  $('dLeft').textContent = s.bitti ? 'Doldu' : fmtSure(s.kalanGun);
  $('dEnd').textContent = s.bitis ? trDate(s.bitis) : '–';
  $('dBar').style.width = `${Math.min(100, s.yuzde).toFixed(1)}%`;
  $('dUsed').textContent = `${fmtNum(s.kullanilan)} / ${fmtNum(it.sinir)} ${it.birim} kullanıldı (%${s.yuzde.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}). Hiç kullanılmamış hali ${fmtSure(s.toplamGun)} dayanır.`;

  const days = lastDays(it.kayitlar, t, 7);
  $('cToday').textContent = fmtNum(days.at(-1).adet);
  const max = Math.max(1, ...days.map(d => d.adet));
  $('chart').innerHTML = days.map(d => `<div class="c${d.bugun ? ' today' : ''}" title="${trDate(d.tarih)}: ${d.adet}">
    <i style="height:${(d.adet / max * 70).toFixed(1)}px"></i><span>${d.bugun ? 'bugün' : d.tarih.slice(8)}</span></div>`).join('');
  const avg = dailyAverage(it.kayitlar, t, 7);
  $('avg').textContent = avg === null
    ? `Her ${it.birim} yaptığımda +1'e basıyorum. Yarından itibaren son 7 günün ortalamasını görürüm.`
    : `Son 7 günde ortalama günde ${avg.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} ${it.birim} yaptım. Yazdığım değer: ${it.gunluk.toLocaleString('tr-TR')}.`;
  $('bUseAvg').hidden = avg === null || Math.abs(avg - it.gunluk) < 0.05;

  const pct = +$('rLess').value;
  $('oLess').textContent = `%${pct}`;
  const w = whatIf(it, t, pct);
  $('whatIf').innerHTML = pct === 0 ? 'Kaydırıcıyı oynatırsam ne kadar uzayacağını görürüm.'
    : !Number.isFinite(w.sonraGun) ? 'O zaman hiç bitmez.'
    : `Kalan süre ${fmtSure(w.onceGun)} yerine <b>${fmtSure(w.sonraGun)}</b> olur. Yani <b>${fmtSure(w.kazanc)}</b> daha uzun dayanır.`;
}

function renderAll() { renderList(); renderDetail(); save(); }

/* ---------- olaylar ---------- */
$('items').addEventListener('click', e => {
  const d = e.target.closest('[data-del]');
  if (d) {
    const it = items[+d.dataset.del];
    if (!confirm(`${it.ad} silinsin mi?`)) return;
    items.splice(+d.dataset.del, 1); sel = Math.max(0, Math.min(sel, items.length - 1)); renderAll(); return;
  }
  const li = e.target.closest('li[data-i]'); if (!li) return;
  sel = +li.dataset.i; renderAll();
});

function count(n) {
  const it = items[sel]; if (!it) return;
  it.kayitlar = addCount(it.kayitlar, today(), n);
  renderDetail(); save();
}
$('bPlus').onclick = () => count(1);
$('bPlus10').onclick = () => count(10);
$('bMinus').onclick = () => count(-1);
$('bUseAvg').onclick = () => {
  const it = items[sel], avg = dailyAverage(it.kayitlar, today(), 7);
  if (avg === null) return;
  it.gunluk = Math.round(avg * 10) / 10; renderAll(); toast('Günlük kullanım güncellendi');
};
$('rLess').oninput = renderDetail;

$('sPreset').innerHTML = '<option value="">Kendim yazacağım</option>' + PRESETS.map(p => `<option value="${p.id}">${p.ad}</option>`).join('');
$('sPreset').onchange = e => {
  const p = PRESETS.find(x => x.id === e.target.value); if (!p) return;
  $('iAd').value = p.ad; $('iSinir').value = p.sinir; $('iBirim').value = p.birim; $('iGunluk').value = p.gunluk;
};
$('fAdd').addEventListener('submit', e => {
  e.preventDefault();
  const yeni = cleanItems([{ id: 'e' + Date.now(), ad: $('iAd').value, sinir: $('iSinir').value, birim: $('iBirim').value || 'kullanım', gunluk: $('iGunluk').value, alis: $('iAlis').value }]);
  if (!yeni.length) { toast('Ad, sınır ve günlük kullanım gerekli'); return; }
  items.push(yeni[0]); sel = items.length - 1;
  $('fAdd').reset(); $('addBox').open = false;
  renderAll(); toast(`${yeni[0].ad} eklendi`);
});

$('bSample').onclick = () => {
  if (items.length && !confirm('Örnek, şu anki listemin yerine geçsin mi?')) return;
  items = cleanItems(SAMPLE); sel = 0; renderAll(); toast('Örnek kondu (değerler uydurma)');
};
$('bExport').onclick = () => {
  const blob = new Blob([exportBackup(items)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'dongu-omru-yedek.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('iImport').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = importBackup(await f.text());
    if (items.length && !confirm('Yedek, şu anki listemin yerine geçsin mi?')) return;
    items = d; sel = 0; renderAll(); toast('Yedek yüklendi');
  } catch (err) { toast(err.message); }
  e.target.value = '';
});

function toast(text) {
  const t = $('toast'); t.textContent = text; t.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('show'), 1800);
}

if (!load()) items = cleanItems(SAMPLE);
renderAll();
