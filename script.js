/* ===== UBAH DI SINI ===== */
const ACARA = {
  judul:  'Pernikahan Ahmad Pauzi & Tira Mutiara',
  mulai:  '2027-01-23T10:00:00+07:00',   // waktu mulai (hitung mundur & kalender)
  selesai:'2027-01-23T13:00:00+07:00',   // perkiraan selesai (hanya untuk kalender)
  lokasi: 'Kp. Andihiang, Desa Baros, Kec. Warunggunung, Kab. Lebak, Banten'
};
/* ======================== */

const $  = id => document.getElementById(id);
const $$ = s  => [...document.querySelectorAll(s)];

/* nama tamu dari link: index.html?to=Budi+Santoso */
const to = new URLSearchParams(location.search).get('to');
if (to) { $('tamu').textContent = to; $('nama').value = to; }

/* foto pengganti sementara jika file foto belum ada */
const PH = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eadccb"/><stop offset="1" stop-color="#d3b99f"/></linearGradient></defs><rect width="300" height="400" fill="url(#g)"/><circle cx="150" cy="160" r="38" fill="#fff" opacity=".7"/><path d="M70 330c0-52 36-84 80-84s80 32 80 84z" fill="#fff" opacity=".7"/></svg>');
$$('img[src^="foto/"]').forEach(img => {
  const pakai = () => { if (img.src !== PH) img.src = PH; };
  img.addEventListener('error', pakai);
  if (img.complete && img.naturalWidth === 0) pakai();
});

/* tombol simpan tanggal -> Google Calendar */
const fmt = iso => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');
$('simpan').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
  + '&text=' + encodeURIComponent(ACARA.judul)
  + '&dates=' + fmt(ACARA.mulai) + '/' + fmt(ACARA.selesai)
  + '&location=' + encodeURIComponent(ACARA.lokasi);

/* buka undangan */
const lagu = $('lagu'), tombolMusik = $('musik');
$('buka').addEventListener('click', () => {
  $('sampul').classList.add('naik');
  document.body.classList.remove('kunci');
  document.body.classList.add('terbuka');
  $('lapis').hidden = false;
  window.scrollTo(0, 0);
  lagu.play().then(() => tombolMusik.classList.add('putar')).catch(() => {});
});
tombolMusik.addEventListener('click', () => {
  if (lagu.paused) { lagu.play().then(() => tombolMusik.classList.add('putar')).catch(() => {}); }
  else { lagu.pause(); tombolMusik.classList.remove('putar'); }
});

/* hitung mundur */
const target = new Date(ACARA.mulai);
function hitung() {
  const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
  $('h').textContent = Math.floor(s / 86400);
  $('j').textContent = Math.floor(s / 3600) % 24;
  $('m').textContent = Math.floor(s / 60) % 60;
  $('d').textContent = s % 60;
}
hitung(); setInterval(hitung, 1000);

/* amplop digital */
$('bukaHadiah').addEventListener('click', e => {
  const isi = $('isiHadiah'), buka = isi.hidden;
  isi.hidden = !buka;
  e.currentTarget.setAttribute('aria-expanded', buka);
});
$$('.salin').forEach(b => b.addEventListener('click', () => {
  const nomor = b.parentElement.querySelector('[data-nomor]').textContent.trim();
  const ok = () => { b.textContent = 'Tersalin'; setTimeout(() => b.textContent = 'Salin', 1800); };
  (navigator.clipboard ? navigator.clipboard.writeText(nomor) : Promise.reject())
    .then(ok).catch(() => { b.textContent = 'Salin manual'; });
}));

