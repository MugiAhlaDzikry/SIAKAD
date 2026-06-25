'use client';

import Modal from './Modal';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Konfirmasi">
      <div className="confirm-dialog">
        <div className="confirm-dialog-icon">⚠️</div>
        <h3>{title || 'Apakah Anda yakin?'}</h3>
        <p>{message || 'Tindakan ini tidak dapat dibatalkan.'}</p>
        <div className="confirm-dialog-actions">
          <button className="btn btn-secondary" onClick={onClose}>Batal</button>
          <button className="btn btn-danger" onClick={onConfirm}>Hapus</button>
        </div>
      </div>
    </Modal>
  );
}
