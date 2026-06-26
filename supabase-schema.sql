-- ============================================
-- Sistem Informasi Akademik - Database Schema
-- Jalankan SQL ini di Supabase SQL Editor
-- ============================================

-- Tabel Mahasiswa
CREATE TABLE IF NOT EXISTS mahasiswa (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nim VARCHAR(20) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100),
  jurusan VARCHAR(100),
  angkatan INTEGER,
  status VARCHAR(20) DEFAULT 'Aktif',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel Mata Kuliah
CREATE TABLE IF NOT EXISTS mata_kuliah (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  kode VARCHAR(20) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL,
  sks INTEGER NOT NULL DEFAULT 3,
  semester INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel Nilai
CREATE TABLE IF NOT EXISTS nilai (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  mahasiswa_id UUID NOT NULL REFERENCES mahasiswa(id) ON DELETE CASCADE,
  mata_kuliah_id UUID NOT NULL REFERENCES mata_kuliah(id) ON DELETE CASCADE,
  nilai_kehadiran NUMERIC(5,2) DEFAULT 0,
  nilai_tugas NUMERIC(5,2) DEFAULT 0,
  nilai_uts NUMERIC(5,2) DEFAULT 0,
  nilai_uas NUMERIC(5,2) DEFAULT 0,
  nilai_angka NUMERIC(5,2),
  nilai_huruf VARCHAR(2),
  semester INTEGER,
  tahun_ajaran VARCHAR(10),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(mahasiswa_id, mata_kuliah_id, semester, tahun_ajaran)
);

-- Enable Row Level Security (RLS)
ALTER TABLE mahasiswa ENABLE ROW LEVEL SECURITY;
ALTER TABLE mata_kuliah ENABLE ROW LEVEL SECURITY;
ALTER TABLE nilai ENABLE ROW LEVEL SECURITY;

-- Policy: authenticated users can do everything
CREATE POLICY "Allow all for authenticated users" ON mahasiswa
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow all for authenticated users" ON mata_kuliah
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow all for authenticated users" ON nilai
  FOR ALL USING (auth.role() = 'authenticated');

-- Sample data (optional, bisa dihapus)
INSERT INTO mahasiswa (nim, nama, email, jurusan, angkatan, status) VALUES
  ('2024001', 'Ahmad Fauzi', 'ahmad@example.com', 'Teknik Informatika', 2024, 'Aktif'),
  ('2024002', 'Siti Nurhaliza', 'siti@example.com', 'Sistem Informasi', 2024, 'Aktif'),
  ('2023001', 'Budi Santoso', 'budi@example.com', 'Teknik Informatika', 2023, 'Aktif'),
  ('2023002', 'Dewi Lestari', 'dewi@example.com', 'Manajemen Informatika', 2023, 'Aktif'),
  ('2022001', 'Eko Prasetyo', 'eko@example.com', 'Sistem Informasi', 2022, 'Aktif')
ON CONFLICT DO NOTHING;

INSERT INTO mata_kuliah (kode, nama, sks, semester) VALUES
  ('IF101', 'Algoritma dan Pemrograman', 3, 1),
  ('IF102', 'Struktur Data', 3, 2),
  ('IF201', 'Basis Data', 3, 3),
  ('IF202', 'Pemrograman Web', 3, 4),
  ('IF301', 'Kecerdasan Buatan', 3, 5),
  ('IF302', 'Rekayasa Perangkat Lunak', 3, 6)
ON CONFLICT DO NOTHING;
