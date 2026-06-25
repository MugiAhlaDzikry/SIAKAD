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
  kode: '',
  nama: '',
  sks: 3,
  semester: 1,
};

export default function MataKuliahPage() {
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
      .from('mata_kuliah')
      .select('*')
      .order('semester', { ascending: true });
    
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
      kode: item.kode,
      nama: item.nama,
      sks: item.sks || 3,
      semester: item.semester || 1,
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
        kode: String(row.kode || '').trim(),
        nama: String(row.nama || '').trim(),
        sks: row.sks ? parseInt(row.sks) : 3,
        semester: row.semester ? parseInt(row.semester) : 1,
      })).filter(row => row.kode && row.nama); // Filter valid records

      if (formattedData.length === 0) {
        throw new Error('Tidak ada data valid yang ditemukan dalam file');
      }

      const { error } = await supabase
        .from('mata_kuliah')
        .insert(formattedData);
      
      if (error) {
        if (error.code === '23505') {
          throw new Error('Beberapa Kode Mata Kuliah sudah terdaftar di database');
        }
        throw error;
      }

      toast.success(`${formattedData.length} data mata kuliah berhasil diimpor`);
      setImportModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...form,
        sks: parseInt(form.sks),
        semester: parseInt(form.semester),
      };

      if (editId) {
        const { error } = await supabase
          .from('mata_kuliah')
          .update(payload)
          .eq('id', editId);
        if (error) throw error;
        toast.success('Data mata kuliah berhasil diperbarui');
      } else {
        const { error } = await supabase
          .from('mata_kuliah')
          .insert([payload]);
        if (error) throw error;
        toast.success('Data mata kuliah berhasil ditambahkan');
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
        .from('mata_kuliah')
        .delete()
        .eq('id', deleteId);
      if (error) throw error;
      toast.success('Data mata kuliah berhasil dihapus');
      setConfirmOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filtered = data.filter(item =>
    item.nama?.toLowerCase().includes(search.toLowerCase()) ||
    item.kode?.toLowerCase().includes(search.toLowerCase())
  );

  // Group by semester for visual
  const totalSKS = data.reduce((sum, mk) => sum + (mk.sks || 0), 0);

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Data Mata Kuliah</h2>
          <p>Kelola data mata kuliah — Total: {data.length} MK, {totalSKS} SKS</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => setImportModalOpen(true)}>
            <Download size={18} /> Import Data
          </button>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={18} /> Tambah Mata Kuliah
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
                  placeholder="Cari berdasarkan kode atau nama mata kuliah..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {loading ? (
              <div className="loading-spinner"><div className="spinner"></div></div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📚</div>
                <h3>Belum ada data mata kuliah</h3>
                <p>Klik tombol &quot;Tambah Mata Kuliah&quot; untuk menambahkan data baru.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Kode</th>
                      <th>Nama Mata Kuliah</th>
                      <th>SKS</th>
                      <th>Semester</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((item) => (
                      <tr key={item.id}>
                        <td><strong>{item.kode}</strong></td>
                        <td>{item.nama}</td>
                        <td>
                          <span className="badge badge-info">{item.sks} SKS</span>
                        </td>
                        <td>Semester {item.semester}</td>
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
        title={editId ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah'}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="kode">Kode Mata Kuliah</label>
              <input
                id="kode"
                name="kode"
                type="text"
                className="form-control"
                placeholder="Contoh: IF101"
                value={form.kode}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="sks">SKS</label>
              <input
                id="sks"
                name="sks"
                type="number"
                className="form-control"
                min="1"
                max="6"
                value={form.sks}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="nama">Nama Mata Kuliah</label>
            <input
              id="nama"
              name="nama"
              type="text"
              className="form-control"
              placeholder="Masukkan nama mata kuliah"
              value={form.nama}
              onChange={handleChange}
              required
            />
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
        title="Hapus Mata Kuliah?"
        message="Data mata kuliah ini akan dihapus secara permanen beserta semua data nilai yang terkait."
      />

      <ImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImport={handleImport}
        title="Import Data Mata Kuliah"
        expectedColumns={['kode', 'nama']}
        sampleData={{
          kode: 'IF101',
          nama: 'Algoritma Pemrograman',
          sks: 3,
          semester: 1
        }}
      />
    </>
  );
}
