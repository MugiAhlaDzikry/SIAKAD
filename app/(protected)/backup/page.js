'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/contexts/ToastContext';
import { DatabaseBackup, Download, FileJson, Table } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function BackupPage() {
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const downloadFile = (content, filename, type) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportJSON = async () => {
    setLoading(true);
    try {
      const [mhs, mk, nilai] = await Promise.all([
        supabase.from('mahasiswa').select('*'),
        supabase.from('mata_kuliah').select('*'),
        supabase.from('nilai').select('*')
      ]);

      const data = {
        mahasiswa: mhs.data || [],
        mata_kuliah: mk.data || [],
        nilai: nilai.data || [],
        exported_at: new Date().toISOString()
      };

      downloadFile(JSON.stringify(data, null, 2), `siakad_full_backup_${Date.now()}.json`, 'application/json');
      toast.success('Full backup JSON berhasil diunduh');
    } catch (err) {
      toast.error('Gagal mengunduh backup: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = async (table) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from(table).select('*');
      if (error) throw error;
      
      if (!data || data.length === 0) {
        toast.info(`Tabel ${table} kosong, tidak ada data untuk diunduh.`);
        return;
      }

      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, table);
      
      const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      downloadFile(excelBuffer, `${table}_backup_${Date.now()}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      
      toast.success(`Data ${table} berhasil diunduh (Excel)`);
    } catch (err) {
      toast.error(`Gagal mengunduh Excel ${table}: ` + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Backup Data</h2>
          <p>Amankan dan unduh seluruh data sistem Anda</p>
        </div>
      </div>

      <div className="page-content">
        <div className="charts-grid">
          
          {/* Full Backup Card */}
          <div className="card">
            <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '32px 32px 24px' }}>
              <div className="stat-card-icon" style={{ background: 'var(--primary-light)', color: 'var(--primary)', width: 56, height: 56, borderRadius: 16 }}>
                <DatabaseBackup size={28} />
              </div>
              <div>
                <h3 style={{ fontSize: 20, marginBottom: 4, padding: 0 }}>Full System Backup</h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Unduh seluruh database (JSON)</p>
              </div>
            </div>
            <div className="card-body" style={{ paddingTop: 24 }}>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: 15, lineHeight: 1.6 }}>
                Opsi ini akan mengunduh seluruh data aplikasi secara komprehensif (Mahasiswa, Mata Kuliah, dan Nilai) ke dalam satu file berformat JSON. Sangat berguna untuk kebutuhan <i>developer</i> atau pemulihan sistem darurat.
              </p>
              <button className="btn btn-primary" style={{ width: '100%', padding: '16px' }} onClick={exportJSON} disabled={loading}>
                <FileJson size={20} /> {loading ? 'Memproses Backup...' : 'Unduh Full Backup (JSON)'}
              </button>
            </div>
          </div>

          {/* Table Backup Card */}
          <div className="card">
            <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '32px 32px 24px' }}>
              <div className="stat-card-icon" style={{ background: 'var(--success-light)', color: 'var(--success)', width: 56, height: 56, borderRadius: 16 }}>
                <Table size={28} />
              </div>
              <div>
                <h3 style={{ fontSize: 20, marginBottom: 4, padding: 0 }}>Backup per Tabel</h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Unduh spesifik ke format Excel (.xlsx)</p>
              </div>
            </div>
            <div className="card-body" style={{ paddingTop: 24 }}>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: 15, lineHeight: 1.6 }}>
                Pilih opsi ini jika Anda ingin mengunduh data dari entitas tertentu saja. File berformat Excel (.xlsx) ini dapat Anda buka langsung dan diedit menggunakan aplikasi Microsoft Excel atau Google Sheets.
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'space-between', padding: '16px' }} onClick={() => exportExcel('mahasiswa')} disabled={loading}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Download size={18} /> Data Mahasiswa</span>
                  <span className="badge badge-success">XLSX</span>
                </button>
                <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'space-between', padding: '16px' }} onClick={() => exportExcel('mata_kuliah')} disabled={loading}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Download size={18} /> Data Mata Kuliah</span>
                  <span className="badge badge-warning">XLSX</span>
                </button>
                <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'space-between', padding: '16px' }} onClick={() => exportExcel('nilai')} disabled={loading}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Download size={18} /> Data Nilai</span>
                  <span className="badge badge-info">XLSX</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
