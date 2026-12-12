# IFJ Community — Roadmap Pengembangan

Roadmap ini membedakan prototipe yang dapat didemonstrasikan dari sistem yang aman untuk penggunaan nyata. Jadwal final ditentukan setelah kapasitas tim, pendanaan, dan hasil audit kebutuhan tersedia.

## Tahap 1 — Demonstrasi publik dan alat lokal (berjalan)
- Portal IFJ dan identitas pencipta.
- Kotak Alat Warga sebagai direktori referensi.
- Bengkel dokumen dasar.
- Formulir aduan simulasi dan kode pelacakan.
- IFJ Intelligence Workbench berbasis aturan di browser
- Papan Kerja Komunitas lokal: tugas, agenda, dan kebutuhan/tawaran solidaritas dengan ekspor/impor JSON; data hanya tersimpan di browser perangkat pengguna.

## Tahap 2 — Fondasi operasional yang aman
- Model ancaman dan pemetaan data.
- Autentikasi dan otorisasi berbasis peran.
- Proteksi spam, rate limiting, validasi input, dan logging aman.
- Kebijakan persetujuan, retensi, ekspor, dan penghapusan data.
- Penyimpanan bukti privat dengan kontrol akses.
- Audit keamanan independen sebelum menerima laporan nyata.

## Tahap 3 — Modul komunitas
- Direktori bantuan dengan proses verifikasi dan pembaruan.
- Direktori organisasi, proyek, tugas, agenda, dan kebutuhan/tawaran solidaritas dengan persetujuan publikasi dan kontrol akses.
- Alur rujukan ke LBH/organisasi berdasarkan persetujuan pelapor.
- Dashboard tindak lanjut internal.
- Pengelolaan artikel dan moderasi.
- Formulir lapangan dan pengumpulan data minim identitas.

## Tahap 4 — Integrasi perangkat lunak terbuka
Integrasi hanya dilakukan setelah pemeriksaan lisensi, keamanan, pemeliharaan proyek, kebutuhan hosting, dan biaya operasi:
- Docassemble untuk alur wawancara dan dokumen kompleks.
- GlobaLeaks sebagai kanal whistleblowing terpisah bila tersedia operator dan prosedur yang kompeten.
- Uwazi untuk koleksi dokumentasi terstruktur.
- Open Referral untuk standar data layanan sosial.
- KoboToolbox/Ushahidi untuk kebutuhan pengumpulan data dan pemetaan yang sesuai.

IFJ tidak akan menyalin seluruh proyek eksternal tanpa audit lisensi dan keamanan. Integrasi dapat berupa adaptor, pertukaran data, tautan layanan, atau deployment terpisah.

## Tahap 5 — Intelligence lokal dan tanpa API AI berbayar
- Perluasan mesin aturan dan template yang dapat diaudit.
- OCR lokal/opsional setelah uji kinerja dan privasi.
- Pencarian dokumen dan indeks lokal.
- Model ML lokal opsional dengan dokumentasi batas dan kebutuhan perangkat.
- Tidak ada keputusan otomatis tentang kredibilitas pelapor, kesalahan seseorang, atau hasil hukum.

## Kriteria sebelum peluncuran aduan nyata
- Penilaian risiko dan model ancaman disetujui.
- Akses minimum dan autentikasi diuji.
- Data sensitif terenkripsi saat transit dan saat tersimpan.
- Penghapusan dan retensi dapat dijalankan.
- Audit log tidak membocorkan isi aduan.
- Rate limiting, mitigasi spam, backup, dan pemulihan diuji.
- SOP verifikasi, rujukan, moderasi, dan respons insiden tersedia.
- Uji coba terbatas mendapat persetujuan dan pengawasan mitra yang kompeten.

## Indikator kemajuan
- Modul yang selesai dan dapat diuji dengan data simulasi.
- Jumlah mitra yang memvalidasi alur dan direktori.
- Hasil uji aksesibilitas dan kompatibilitas perangkat.
- Temuan keamanan yang diperbaiki.
- Dokumentasi, pelatihan, dan laporan kemajuan yang diterbitkan.