/* galeri: klik foto untuk memperbesar */
const lb = $('lightbox');
$$('.galeri button').forEach(btn => btn.addEventListener('click', () => {
  const img = btn.querySelector('img');
  lb.querySelector('img').src = img.src; lb.querySelector('img').alt = img.alt; lb.hidden = false;
}));
lb.addEventListener('click', e => { if (e.target === lb || e.target.id === 'tutupLb') lb.hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

/* ucapan (disimpan di browser tamu; lihat catatan di README untuk database bersama) */
const KUNCI = 'ucapan-raka-nadia';
let daftar;
try { daftar = JSON.parse(localStorage.getItem(KUNCI)); } catch (e) {}
if (!Array.isArray(daftar)) daftar = [{ nama: 'Reyna', pesan: 'Selamat menempuh hidup baru, semoga sakinah mawaddah warahmah.', hadir: true, waktu: Date.now() - 660000 }];

function lalu(t) {
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return 'baru saja';
  if (m < 60) return m + ' menit lalu';
  if (m < 1440) return Math.floor(m / 60) + ' jam lalu';
  return Math.floor(m / 1440) + ' hari lalu';
}
function tampil() {
  const ul = $('daftar'); ul.textContent = '';
  daftar.forEach(u => {
    const li = document.createElement('li');
    const b = document.createElement('b'); b.textContent = u.nama;
    const st = document.createElement('span'); st.className = 'status'; st.textContent = u.hadir ? 'Hadir' : 'Tidak hadir';
    const p = document.createElement('p'); p.textContent = u.pesan;
    const w = document.createElement('time'); w.textContent = lalu(u.waktu);
    li.append(b, st, p, w); ul.append(li);
  });
  $('nHadir').textContent = daftar.filter(u => u.hadir).length;
  $('nTidak').textContent = daftar.filter(u => !u.hadir).length;
}
$('formUcapan').addEventListener('submit', e => {
  e.preventDefault();
  daftar.unshift({ nama: $('nama').value.trim(), pesan: $('ucapanIsi').value.trim(), hadir: $('kehadiran').value === 'hadir', waktu: Date.now() });
  try { localStorage.setItem(KUNCI, JSON.stringify(daftar)); } catch (e) {}
  e.target.reset(); if (to) $('nama').value = to;
  tampil();
});
tampil();

/* animasi scroll: tiap elemen muncul sendiri saat masuk layar */
const gerak = 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches;
if (gerak) {
  const efek = (pilih, nama) => $$(pilih).forEach(el => el.setAttribute('data-anim', nama));
  efek('#salam > *, #mengundang > *, #hadiah > *:not(#isiHadiah), #penutup > *', 'naik');
  efek('#penutup .foto-kartu, #cerita .foto-kartu', 'zoom');
  efek('#mempelai .profil:first-of-type', 'kiri');
  efek('#mempelai .profil:last-of-type', 'kanan');
  efek('#mempelai .dan, #ayat .bingkai, .detik div, .galeri button', 'zoom');
  efek('#cerita > .judul, #hitung > .judul, #acara > .judul, #galeri > .judul, #ucapan > .judul', 'naik');
  efek('.alur li, .kartu-acara, #peta .peta, #peta .tombol', 'naik');
  efek('#ucapan > .kecil, .hitungan, #formUcapan, #daftar', 'naik');

  const selesai = el => { el.style.transitionDelay = ''; el.removeAttribute('data-anim'); };
  const io = new IntersectionObserver(es => {
    es.filter(x => x.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((x, i) => {
        const el = x.target;
        el.style.transitionDelay = Math.min(i, 5) * 90 + 'ms';   // berurutan hanya jika muncul bersamaan
        el.classList.add('tampil');
        io.unobserve(el);
        let sudah = false;
        const beres = () => { if (!sudah) { sudah = true; selesai(el); } };
        el.addEventListener('transitionend', e => { if (e.propertyName === 'opacity') beres(); });
        setTimeout(beres, 1800);                                  // cadangan
      });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('[data-anim]').forEach(el => io.observe(el));
}

const tautan = $$('#menu a');
const pantau = new IntersectionObserver(es => es.forEach(x => {
  if (x.isIntersecting) tautan.forEach(a => a.classList.toggle('aktif', a.getAttribute('href') === '#' + x.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
tautan.forEach(a => { const s = document.querySelector(a.getAttribute('href')); if (s) pantau.observe(s); });
