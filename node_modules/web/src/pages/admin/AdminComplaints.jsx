import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import api from '../../lib/api';

const AdminComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('Semua'); // Semua, pending, diproses, selesai
  const [processingId, setProcessingId] = useState(null);

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/admin/complaints');
      setComplaints(res.data);
    } catch (error) {
      console.error('Failed to fetch complaints:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    setProcessingId(id);
    try {
      await api.put(`/admin/complaints/${id}/status`, { status });
      await fetchComplaints();
    } catch (error) {
      console.error('Failed to update status:', error);
      alert('Gagal mengupdate status laporan.');
    } finally {
      setProcessingId(null);
    }
  };

  const filteredComplaints = complaints.filter(c => {
    if (filter === 'Semua') return true;
    return c.status === filter;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-[12px] font-bold">Menunggu</span>;
      case 'diproses':
        return <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-[12px] font-bold">Diproses</span>;
      case 'selesai':
        return <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[12px] font-bold">Selesai</span>;
      default:
        return <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-[12px] font-bold">{status}</span>;
    }
  };

  if (isLoading) {
    return (
      <AdminLayout activePage="complaints">
        <div className="flex items-center justify-center min-h-screen bg-slate-50">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#064E3B]"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout activePage="complaints">
      <main className="p-8 md:p-12 lg:p-16 xl:px-24 w-full max-w-7xl mx-auto bg-slate-50 min-h-screen">
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-[32px] font-black text-slate-900 tracking-tight mb-2">Laporan Warga</h1>
            <p className="text-[15px] text-slate-500 font-medium">Kelola dan tangani pengaduan masalah lingkungan dari warga.</p>
          </div>
          <div className="flex p-1 bg-slate-200/50 rounded-xl">
            {['Semua', 'pending', 'diproses', 'selesai'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-6 py-2 rounded-lg text-[13px] font-bold capitalize transition-colors ${
                  filter === f 
                    ? 'bg-white text-[#064E3B] shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {f === 'pending' ? 'Menunggu' : f}
              </button>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredComplaints.length > 0 ? filteredComplaints.map(report => (
            <div key={report.id} className="bg-white rounded-[24px] border border-slate-200/80 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
              <div className="flex-1 p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={report.user?.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${report.user?.name || report.id}&backgroundColor=d1d4f9,b6e3f4,c0aede`} 
                      alt={report.user?.name}
                      className="w-10 h-10 rounded-full object-cover bg-slate-100"
                    />
                    <div>
                      <h3 className="text-[15px] font-bold text-slate-900 leading-tight">{report.user?.name || 'Warga'}</h3>
                      <p className="text-[12px] text-slate-500 font-medium">
                        {new Date(report.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(report.status)}
                </div>

                <h4 className="text-[18px] font-black text-slate-800 mb-2">{report.category}</h4>
                <p className="text-[14px] text-slate-600 mb-4 line-clamp-3 leading-relaxed">
                  {report.description}
                </p>

                <div className="flex items-center gap-2 text-[13px] text-slate-500 font-medium mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <span className="material-symbols-outlined text-[18px] text-slate-400">location_on</span>
                  <span className="truncate">{report.location}</span>
                </div>

                {report.photos && report.photos.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {report.photos.map((photo, i) => {
                      const isAbsolute = photo.startsWith('http') || photo.startsWith('blob:') || photo.startsWith('data:');
                      const photoUrl = isAbsolute 
                        ? photo 
                        : `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${photo.startsWith('/') ? '' : '/'}${photo}`;
                      
                      return (
                        <img 
                          key={i} 
                          src={photoUrl} 
                          alt="Foto Laporan" 
                          className="w-24 h-24 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                        />
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="bg-slate-50 px-6 py-5 border-t border-slate-100 flex items-center justify-end gap-3">
                {report.status === 'pending' && (
                  <>
                    <button 
                      onClick={() => handleUpdateStatus(report.id, 'diproses')}
                      disabled={processingId === report.id}
                      className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-[13px] font-bold shadow-sm shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      Proses Laporan
                    </button>
                    <button 
                      onClick={() => handleUpdateStatus(report.id, 'selesai')}
                      disabled={processingId === report.id}
                      className="px-6 py-2.5 bg-[#064E3B] text-white rounded-xl text-[13px] font-bold shadow-sm shadow-[#064E3B]/20 hover:bg-[#064E3B]/90 disabled:opacity-50 transition-colors"
                    >
                      Tandai Selesai
                    </button>
                  </>
                )}
                {report.status === 'diproses' && (
                  <button 
                    onClick={() => handleUpdateStatus(report.id, 'selesai')}
                    disabled={processingId === report.id}
                    className="px-6 py-2.5 bg-[#064E3B] text-white rounded-xl text-[13px] font-bold shadow-sm shadow-[#064E3B]/20 hover:bg-[#064E3B]/90 disabled:opacity-50 transition-colors"
                  >
                    Tandai Selesai
                  </button>
                )}
                {report.status === 'selesai' && (
                  <span className="text-[13px] font-bold text-slate-500 py-2.5">
                    Penanganan Selesai
                  </span>
                )}
              </div>
            </div>
          )) : (
            <div className="col-span-full py-20 text-center">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-[32px] text-slate-400">check_circle</span>
              </div>
              <h3 className="text-[18px] font-bold text-slate-900 mb-1">Semua Aman!</h3>
              <p className="text-slate-500">Tidak ada laporan dengan status ini.</p>
            </div>
          )}
        </div>
      </main>
    </AdminLayout>
  );
};

export default AdminComplaints;
