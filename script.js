// ============================================================
// HASIL AKHIR — Portofolio siap deploy
// File JavaScript = PERILAKU website (yang bisa diklik/berubah).
// Pola yang diulang: AMBIL elemen → DENGARKAN event → UBAH sesuatu.
// ============================================================

// ---------- 1. Menu HP: buka-tutup saat ikon ☰ diklik ----------
const menuToggle = document.getElementById('menuToggle'); // ambil tombol ☰
const navLinks = document.getElementById('navLinks');     // ambil daftar menu

menuToggle.addEventListener('click', () => {
  // toggle = tambah class jika belum ada, hapus jika sudah ada.
  // Tampilannya diatur CSS: .nav-links.aktif { display: flex; }
  navLinks.classList.toggle('aktif');
});

// Tutup menu setelah salah satu link diklik
navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('aktif');
  });
});

// ---------- 2. Mode gelap, diingat lewat localStorage ----------
const themeToggle = document.getElementById('themeToggle');

// Saat halaman dibuka: cek pilihan tema yang tersimpan
if (localStorage.getItem('tema') === 'gelap') {
  document.body.classList.add('dark');
  themeToggle.textContent = '☀️';
}

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');                 // ganti tema
  const gelap = document.body.classList.contains('dark'); // true / false
  themeToggle.textContent = gelap ? '☀️' : '🌙';           // ganti ikon
  localStorage.setItem('tema', gelap ? 'gelap' : 'terang'); // simpan pilihan
});

// ---------- 3. Tahun otomatis di footer ----------
document.getElementById('tahun').textContent = new Date().getFullYear();
