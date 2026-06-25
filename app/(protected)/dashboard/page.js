'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Users, 
  BookOpen, 
  FileText, 
  Award, 
  TrendingUp,
  Clock
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalMahasiswa: 0,
    totalMataKuliah: 0,
    totalNilai: 0,
    rataRata: 0
  });
  
  const [jurusanData, setJurusanData] = useState([]);
  const [distribusiNilai, setDistribusiNilai] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      setLoading(true);
      
      try {
        // 1. Fetch counts
        const { count: countMhs } = await supabase.from('mahasiswa').select('*', { count: 'exact', head: true });
        const { count: countMK } = await supabase.from('mata_kuliah').select('*', { count: 'exact', head: true });
        const { count: countNilai } = await supabase.from('nilai').select('*', { count: 'exact', head: true });
        
        // 2. Fetch all nilai for average and distribution
        const { data: nilaiData } = await supabase.from('nilai').select('nilai_angka, nilai_huruf');
        
        let avg = 0;
        let dist = { A: 0, B: 0, C: 0, D: 0, E: 0 };
        
        if (nilaiData && nilaiData.length > 0) {
          const total = nilaiData.reduce((acc, curr) => acc + Number(curr.nilai_angka), 0);
          avg = (total / nilaiData.length).toFixed(2);
          
          nilaiData.forEach(n => {
            if (n.nilai_huruf && dist[n.nilai_huruf] !== undefined) {
              dist[n.nilai_huruf]++;
            }
          });
        }
        
        setStats({
          totalMahasiswa: countMhs || 0,
          totalMataKuliah: countMK || 0,
          totalNilai: countNilai || 0,
          rataRata: avg
        });
        
        // Format distribution for Recharts
        setDistribusiNilai([
          { name: 'A', value: dist.A, color: '#10b981' },
          { name: 'B', value: dist.B, color: '#3b82f6' },
          { name: 'C', value: dist.C, color: '#f59e0b' },
          { name: 'D', value: dist.D, color: '#f97316' },
          { name: 'E', value: dist.E, color: '#ef4444' }
        ]);

        // 3. Fetch jurusan group
        const { data: mhsData } = await supabase.from('mahasiswa').select('jurusan');
        if (mhsData) {
          const jCount = {};
          mhsData.forEach(m => {
            const j = m.jurusan || 'Lainnya';
            jCount[j] = (jCount[j] || 0) + 1;
          });
          
          const colors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6'];
          const jArray = Object.keys(jCount).map((key, i) => ({
            name: key,
            Mahasiswa: jCount[key],
            color: colors[i % colors.length]
          })).sort((a, b) => b.Mahasiswa - a.Mahasiswa).slice(0, 5); // Top 5
          
          setJurusanData(jArray);
        }

        // 4. Fetch recent activities (latest nilai)
        const { data: recentNilai } = await supabase
          .from('nilai')
          .select(`
            id, created_at, nilai_angka, nilai_huruf,
            mahasiswa (nama),
            mata_kuliah (nama)
          `)
          .order('created_at', { ascending: false })
          .limit(5);
          
        if (recentNilai) setRecentActivities(recentNilai);

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: 'var(--surface-solid)', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-md)' }}>
          <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>{label}</p>
          <p style={{ margin: 0, color: payload[0].payload.color, fontWeight: 700 }}>
            Jumlah: {payload[0].value}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Dashboard Overview</h2>
          <p>Ringkasan performa akademik dan data sistem</p>
        </div>
      </div>

      <div className="page-content">
        {loading ? (
          <div className="loading-spinner"><div className="spinner"></div></div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card blue">
                <div className="stat-card-info">
                  <h3>{stats.totalMahasiswa}</h3>
                  <p>Total Mahasiswa</p>
                </div>
                <div className="stat-card-icon"><Users size={28} /></div>
              </div>
              
              <div className="stat-card green">
                <div className="stat-card-info">
                  <h3>{stats.totalMataKuliah}</h3>
                  <p>Mata Kuliah Aktif</p>
                </div>
                <div className="stat-card-icon"><BookOpen size={28} /></div>
              </div>
              
              <div className="stat-card orange">
                <div className="stat-card-info">
                  <h3>{stats.totalNilai}</h3>
                  <p>Total Data Nilai</p>
                </div>
                <div className="stat-card-icon"><FileText size={28} /></div>
              </div>
              
              <div className="stat-card purple">
                <div className="stat-card-info">
                  <h3>{stats.rataRata}</h3>
                  <p>Rata-rata Nilai IPK</p>
                </div>
                <div className="stat-card-icon"><Award size={28} /></div>
              </div>
            </div>

            <div className="charts-grid">
              {/* Chart 1: Mahasiswa per Jurusan */}
              <div className="chart-card">
                <div className="chart-card-header" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Users size={18} color="var(--primary)" /> Distribusi Jurusan
                </div>
                <div className="chart-card-body">
                  {jurusanData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={jurusanData} margin={{ top: 20, right: 20, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                        <Bar dataKey="Mahasiswa" radius={[6, 6, 0, 0]} maxBarSize={50}>
                          {jurusanData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div style={{ color: 'var(--text-tertiary)', textAlign: 'center', width: '100%' }}>Tidak ada data mahasiswa</div>
                  )}
                </div>
              </div>

              {/* Chart 2: Distribusi Nilai Huruf */}
              <div className="chart-card">
                <div className="chart-card-header" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={18} color="var(--success)" /> Distribusi Nilai (Huruf)
                </div>
                <div className="chart-card-body">
                  {stats.totalNilai > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={distribusiNilai} margin={{ top: 20, right: 20, left: -20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-light)" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 14, fontWeight: 'bold', fill: 'var(--text-secondary)' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={50}>
                          {distribusiNilai.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div style={{ color: 'var(--text-tertiary)', textAlign: 'center', width: '100%' }}>Tidak ada data nilai</div>
                  )}
                </div>
              </div>
            </div>

            {/* Recent Activities List */}
            <div className="card" style={{ marginTop: '24px' }}>
              <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={18} color="var(--secondary)" /> Aktivitas Nilai Terbaru
              </div>
              <div className="card-body">
                {recentActivities.length > 0 ? (
                  <div className="activity-list">
                    {recentActivities.map((act) => (
                      <div className="activity-item" key={act.id}>
                        <div className="activity-dot" style={{ background: `var(--${act.nilai_huruf === 'A' ? 'success' : act.nilai_huruf === 'E' ? 'danger' : 'primary'})` }}></div>
                        <div className="activity-text">
                          <strong>{act.mahasiswa?.nama}</strong> mendapat nilai <strong>{act.nilai_angka} ({act.nilai_huruf})</strong> di mata kuliah <strong>{act.mata_kuliah?.nama}</strong>
                        </div>
                        <div className="activity-time">
                          {new Date(act.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state" style={{ padding: '20px' }}>
                    <p>Belum ada aktivitas input nilai</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
