'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        await signUp(email, password);
        setError('');
        setIsRegister(false);
        alert('Registrasi berhasil! Silakan cek email Anda untuk verifikasi, lalu login.');
      } else {
        await signIn(email, password);
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="login-logo">🎓</div>
            <h1>SIAKAD</h1>
            <p>Sistem Informasi Akademik</p>
          </div>

          {error && (
            <div className="login-error">
              <span>⚠</span>
              <span>{error}</span>
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="form-control"
                placeholder="Masukkan email Anda"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="form-control"
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Memproses...' : isRegister ? 'Daftar' : 'Masuk'}
            </button>
          </form>

          <div className="login-footer">
            {isRegister ? (
              <p>
                Sudah punya akun?{' '}
                <a href="#" onClick={(e) => { e.preventDefault(); setIsRegister(false); setError(''); }}>
                  Masuk di sini
                </a>
              </p>
            ) : (
              <p>
                Belum punya akun?{' '}
                <a href="#" onClick={(e) => { e.preventDefault(); setIsRegister(true); setError(''); }}>
                  Daftar sekarang
                </a>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
