# IFJ FOR HUMANITY — Project Brief

**Technology for Justice. Infrastructure for Humanity.**  
**Independent Civic Justice Infrastructure**  
Creator: **Drianda Alpha (RIAN)**  
Creative & Development Organization: **Street Answer Artspace (SAA)**  
Origin: North Sumatra, Indonesia.

## Ringkasan

IFJ FOR HUMANITY adalah inisiatif teknologi sipil terbuka yang sedang dikembangkan untuk membantu warga, komunitas, pekerja, pendamping, jurnalis warga, dan organisasi sosial mengelola informasi, menyusun dokumen, mendokumentasikan persoalan publik, menemukan layanan bantuan, serta mendorong akuntabilitas.

IFJ diposisikan sebagai meja operasional dan jembatan kerja komunitas. Platform ini tidak menggantikan advokat, lembaga bantuan hukum, pengadilan, jurnalis profesional, atau mekanisme pengaduan resmi.

## Masalah yang ingin dijawab

- Informasi bantuan hukum dan layanan sosial tersebar di banyak tempat.
- Warga sering kesulitan menyusun kronologi dan dokumen awal secara terstruktur.
- Dokumentasi komunitas memerlukan proses pengelolaan, penamaan, pencarian, dan pemeriksaan integritas berkas.
- Organisasi kecil membutuhkan perangkat digital yang dapat diadaptasi tanpa biaya lisensi perangkat lunak yang tinggi.
- Pengawasan layanan dan anggaran publik membutuhkan akses data, literasi, dan alat analisis yang dapat digunakan bersama.

## Pendekatan

IFJ menggabungkan perangkat lunak terbuka yang lisensinya sesuai, pengembangan modul internal, dokumentasi publik, dan proses pemeriksaan manusia. Prioritas desain adalah mobile-first, biaya rendah, interoperabilitas, minim ketergantungan vendor, dan tidak mewajibkan API AI berbayar.

## Status produk yang dapat diverifikasi

Pada commit awal Community Edition, repositori memuat:
- Portal publik statis berbasis Cloudflare Worker.
- Fondasi API dan skema Cloudflare D1.
- Formulir aduan demonstrasi dengan kode pelacakan.
- Endpoint baca publikasi dan direktori lembaga terverifikasi.
- Bengkel kerangka dokumen sederhana di browser.
- Direktori referensi perangkat civic-tech dan open-source.

Prototipe IFJ Intelligence Workbench menambahkan alat lokal berbasis aturan untuk penyusunan kerangka dokumen, pengurutan kronologi, pemetaan kata kunci isu, dan checksum SHA-256. Alat tersebut bukan model AI generatif dan tidak memerlukan API Key.

## Keselamatan dan batasan

Versi pengembangan belum boleh digunakan untuk mengirim aduan nyata atau data sensitif. Autentikasi, kontrol akses, pembatasan laju, enkripsi dan tata kelola penyimpanan bukti, mekanisme penghapusan/retensi, audit keamanan, serta prosedur respons insiden harus diselesaikan sebelum operasional kasus nyata.

Klasifikasi otomatis hanya memberi petunjuk berbasis aturan; manusia harus memeriksa konteks. Hash file tidak membuktikan sendiri waktu pengambilan, identitas pembuat, keaslian, atau penerimaan sebagai bukti hukum.

## Kebutuhan dukungan

Dukungan yang dicari:
1. Laptop kerja untuk pengembangan, pengujian, dokumentasi, dan pemeliharaan.
2. Pendamping teknis untuk audit keamanan, arsitektur, dan pengujian.
3. Mitra komunitas/LBH/jurnalis warga untuk validasi kebutuhan dan uji coba terkontrol.
4. Dukungan biaya infrastruktur, konektivitas, dan kegiatan dokumentasi.
5. Mentor hibah, tata kelola organisasi, dan keberlanjutan proyek.

## Hasil yang diharapkan

- Prototipe civic-tech yang dapat diuji dengan data simulasi.
- Modul dokumentasi dan penyusunan dokumen yang mudah digunakan.
- Direktori layanan bantuan yang diverifikasi bersama mitra.
- Pedoman keamanan, privasi, moderasi, dan tata kelola.
- Dokumentasi teknis dan rencana replikasi untuk komunitas lain.

## Prinsip

IFJ dibangun untuk kepentingan publik, dengan keterbukaan kode yang bertanggung jawab, atribusi sumber, perlindungan warga, transparansi batas kemampuan, dan pengawasan manusia.
