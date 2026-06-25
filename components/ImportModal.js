'use client';

import { useState, useRef } from 'react';
import Modal from './Modal';
import * as XLSX from 'xlsx';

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
        <label>Pilih File Excel (.xlsx / .xls)</label>
        <input 
          type="file" 
          accept=".xlsx, .xls" 
          onChange={handleFileChange}
          ref={fileInputRef}
          className="form-control"
          style={{ padding: '8px' }}
        />
        <div style={{ marginTop: '10px', fontSize: '13px', color: 'var(--gray-500)' }}>
          Kolom yang wajib ada: <strong>{expectedColumns.join(', ')}</strong>
          <br/>
          <button 
            type="button" 
            onClick={handleDownloadTemplate}
            style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '4px 0', fontWeight: '600' }}
          >
            Download Template Contoh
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
