'use client';

import { useAuth } from '@/contexts/AuthContext';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  GraduationCap, 
  LogOut, 
  Menu,
  X,
  School,
  DatabaseBackup
} from 'lucide-react';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/mahasiswa', icon: Users, label: 'Mahasiswa' },
  { href: '/mata-kuliah', icon: BookOpen, label: 'Mata Kuliah' },
  { href: '/nilai', icon: GraduationCap, label: 'Nilai' },
  { href: '/backup', icon: DatabaseBackup, label: 'Backup Data' },
];

export default function Sidebar() {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
    router.push('/login');
  };

  const userInitial = user?.email?.charAt(0)?.toUpperCase() || 'U';

  return (
    <>
      {!mobileOpen && (
        <button
          className="mobile-menu-btn"
          onClick={() => setMobileOpen(true)}
          aria-label="Open Menu"
        >
          <Menu size={24} strokeWidth={2.5} />
        </button>
      )}

      {mobileOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 99, backdropFilter: 'blur(4px)' }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className="sidebar-brand-icon">
              <School size={28} color="white" />
            </div>
            <div className="sidebar-brand-text">
              <h1>SIAKAD</h1>
              <span>Portal Akademik</span>
            </div>
          </div>
          <button 
            className="mobile-close-btn" 
            onClick={() => setMobileOpen(false)}
            aria-label="Close Menu"
          >
            <X size={24} strokeWidth={2.5} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-title">Menu Utama</span>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <span className="sidebar-link-icon">
                  <Icon size={20} />
                </span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">{userInitial}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">Administrator</div>
              <div className="sidebar-user-email">{user?.email || 'admin@siakad.com'}</div>
            </div>
          </div>
          <button 
            onClick={handleLogout} 
            className="sidebar-link" 
            style={{ color: 'var(--danger)', width: '100%', justifyContent: 'center', background: 'var(--danger-light)', fontWeight: 600 }}
          >
            <LogOut size={18} />
            Keluar Aplikasi
          </button>
        </div>
      </aside>
    </>
  );
}
