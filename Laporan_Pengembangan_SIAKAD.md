# Laporan Pengembangan Proyek SIAKAD (Sistem Informasi Akademik)

## 1. Pendahuluan
Proyek ini merupakan pengembangan purwarupa Sistem Informasi Akademik (SIAKAD) modern berbasis Cloud. Aplikasi ini dirancang untuk memudahkan institusi pendidikan dalam mengelola data master akademik, seperti data mahasiswa, kurikulum (mata kuliah), serta sistem rekapitulasi nilai akhir.

## 2. Spesifikasi Teknologi
Pengembangan aplikasi ini menggunakan tumpukan teknologi modern (_Modern Tech Stack_) sebagai berikut:
- **Frontend Framework**: Next.js (React.js) dengan kapabilitas SSR (Server-Side Rendering) dan Client Components.
- **Backend & Database**: Supabase (PostgreSQL) sebagai penyedia _Database-as-a-Service_ (DBaaS) dan Autentikasi.
- **Styling**: Native CSS3 dengan arsitektur variabel dinamis dan tema "Vibrant Aurora" (efek _Glassmorphism_ & _Ambient Gradients_).
- **Manajemen Ikon**: `lucide-react` untuk ikon vektor yang tajam dan seragam.
- **Pemrosesan Dokumen**: Pustaka `xlsx` untuk kapabilitas baca/tulis dokumen Excel langsung dari _browser_.

## 3. Fitur Utama yang Diimplementasikan
Sistem telah dilengkapi dengan fitur-fitur komprehensif untuk mendukung operasional akademik:

### A. Keamanan & Autentikasi
- Sistem _Login_ terpusat menggunakan **Supabase Auth**.
- Rute terproteksi (_Protected Routes_) yang memblokir akses pengguna tak dikenal (_unauthorized_) ke dalam _dashboard_.

### B. Dashboard Analitik
- Panel statistik waktu nyata yang menampilkan total mahasiswa aktif, jumlah mata kuliah, dan rata-rata metrik (seperti Rata-Rata IPK).
- Visualisasi berbasis indikator batang (_bar indicator_) untuk distribusi mahasiswa berdasarkan jurusan.

### C. Manajemen Data Master (CRUD)
1. **Data Mahasiswa**: Tambah, Edit, Hapus, dan Pencarian data berdasarkan NIM/Nama.
2. **Data Mata Kuliah**: Pengelolaan kurikulum dan pembebanan SKS.
3. **Data Nilai**: Pencatatan nilai akhir mahasiswa dengan sistem konversi otomatis dari Nilai Angka (0-100) ke Nilai Huruf (A-E).

### D. Impor & Ekspor Data (Excel)
- **Impor Massal (Upload)**: Kemampuan untuk mengunggah ratusan data mahasiswa dan mata kuliah secara serentak menggunakan file Excel (`.xlsx` / `.xls`). Dilengkapi dengan area _Drag & Drop_ interaktif dan fitur validasi _header_ kolom.
- **Ekspor Template**: Pengguna dapat mengunduh _template_ format Excel agar pengisian data lebih terstandarisasi.

### E. Backup Data & Keamanan
- Modul pencadangan khusus (_Backup Modul_) yang memungkinkan admin mengunduh keseluruhan tabel _database_ dalam format murni **JSON** (untuk replikasi sistem) maupun **CSV** (untuk dibaca di Excel).

### F. Responsivitas Layar (Mobile-Friendly)
- Layout _Liquid_ dan arsitektur Flexbox/Grid memastikan aplikasi menyesuaikan diri di layar _Smartphone_ (Mobile), Tablet, maupun Desktop.
- Implementasi _Hamburger Menu_ dinamis dengan transisi mulus (_smooth sliding_) untuk perangkat kecil.

## 4. Skema Database (Supabase PostgreSQL)
Aplikasi didukung oleh tiga tabel utama dengan relasi hierarkis:
1. **`mahasiswa`**: Menyimpan identitas unik mahasiswa (NIM, Nama, Email, Jurusan, Angkatan, Status).
2. **`mata_kuliah`**: Menyimpan referensi mata kuliah (Kode MK, Nama, SKS, Semester).
3. **`nilai`**: Tabel transaksional yang menghubungkan `mahasiswa_id` dan `mata_kuliah_id` dengan tambahan atribut Nilai Angka dan Nilai Huruf.

## 5. Tantangan Teknis & Solusi
Selama siklus pengembangan (_development_), terdapat beberapa isu teknis yang berhasil diselesaikan:
- **CSS Layout Blowout**: Terjadi pemotongan layar di versi _mobile_ akibat rentang tabel yang terlalu lebar. **Solusi:** Diatasi dengan menginjeksi properti `min-width: 0` pada _flex container_ utama agar tabel dapat di-_scroll_ horizontal (_overflow-x_).
- **Vercel "Failed to Fetch"**: Aplikasi gagal terhubung ke _database_ saat di-_deploy_ ke server Vercel. **Solusi:** Sinkronisasi manual _Environment Variables_ (`NEXT_PUBLIC_SUPABASE_URL` dan rahasia lainnya) di pengaturan proyek Vercel agar server dapat membangun ulang koneksinya.
- **Next.js Hydration Error**: Muncul pesan _error_ merah di mode _Development_ karena konflik ekstensi Google Chrome. **Solusi:** Menggunakan pendekatan pengabaian (_Dismiss_) atau _Incognito Mode_, karena tidak mempengaruhi aplikasi di fase produksi (_Production_).

## 6. Penutup
Purwarupa SIAKAD v1 ini telah berhasil diuji coba secara lokal dan di-_deploy_ di internet (Vercel). Kode sumber sepenuhnya terintegrasi dengan sistem kontrol versi GitHub. Aplikasi ini memiliki fondasi kokoh untuk skalabilitas lebih lanjut di masa mendatang (seperti penambahan portal akses khusus Mahasiswa atau sistem pengajuan KRS).

---
*Laporan di-_generate_ secara otomatis pasca-pengembangan.*
