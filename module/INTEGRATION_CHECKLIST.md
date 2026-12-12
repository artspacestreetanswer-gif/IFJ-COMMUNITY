# Checklist Integrasi IFJ Community ke IFJ Core

Dokumen ini menjadi gerbang integrasi. Centang hanya setelah pengujian benar-benar dilakukan.

## Repository readiness
- [ ] Pull request Community ditinjau; tidak langsung digabung tanpa review.
- [ ] CI syntax dan unit test lulus.
- [ ] Tidak ada secret, token, service-role key, atau data pelapor dalam repository.
- [ ] Modul dipasang di direktori terisolasi pada repo Core.
- [ ] Lisensi, atribusi, dan asal setiap dependensi eksternal diperiksa.

## Route and UI
- [ ] Core mendaftarkan `/community` dan seluruh deep link `/community/*`.
- [ ] Refresh langsung pada setiap route tidak menghasilkan 404.
- [ ] Asset dan tautan internal tidak keluar dari prefix `/community`.
- [ ] Semua endpoint modul berada di namespace `/api/community/*`.
- [ ] Navigasi kembali ke Core berfungsi.

## Database isolation
- [ ] Migrations `001` and `002` diterapkan berurutan hanya ke project Supabase Community.
- [ ] Project Core tidak menerima tabel atau perubahan skema Community.
- [ ] RLS aktif pada semua tabel Community.
- [ ] Anon/authenticated hanya dapat membaca direktori terverifikasi dan artikel terbit.
- [ ] Anon/authenticated tidak dapat membaca atau menulis laporan, audit events, maupun editorial events.
- [ ] Uji akses lintas project dan akses tanpa token dilakukan.

## Security and privacy
- [ ] Service-role key hanya tersedia di server runtime dan tidak pernah masuk bundle/browser/log.
- [ ] Aduan tetap nonaktif sampai autentikasi, rate limiting, anti-abuse, consent, retensi, dan incident response diuji.
- [ ] Tidak ada publikasi otomatis atas tuduhan atau bukti.
- [ ] Ada prosedur koreksi, penghapusan, ekspor, dan respons permintaan subjek data.
- [ ] Backup dan pemulihan database diuji.

## Release gate
- [ ] Staging build Core berhasil.
- [ ] Functional tests untuk halaman, API, dan database lulus.
- [ ] Accessibility dan mobile layout ditinjau.
- [ ] Security review selesai.
- [ ] Pemilik proyek menyetujui integrasi produksi.
