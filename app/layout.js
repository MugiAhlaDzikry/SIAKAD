import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { ToastProvider } from '@/contexts/ToastContext';

export const metadata = {
  title: 'SIAKAD - Sistem Informasi Akademik',
  description: 'Sistem Informasi Akademik berbasis Cloud untuk manajemen data mahasiswa, mata kuliah, dan nilai.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body suppressHydrationWarning={true}>
        <AuthProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
