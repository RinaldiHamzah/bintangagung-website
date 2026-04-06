# Security Production Roadmap

Dokumen ini adalah checklist wajib sebelum website hotel dipakai secara nyata (go-live).

## Sudah Dikerjakan di Frontend (Sprint 1)

- Sanitasi input di alur booking, admin booking manual, room management, dan form subscribe.
- Hardening UI message agar tidak merender HTML mentah dari input user.
- Proteksi brute-force ringan untuk login admin (lock sementara setelah gagal berulang).
- Penghapusan kebocoran kredensial dari pesan login.
- Penambahan CSP meta dasar dan referrer policy.
- Normalisasi data yang dibaca dari `localStorage` agar nilai berbahaya tidak ikut dirender.

## Wajib Sebelum Go-Live

1. Backend API produksi (bukan localStorage)
- Simpan booking, pelanggan, subscriber, dan setting hotel di database server-side.
- Semua validasi final harus dilakukan di server.

2. Authentication & authorization yang benar
- Password admin harus di-hash (`bcrypt`/`argon2`), tidak boleh plaintext.
- Session/JWT harus server-side verified.
- Role-based access: super admin, reservasi, keuangan, front office.

3. Payment gateway aman
- Server key Midtrans/Stripe/PayPal hanya di backend (ENV), jangan pernah di frontend.
- Gunakan webhook verifikasi pembayaran.
- Simpan log transaksi + idempotency key.

4. Database dan keamanan data
- Gunakan PostgreSQL/MySQL production.
- Enkripsi koneksi (TLS) dan backup terjadwal harian.
- Terapkan audit trail untuk aksi admin (create/edit/cancel/refund).

5. Keamanan jaringan dan aplikasi
- HTTPS wajib.
- Security headers dari web server/reverse proxy (CSP, HSTS, X-Frame-Options, dsb).
- Rate limiting endpoint login dan endpoint sensitif.
- Monitoring + alerting error (Sentry/Log management).

6. Kepatuhan operasional
- Kebijakan privasi dan persetujuan data tamu.
- SOP rotasi password dan API key.
- SOP restore backup dan incident response.

## Rekomendasi Tahap Berikutnya

1. Bangun backend auth + booking API terlebih dahulu.
2. Pindahkan semua data dari `localStorage` ke database.
3. Integrasikan payment webhook server-side.
4. Tambahkan dashboard audit log admin.
