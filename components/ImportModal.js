'use client';

import { useState, useRef } from 'react';
import Modal from './Modal';
import * as XLSX from 'xlsx';
import { UploadCloud, FileSpreadsheet, AlertCircle, Download } from 'lucide-react';

export default function ImportModal({ isOpen, onClose, onImport, title, expectedColumns, sampleData }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      if (selected.name.endsWith('.csv')) {
        setError('Harap unggah file dalam format Excel (.xlsx atau .xls), bukan CSV.');
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      setFile(selected);
      setError('');
    }
  };

  const processFile = async () => {
    if (!file) {
      setError('Pilih file terlebih dahulu');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });

      if (jsonData.length === 0) {
        throw new Error('File kosong atau tidak dapat dibaca');
      }

      // Check expected columns (basic validation)
      const firstRow = jsonData[0];
      const missingColumns = expectedColumns.filter(col => !(col in firstRow));
      
      if (missingColumns.length > 0) {
        throw new Error(`File tidak memiliki kolom yang wajib: ${missingColumns.join(', ')}`);
      }

      await onImport(jsonData);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat memproses file');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([sampleData]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, `Template_${title.replace(/\s+/g, '_')}.xlsx`);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="form-group">
        <div style={{
          border: file ? '2px solid var(--primary)' : '2px dashed var(--primary)',
          borderRadius: '16px',
          padding: '40px 24px',
          textAlign: 'center',
          background: file ? 'var(--surface-solid)' : 'var(--primary-light)',
          cursor: 'pointer',
          position: 'relative',
          transition: 'var(--transition-fast)'
        }}>
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            onChange={handleFileChange}
            ref={fileInputRef}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              opacity: 0,
              cursor: 'pointer'
            }}
          />
          <div style={{ pointerEvents: 'none' }}>
            {file ? (
              <FileSpreadsheet size={48} color="var(--primary)" style={{ margin: '0 auto 16px' }} />
            ) : (
              <UploadCloud size={48} color="var(--primary)" style={{ margin: '0 auto 16px' }} />
            )}
            <h4 style={{ fontSize: '16px', fontWeight: '700', color: file ? 'var(--text-primary)' : 'var(--primary)', marginBottom: '8px' }}>
              {file ? file.name : "Klik atau seret file Excel ke sini"}
            </h4>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              {file ? `${(file.size / 1024).toFixed(2)} KB` : "Format yang didukung: .xlsx, .xls"}
            </p>
          </div>
        </div>

        <div style={{ marginTop: '20px', fontSize: '14px', color: 'var(--text-secondary)', background: 'var(--bg-main)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '16px' }}>
            <AlertCircle size={20} color="var(--warning)" style={{ flexShrink: 0 }} />
            <div>
              Pastikan baris pertama pada file Excel berisi header kolom berikut:<br/>
              <strong style={{ color: 'var(--text-primary)', display: 'block', marginTop: '4px' }}>{expectedColumns.join(', ')}</strong>
            </div>
          </div>
          <button 
            type="button" 
            onClick={handleDownloadTemplate}
            className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            <Download size={18} /> Download Template Excel
          </button>
        </div>
      </div>

      {error && (
        <div className="login-error" style={{ marginBottom: '16px' }}>
          <span>⚠</span>
          <span>{error}</span>
        </div>
      )}

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
          Batal
        </button>
        <button type="button" className="btn btn-primary" onClick={processFile} disabled={loading || !file}>
          {loading ? 'Memproses...' : 'Upload & Import'}
        </button>
      </div>
    </Modal>
  );
}
