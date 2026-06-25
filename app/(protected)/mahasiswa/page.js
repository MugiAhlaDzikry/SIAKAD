'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/contexts/ToastContext';
import { Search, Download, Plus, Edit, Trash2 } from 'lucide-react';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import ImportModal from '@/components/ImportModal';

const initialForm = {
  nim: '',
  nama: '',
  email: '',
  jurusan: '',
  angkatan: new Date().getFullYear(),
  status: 'Aktif',
};

export default function MahasiswaPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: result, error } = await supabase
      .from('mahasiswa')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      toast.error('Gagal memuat data: ' + error.message);
    } else {
      setData(result || []);
    }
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
      nim: item.nim,
      nama: item.nama,
      email: item.email || '',
      jurusan: item.jurusan || '',
      angkatan: item.angkatan || new Date().getFullYear(),
      status: item.status || 'Aktif',
    });
    setEditId(item.id);
    setModalOpen(true);
  };

  const openDelete = (id) => {
    setDeleteId(id);
    setConfirmOpen(true);
  };

  const handleImport = async (jsonData) => {
    try {
      // Map JSON to match database columns
      const formattedData = jsonData.map(row => ({
        nim: String(row.nim || '').trim(),
        nama: String(row.nama || '').trim(),
        email: row.email ? String(row.email).trim() : null,
        jurusan: row.jurusan ? String(row.jurusan).trim() : null,
        angkatan: row.angkatan ? parseInt(row.angkatan) : new Date().getFullYear(),
        status: row.status ? String(row.status).trim() : 'Aktif',
      })).filter(row => row.nim && row.nama); // Filter valid records

      if (formattedData.length === 0) {
        throw new Error('Tidak ada data valid yang ditemukan dalam file');
      }

      const { error } = await supabase
        .from('mahasiswa')
        .insert(formattedData);
      
      if (error) {
        // Handle duplicate NIMs or other constraint errors
        if (error.code === '23505') {
          throw new Error('Beberapa NIM sudah terdaftar di database');
        }
        throw error;
      }

      toast.success(`${formattedData.length} data mahasiswa berhasil diimpor`);
      setImportModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.message);
      throw err; // Re-throw to be caught by ImportModal
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editId) {
        const { error } = await supabase
          .from('mahasiswa')
          .update(form)
          .eq('id', editId);
        if (error) throw error;
        toast.success('Data mahasiswa berhasil diperbarui');
      } else {
        const { error } = await supabase
          .from('mahasiswa')
          .insert([form]);
        if (error) throw error;
        toast.success('Data mahasiswa berhasil ditambahkan');
      }

      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from('mahasiswa')
        .delete()
        .eq('id', deleteId);
      if (error) throw error;
      toast.success('Data mahasiswa berhasil dihapus');
      setConfirmOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filtered = data.filter(item =>
    item.nama?.toLowerCase().includes(search.toLowerCase()) ||
    item.nim?.toLowerCase().includes(search.toLowerCase()) ||
    item.jurusan?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Data Mahasiswa</h2>
          <p>Kelola data mahasiswa yang terdaftar</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => setImportModalOpen(true)}>
            <Download size={18} /> Import Data
          </button>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={18} /> Tambah Mahasiswa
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
                  placeholder="Cari berdasarkan nama, NIM, atau jurusan..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {loading ? (
              <div className="loading-spinner"><div className="spinner"></div></div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🎓</div>
                <h3>Belum ada data mahasiswa</h3>
                <p>Klik tombol &quot;Tambah Mahasiswa&quot; untuk menambahkan data baru.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>NIM</th>
                      <th>Nama</th>
                      <th>Email</th>
                      <th>Jurusan</th>
                      <th>Angkatan</th>
                      <th>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((item) => (
                      <tr key={item.id}>
                        <td><strong>{item.nim}</strong></td>
                        <td>{item.nama}</td>
                        <td>{item.email || '-'}</td>
                        <td>{item.jurusan || '-'}</td>
                        <td>{item.angkatan || '-'}</td>
                        <td>
                          <span className={`badge ${item.status === 'Aktif' ? 'badge-success' : item.status === 'Cuti' ? 'badge-warning' : 'badge-danger'}`}>
                            {item.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons" style={{ display: 'flex', gap: '8px' }}>
                            <button className="btn-icon edit" onClick={() => openEdit(item)} title="Edit"><Edit size={16} /></button>
                            <button className="btn-icon delete" onClick={() => openDelete(item.id)} title="Hapus"><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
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
        title={editId ? 'Edit Mahasiswa' : 'Tambah Mahasiswa'}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="nim">NIM</label>
              <input
                id="nim"
                name="nim"
                type="text"
                className="form-control"
                placeholder="Contoh: 2024001"
                value={form.nim}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="angkatan">Angkatan</label>
              <input
                id="angkatan"
                name="angkatan"
                type="number"
                className="form-control"
                value={form.angkatan}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="nama">Nama Lengkap</label>
            <input
              id="nama"
              name="nama"
              type="text"
              className="form-control"
              placeholder="Masukkan nama lengkap"
              value={form.nama}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              className="form-control"
              placeholder="Masukkan email"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="jurusan">Jurusan</label>
              <input
                id="jurusan"
                name="jurusan"
                type="text"
                className="form-control"
                placeholder="Contoh: Teknik Informatika"
                value={form.jurusan}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                className="form-control"
                value={form.status}
                onChange={handleChange}
              >
                <option value="Aktif">Aktif</option>
                <option value="Cuti">Cuti</option>
                <option value="Lulus">Lulus</option>
                <option value="Drop Out">Drop Out</option>
              </select>
            </div>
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
        title="Hapus Mahasiswa?"
        message="Data mahasiswa ini akan dihapus secara permanen beserta semua data nilai yang terkait."
      />

      <ImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImport={handleImport}
        title="Import Data Mahasiswa"
        expectedColumns={['nim', 'nama']}
        sampleData={{
          nim: '2024001',
          nama: 'Budi Santoso',
          email: 'budi@example.com',
          jurusan: 'Teknik Informatika',
          angkatan: 2024,
          status: 'Aktif'
        }}
      />
    </>
  );
}
