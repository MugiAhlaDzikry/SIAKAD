'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/contexts/ToastContext';
import { Search, Plus, Edit, Trash2 } from 'lucide-react';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';

const initialForm = {
  mahasiswa_id: '',
  mata_kuliah_id: '',
  nilai_angka: '',
  semester: 1,
  tahun_ajaran: '2024/2025',
};

const getGrade = (score) => {
  const n = parseFloat(score);
  if (isNaN(n)) return '-';
  if (n >= 80) return 'A';
  if (n >= 70) return 'B';
  if (n >= 60) return 'C';
  if (n >= 50) return 'D';
  return 'E';
};

export default function NilaiPage() {
  const [data, setData] = useState([]);
  const [mahasiswaList, setMahasiswaList] = useState([]);
  const [mataKuliahList, setMataKuliahList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    const [nilaiRes, mhsRes, mkRes] = await Promise.all([
      supabase
        .from('nilai')
        .select('*, mahasiswa(id, nim, nama), mata_kuliah(id, kode, nama)')
        .order('created_at', { ascending: false }),
      supabase.from('mahasiswa').select('id, nim, nama').order('nama'),
      supabase.from('mata_kuliah').select('id, kode, nama').order('nama'),
    ]);

    if (nilaiRes.error) toast.error('Gagal memuat data nilai');
    setData(nilaiRes.data || []);
    setMahasiswaList(mhsRes.data || []);
    setMataKuliahList(mkRes.data || []);
    setLoading(false);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAdd = () => {
    setForm(initialForm);
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setForm({
      mahasiswa_id: item.mahasiswa_id,
      mata_kuliah_id: item.mata_kuliah_id,
      nilai_angka: item.nilai_angka?.toString() || '',
      semester: item.semester || 1,
      tahun_ajaran: item.tahun_ajaran || '2024/2025',
    });
    setEditId(item.id);
    setModalOpen(true);
  };

  const openDelete = (id) => {
    setDeleteId(id);
    setConfirmOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const nilaiAngka = parseFloat(form.nilai_angka);
      if (isNaN(nilaiAngka) || nilaiAngka < 0 || nilaiAngka > 100) {
        throw new Error('Nilai harus antara 0-100');
      }

      const payload = {
        mahasiswa_id: form.mahasiswa_id,
        mata_kuliah_id: form.mata_kuliah_id,
        nilai_angka: nilaiAngka,
        nilai_huruf: getGrade(nilaiAngka),
        semester: parseInt(form.semester),
        tahun_ajaran: form.tahun_ajaran,
      };

      if (editId) {
        const { error } = await supabase
          .from('nilai')
          .update(payload)
          .eq('id', editId);
        if (error) throw error;
        toast.success('Nilai berhasil diperbarui');
      } else {
        const { error } = await supabase
          .from('nilai')
          .insert([payload]);
        if (error) throw error;
        toast.success('Nilai berhasil ditambahkan');
      }

      setModalOpen(false);
      fetchAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from('nilai')
        .delete()
        .eq('id', deleteId);
      if (error) throw error;
      toast.success('Nilai berhasil dihapus');
      setConfirmOpen(false);
      fetchAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filtered = data.filter(item =>
    item.mahasiswa?.nama?.toLowerCase().includes(search.toLowerCase()) ||
    item.mahasiswa?.nim?.toLowerCase().includes(search.toLowerCase()) ||
    item.mata_kuliah?.nama?.toLowerCase().includes(search.toLowerCase()) ||
    item.mata_kuliah?.kode?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Data Nilai</h2>
          <p>Kelola data nilai mahasiswa</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={18} /> Tambah Nilai
          </button>
        </div>
      </div>

      <div className="page-content">
        <div className="card">
          <div className="card-body">
            <div className="toolbar">
              <div className="search-box">
                <Search className="search-box-icon" size={18} />
                <input
                  type="text"
                  className="form-control"
                  placeholder="Cari berdasarkan nama mahasiswa atau mata kuliah..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {loading ? (
              <div className="loading-spinner"><div className="spinner"></div></div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📝</div>
                <h3>Belum ada data nilai</h3>
                <p>
                  {mahasiswaList.length === 0 || mataKuliahList.length === 0
                    ? 'Tambahkan data mahasiswa dan mata kuliah terlebih dahulu.'
                    : 'Klik tombol "Tambah Nilai" untuk menambahkan data baru.'}
                </p>
              </div>
            ) : (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Mahasiswa</th>
                      <th>Mata Kuliah</th>
                      <th>Nilai</th>
                      <th>Grade</th>
                      <th>Semester</th>
                      <th>Tahun Ajaran</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((item) => {
                      const grade = getGrade(item.nilai_angka);
                      return (
                        <tr key={item.id}>
                          <td>
                            <div>
                              <strong>{item.mahasiswa?.nama || '-'}</strong>
                              <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>
                                {item.mahasiswa?.nim || ''}
                              </div>
                            </div>
                          </td>
                          <td>
                            <div>
                              <span>{item.mata_kuliah?.nama || '-'}</span>
                              <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>
                                {item.mata_kuliah?.kode || ''}
                              </div>
                            </div>
                          </td>
                          <td><strong>{item.nilai_angka}</strong></td>
                          <td>
                            <span className={`badge-grade ${grade}`}>{grade}</span>
                          </td>
                          <td>Semester {item.semester}</td>
                          <td>{item.tahun_ajaran || '-'}</td>
                          <td>
                            <div className="action-buttons" style={{ display: 'flex', gap: '8px' }}>
                              <button className="btn-icon edit" onClick={() => openEdit(item)} title="Edit"><Edit size={16} /></button>
                              <button className="btn-icon delete" onClick={() => openDelete(item.id)} title="Hapus"><Trash2 size={16} /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Form */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editId ? 'Edit Nilai' : 'Tambah Nilai'}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="mahasiswa_id">Mahasiswa</label>
            <select
              id="mahasiswa_id"
              name="mahasiswa_id"
              className="form-control"
              value={form.mahasiswa_id}
              onChange={handleChange}
              required
            >
              <option value="">-- Pilih Mahasiswa --</option>
              {mahasiswaList.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nim} - {m.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="mata_kuliah_id">Mata Kuliah</label>
            <select
              id="mata_kuliah_id"
              name="mata_kuliah_id"
              className="form-control"
              value={form.mata_kuliah_id}
              onChange={handleChange}
              required
            >
              <option value="">-- Pilih Mata Kuliah --</option>
              {mataKuliahList.map((mk) => (
                <option key={mk.id} value={mk.id}>
                  {mk.kode} - {mk.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="nilai_angka">Nilai (0-100)</label>
              <input
                id="nilai_angka"
                name="nilai_angka"
                type="number"
                className="form-control"
                placeholder="Contoh: 85"
                min="0"
                max="100"
                step="0.01"
                value={form.nilai_angka}
                onChange={handleChange}
                required
              />
              <span className="form-helper">
                {form.nilai_angka && !isNaN(parseFloat(form.nilai_angka))
                  ? `Grade: ${getGrade(form.nilai_angka)}`
                  : 'A (≥80), B (≥70), C (≥60), D (≥50), E (<50)'}
              </span>
            </div>
            <div className="form-group">
              <label htmlFor="semester">Semester</label>
              <select
                id="semester"
                name="semester"
                className="form-control"
                value={form.semester}
                onChange={handleChange}
                required
              >
                {[1,2,3,4,5,6,7,8].map(s => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tahun_ajaran">Tahun Ajaran</label>
            <input
              id="tahun_ajaran"
              name="tahun_ajaran"
              type="text"
              className="form-control"
              placeholder="Contoh: 2024/2025"
              value={form.tahun_ajaran}
              onChange={handleChange}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Batal
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Menyimpan...' : editId ? 'Perbarui' : 'Simpan'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Hapus Nilai?"
        message="Data nilai ini akan dihapus secara permanen."
      />
    </>
  );
}
