# BookReview — Informasi & Ulasan Buku

## Identitas
- **Nama**: Khoirulmuhrijin
- **NIM**: 241091700676
- **Nomor Absensi**: 10
- **Tema**: Website Informasi dan Ulasan Buku

## Deskripsi & Tujuan
Website ini menyediakan katalog buku dari berbagai kategori beserta deskripsi,
rating, dan wadah ulasan pembaca. Tujuan: memudahkan pengguna menemukan buku
dan berbagi pendapat.

## Fitur Utama
1. Katalog buku dinamis (AJAX dari `data/books.json`)
2. Filter kategori buku
3. Form ulasan dengan validasi (nama, email, telepon, rating, isi)
4. Daftar ulasan + hapus ulasan
5. Penyimpanan ulasan di `localStorage`
6. Tampilan responsif (desktop & smartphone)

## Teknologi
HTML5 semantik, CSS3 (Grid/Flexbox, media query), JavaScript (ES6),
jQuery 3.7 (CDN), AJAX (`$.ajax`), JSON.

## Struktur Folder
bookreview/
├── index.html
├── README.md
├── css/style.css
├── js/script.js
├── data/books.json
└── img/



## Link
- 🌐 Demo:  https://muhrijinkhoirul-eng.github.io/bookreview/
- 🎥 Video Tutorial: https://drive.google.com/drive/folders/1YRs-O_DY1-6GhTnJVMv50l_Dd3YhTlwU?usp=sharing

## Screenshot
![Halaman Utama](screenshot/home.png)
![Katalog](screenshot/katalog.png)
![Form Ulasan](screenshot/form.png)