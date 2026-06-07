# EcoKadia — App Flow & User Roles

## Ringkasan Sistem

EcoKadia adalah **Sistem Informasi Pengelolaan Sampah Berbasis Web** untuk Kecamatan Kadia. Sistem ini menghubungkan tiga pihak utama: warga, petugas kebersihan, dan administrator kecamatan dalam satu ekosistem digital yang terintegrasi.

---

## 👥 Pengguna dalam Sistem

Sistem EcoKadia memiliki **3 jenis pengguna (user role)**:

| No | Role | Deskripsi |
|----|------|-----------|
| 1 | **Warga** | Penduduk Kecamatan Kadia yang mendaftar dan aktif menyetorkan sampah |
| 2 | **Petugas** | Petugas kebersihan / bank sampah lokal yang menerima dan memverifikasi setoran sampah |
| 3 | **Admin** | Administrator sistem dari pihak Kecamatan Kadia yang mengelola seluruh data dan konfigurasi |

---

## 🧑‍💼 1. Warga (Resident)

Warga adalah pengguna utama aplikasi. Mereka berinteraksi langsung untuk menyetorkan sampah dan mendapatkan reward.

### Yang Bisa Dilakukan:
- ✅ **Registrasi & Login** — Membuat akun baru menggunakan email/nomor HP
- ✅ **Lihat Dashboard** — Melihat ringkasan poin, riwayat setoran, dan status transaksi
- ✅ **Catat Setoran Sampah** — Melaporkan jenis dan berat sampah yang akan disetor (organik, anorganik, B3, elektronik)
- ✅ **Lacak Status Setoran** — Memantau status apakah sampah sudah diverifikasi atau belum oleh petugas
- ✅ **Kumpulkan Poin / Koin** — Mendapatkan poin dari setiap setoran yang terverifikasi
- ✅ **Tukar Reward** — Menukarkan poin dengan hadiah (voucher belanja, kebutuhan dapur, dll)
- ✅ **Lihat Riwayat Transaksi** — Mengecek catatan semua setoran dan penukaran reward sebelumnya
- ✅ **Edit Profil** — Mengubah data diri seperti nama, alamat, dan foto profil
- ✅ **Lihat Edukasi** — Membaca artikel atau panduan tentang cara memilah dan mengelola sampah

---

## 👷 2. Petugas (Officer)

Petugas adalah operator lapangan yang bekerja di bank sampah lokal atau pos pengumpulan sampah.

### Yang Bisa Dilakukan:
- ✅ **Login** — Masuk menggunakan akun yang sudah dibuat oleh Admin
- ✅ **Lihat Dashboard Petugas** — Ringkasan tugas harian, jumlah warga yang menyetor, total berat sampah
- ✅ **Terima & Verifikasi Setoran** — Mengkonfirmasi setoran sampah dari warga (jenis, berat aktual, dan kelayakan)
- ✅ **Input Data Setoran** — Memasukkan data berat timbangan aktual saat warga menyetor
- ✅ **Kelola Data Sampah Harian** — Mencatat total sampah yang terkumpul setiap harinya
- ✅ **Lihat Riwayat Verifikasi** — Mengecek daftar semua setoran yang pernah diverifikasi
- ✅ **Laporan Harian** — Menghasilkan laporan setoran harian untuk diserahkan ke Admin

---

## 🛡️ 3. Admin (Administrator Kecamatan)

Admin adalah pengelola sistem dengan akses penuh ke seluruh data dan konfigurasi.

### Yang Bisa Dilakukan:
- ✅ **Login ke Panel Admin** — Akses ke dashboard khusus administrasi
- ✅ **Kelola Akun Pengguna** — Membuat, mengaktifkan, menonaktifkan akun Warga dan Petugas
- ✅ **Kelola Data Petugas** — Menambah dan mengedit data petugas yang bertugas di setiap kelurahan
- ✅ **Kelola Kategori Sampah** — Mengatur jenis sampah, harga per kg, dan konversi poin
- ✅ **Kelola Reward** — Menambah, mengubah, atau menghapus item hadiah yang bisa ditukar warga
- ✅ **Pantau Statistik & Dampak** — Melihat total sampah terkelola, warga aktif, poin beredar, dan metrik lainnya secara real-time
- ✅ **Kelola Artikel Edukasi** — Membuat dan mengedit konten edukasi yang tampil untuk Warga
- ✅ **Laporan & Ekspor Data** — Mengunduh laporan dalam format Excel/PDF per periode (mingguan, bulanan, tahunan)
- ✅ **Konfigurasi Sistem** — Mengatur parameter sistem seperti nilai poin, batas minimal penukaran, dan sebagainya

---

## 🔄 App Flow Diagram

```mermaid
flowchart TD
    A([Halaman Landing]) --> B{Sudah punya akun?}
    B -- Tidak --> C[Halaman Registrasi]
    C --> D[Verifikasi Email/HP]
    D --> E[Pilih Role: Warga]
    E --> F[Login]
    B -- Ya --> F

    F --> G{Identifikasi Role}

    G -- Warga --> H[Dashboard Warga]
    H --> H1[Catat Setoran Sampah]
    H --> H2[Lacak Status Setoran]
    H --> H3[Tukar Reward]
    H --> H4[Riwayat Transaksi]
    H --> H5[Baca Edukasi]

    H1 --> P[Petugas Menerima]
    P --> P1[Verifikasi & Timbang]
    P1 --> P2[Konfirmasi Setoran]
    P2 --> H2
    P2 --> K[Poin Warga Bertambah]
    K --> H3

    G -- Petugas --> Q[Dashboard Petugas]
    Q --> Q1[Lihat Antrian Setoran]
    Q1 --> P
    Q --> Q2[Input Laporan Harian]

    G -- Admin --> R[Dashboard Admin]
    R --> R1[Kelola Pengguna]
    R --> R2[Kelola Sampah & Reward]
    R --> R3[Pantau Statistik]
    R --> R4[Kelola Konten Edukasi]
    R --> R5[Laporan & Ekspor Data]
```

---

## 🗺️ Alur Lengkap Penggunaan (User Journey)

### Alur Warga (Paling Umum):
```
Landing Page → Daftar Akun → Verifikasi → Login
→ Dashboard → Pilah Sampah di Rumah
→ Buat Catatan Setoran di App → Antar ke Petugas
→ Petugas Verifikasi → Poin Masuk Otomatis
→ Tukar Poin dengan Reward → Selesai ✅
```

### Alur Petugas:
```
Login → Dashboard Petugas → Lihat Antrian Setoran Hari Ini
→ Terima Warga → Timbang & Verifikasi Sampah
→ Konfirmasi di Aplikasi → Poin Warga Terkirim
→ Buat Laporan Harian → Logout ✅
```

### Alur Admin:
```
Login Admin → Dashboard → Pantau Statistik Real-time
→ Tambah/Kelola Petugas & Warga jika perlu
→ Update Harga/Poin Kategori Sampah
→ Tambah Item Reward Baru
→ Unduh Laporan Bulanan → Logout ✅
```

---

> [!NOTE]
> Dokumen ini merupakan gambaran umum sistem EcoKadia. Implementasi fitur di tahap awal dapat disesuaikan dengan kebutuhan dan prioritas pengembangan.
