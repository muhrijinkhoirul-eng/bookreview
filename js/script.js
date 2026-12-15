/* =========================================================
   BookReview — script.js
   Page dispatcher untuk multi-page
   ========================================================= */

const STORAGE_KEY = 'bookreview_ulasan_v1';

/* ---------- HELPERS ---------- */
const $q  = (s, c = document) => c.querySelector(s);
const $qa = (s, c = document) => Array.from(c.querySelectorAll(s));

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadBooks() {
  return $.ajax({ url: 'data/books.json', dataType: 'json', cache: false });
}

function starSvg(fill = 'currentColor') {
  return `<svg viewBox="0 0 24 24" width="12" height="12" fill="${fill}" stroke="${fill}" stroke-width="1">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>`;
}

/* ---------- MOBILE NAV ---------- */
function initMobileNav() {
  const toggle = $q('.nav-toggle');
  const nav = $q('.site-nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', function () {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });

  // Tutup saat klik link
  $qa('.site-nav a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ---------- BOOK CARD RENDERER ---------- */
function renderBookCard(buku) {
  const rating = Number(buku.rating || 0).toFixed(1);
  return `
    <article class="book-card">
      <div class="cover">
        <img src="${escapeHtml(buku.gambar)}" alt="Cover ${escapeHtml(buku.judul)}" loading="lazy">
        <span class="category-tag">${escapeHtml(buku.kategori)}</span>
        <span class="rating-tag">${starSvg('#fff')} ${rating}</span>
      </div>
      <h3>${escapeHtml(buku.judul)}</h3>
      <p class="author">${escapeHtml(buku.penulis)} · ${escapeHtml(buku.tahun)}</p>
      <p class="desc">${escapeHtml(buku.deskripsi)}</p>
    </article>
  `;
}

/* =========================================================
   BERANDA
   ========================================================= */
function initBeranda() {
  const status = $q('#statusBeranda');
  const container = $q('#bukuPopuler');
  if (!container) return;

  status.className = 'status loading';
  status.textContent = 'Memuat buku populer...';

  loadBooks()
    .done(res => {
      status.style.display = 'none';
      const featured = res.buku.slice(0, 4);
      container.innerHTML = featured.map(renderBookCard).join('');
    })
    .fail(() => {
      status.className = 'status error';
      status.textContent = '❌ Gagal memuat data buku. Pastikan file data/books.json tersedia.';
    });
}

/* =========================================================
   KATALOG
   ========================================================= */
function initKatalog() {
  const status = $q('#statusKatalog');
  const container = $q('#daftarBuku');
  const filterSel = $q('#filterKategori');
  const searchInput = $q('#searchBuku');
  const hasilInfo = $q('#hasilInfo');

  let semuaBuku = [];

  status.className = 'status loading';
  status.textContent = 'Memuat data buku...';

  loadBooks()
    .done(res => {
      semuaBuku = res.buku;
      status.style.display = 'none';

      // Isi filter kategori
      const setKat = [...new Set(semuaBuku.map(b => b.kategori))].sort();
      setKat.forEach(k => {
        const opt = document.createElement('option');
        opt.value = k;
        opt.textContent = k;
        filterSel.appendChild(opt);
      });

      applyFilter();
    })
    .fail(() => {
      status.className = 'status error';
      status.textContent = '❌ Gagal memuat data buku.';
    });

  function applyFilter() {
    const kategori = filterSel.value;
    const keyword  = (searchInput.value || '').toLowerCase().trim();

    const hasil = semuaBuku.filter(b => {
      const cocokKategori = kategori === 'semua' || b.kategori === kategori;
      const cocokKeyword =
        !keyword ||
        b.judul.toLowerCase().includes(keyword) ||
        b.penulis.toLowerCase().includes(keyword);
      return cocokKategori && cocokKeyword;
    });

    container.innerHTML = hasil.length
      ? hasil.map(renderBookCard).join('')
      : `<p class="empty-state" style="grid-column:1/-1">Tidak ada buku yang cocok dengan filter.</p>`;

    hasilInfo.textContent = `Menampilkan ${hasil.length} dari ${semuaBuku.length} buku`;
  }

  filterSel.addEventListener('change', applyFilter);
  searchInput.addEventListener('input', () => {
    clearTimeout(searchInput._t);
    searchInput._t = setTimeout(applyFilter, 200);
  });
}

/* =========================================================
   ULASAN
   ========================================================= */
function initUlasan() {
  const form       = $q('#formUlasan');
  const selectBuku = $q('#buku');
  const listEl     = $q('#daftarUlasan');
  const jumlahEl   = $q('#jumlahUlasan');
  const notif      = $q('#notif');
  const errEl      = $q('#pesanError');
  const counter    = $q('#hitungUlasan');

  let daftarUlasan = [];

  /* --- Load buku untuk dropdown --- */
  loadBooks().done(res => {
    res.buku.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b.judul;
      opt.textContent = `${b.judul} — ${b.penulis}`;
      selectBuku.appendChild(opt);
    });
  });

  /* --- Load ulasan dari localStorage --- */
  function loadUlasan() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      daftarUlasan = raw ? JSON.parse(raw) : [];
    } catch { daftarUlasan = []; }
    renderUlasan();
  }

  function saveUlasan() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(daftarUlasan)); }
    catch { /* ignore */ }
  }

  function renderUlasan() {
    jumlahEl.textContent = daftarUlasan.length;

    if (!daftarUlasan.length) {
      listEl.innerHTML = '<p class="empty-state">Belum ada ulasan. Jadilah yang pertama!</p>';
      return;
    }

    listEl.innerHTML = daftarUlasan.slice().reverse().map(u => {
      const initial = (u.nama || '?').trim().charAt(0).toUpperCase();
      const stars = '★'.repeat(u.rating) + '☆'.repeat(5 - u.rating);
      return `
        <div class="ulasan-item">
          <div class="ulasan-head">
            <div class="ulasan-user">
              <div class="avatar">${escapeHtml(initial)}</div>
              <div class="meta">
                <div class="name">${escapeHtml(u.nama)}</div>
                <div class="book">${escapeHtml(u.buku)}</div>
              </div>
            </div>
            <div class="ulasan-rating" title="${u.rating} dari 5">${stars}</div>
          </div>
          <p class="ulasan-body">${escapeHtml(u.isi)}</p>
          <div class="ulasan-foot">
            <span>${escapeHtml(u.tanggal)}</span>
            <button type="button" class="btn-hapus" data-id="${u.id}">
              <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
              Hapus
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  function showNotif(msg, isError = false) {
    notif.textContent = msg;
    notif.className = 'notif show' + (isError ? ' error' : '');
    clearTimeout(notif._t);
    notif._t = setTimeout(() => notif.classList.remove('show'), 3500);
  }

  /* --- Counter textarea --- */
  if (counter) {
    const ta = $q('#isiUlasan');
    ta.addEventListener('input', () => {
      const len = ta.value.length;
      counter.textContent = `${len} / 300 karakter`;
      counter.style.color = len > 300 ? 'var(--error)' : '';
    });
  }

  /* --- Submit --- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errEl.textContent = '';

    const nama    = $q('#nama').value.trim();
    const email   = $q('#email').value.trim();
    const telepon = $q('#telepon').value.trim();
    const buku    = selectBuku.value;
    const rating  = $q('#rating').value;
    const isi     = $q('#isiUlasan').value.trim();

    if (nama.length < 3) {
      errEl.textContent = 'Nama wajib diisi (minimal 3 karakter).';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errEl.textContent = 'Format email tidak valid (contoh: nama@email.com).';
      return;
    }
    if (!/^08[0-9]{8,11}$/.test(telepon)) {
      errEl.textContent = 'Nomor telepon harus diawali 08 dan 10–13 digit.';
      return;
    }
    if (!buku) {
      errEl.textContent = 'Pilih buku yang ingin diulas.';
      return;
    }
    if (!rating) {
      errEl.textContent = 'Pilih rating 1–5.';
      return;
    }
    if (isi.length < 10) {
      errEl.textContent = 'Ulasan minimal 10 karakter.';
      return;
    }
    if (isi.length > 300) {
      errEl.textContent = 'Ulasan maksimal 300 karakter.';
      return;
    }

    const baru = {
      id: Date.now(),
      nama, email, telepon, buku,
      rating: Number(rating),
      isi,
      tanggal: new Date().toLocaleString('id-ID', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      })
    };

    daftarUlasan.push(baru);
    saveUlasan();
    renderUlasan();

    form.reset();
    counter.textContent = '0 / 300 karakter';
    showNotif('✅ Ulasan berhasil dikirim. Terima kasih!');
  });

  /* --- Hapus (delegation) --- */
  listEl.addEventListener('click', function (e) {
    const btn = e.target.closest('.btn-hapus');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (!confirm('Yakin ingin menghapus ulasan ini?')) return;

    daftarUlasan = daftarUlasan.filter(u => u.id !== id);
    saveUlasan();
    renderUlasan();
    showNotif('🗑️ Ulasan berhasil dihapus.');
  });

  loadUlasan();
}

/* =========================================================
   KONTAK
   ========================================================= */
function initKontak() {
  const form = $q('#formKontak');
  if (!form) return;

  const notif = $q('#notifKontak');
  const errEl = $q('#pesanErrorKontak');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errEl.textContent = '';

    const nama   = $q('#namaKontak').value.trim();
    const email  = $q('#emailKontak').value.trim();
    const subjek = $q('#subjekKontak').value.trim();
    const pesan  = $q('#pesanKontak').value.trim();

    if (nama.length < 3) {
      errEl.textContent = 'Nama wajib diisi (minimal 3 karakter).';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errEl.textContent = 'Format email tidak valid.';
      return;
    }
    if (subjek.length < 3) {
      errEl.textContent = 'Subjek wajib diisi (minimal 3 karakter).';
      return;
    }
    if (pesan.length < 10) {
      errEl.textContent = 'Pesan minimal 10 karakter.';
      return;
    }

    notif.textContent = `✅ Terima kasih, ${nama}! Pesanmu sudah kami terima dan akan dibalas ke ${email}.`;
    notif.className = 'notif show';
    form.reset();

    setTimeout(() => notif.classList.remove('show'), 5000);
  });
}

/* =========================================================
   DISPATCHER
   ========================================================= */
document.addEventListener('DOMContentLoaded', function () {
  initMobileNav();

  const page = document.body.dataset.page;
  if (page === 'beranda') initBeranda();
  if (page === 'katalog') initKatalog();
  if (page === 'ulasan')  initUlasan();
  if (page === 'kontak')  initKontak();
});