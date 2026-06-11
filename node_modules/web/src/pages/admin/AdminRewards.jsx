import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';

const AdminRewards = () => {
  const [rewards, setRewards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);
  const [selectedRewardId, setSelectedRewardId] = useState(null);

  const fetchRewards = async () => {
    try {
      const res = await api.get('/admin/rewards');
      setRewards(res.data);
    } catch (error) {
      console.error('Failed to fetch rewards:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRewards();
  }, []);

  const handleApprove = async (id) => {
    setProcessingId(id);
    try {
      await api.put(`/admin/rewards/${id}/approve`);
      // Refresh list
      fetchRewards();
    } catch (error) {
      console.error('Failed to approve reward:', error);
      alert('Gagal menyetujui penukaran.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleRevisionSubmit = async () => {
    setProcessingId(selectedRewardId);
    try {
      await api.put(`/admin/rewards/${selectedRewardId}/revision`);
      setIsRevisionModalOpen(false);
      fetchRewards();
    } catch (error) {
      console.error('Failed to request revision:', error);
      alert('Gagal mengirim permintaan revisi.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <AdminLayout activePage="rewards">
      <main className="p-8 md:p-12 lg:p-16 xl:px-24 w-full max-w-7xl mx-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="text-[24px] font-bold text-slate-900 tracking-tight mb-2">Reward Validation</h1>
            <p className="text-[13px] text-slate-500 font-medium leading-relaxed">Review reward claim requests, confirm points accuracy, and authorize ecokadia coin rewards for district residents.</p>
          </div>
          <div className="flex items-center gap-4 bg-white px-6 py-5 rounded-[24px] border border-slate-200/80 shadow-sm">
            <div className="flex flex-col items-center px-4 border-r border-slate-100">
              <span className="text-[20px] font-black text-[#064E3B]">{rewards.length}</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending</span>
            </div>
            <div className="flex flex-col items-center px-4">
              <span className="text-[20px] font-black text-blue-600">142</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Approved</span>
            </div>
          </div>
        </header>
        <div className="space-y-6">
          {isLoading ? (
            <div className="bg-white p-12 rounded-[24px] border border-slate-200/80 shadow-sm flex flex-col items-center justify-center">
              <div className="animate-spin inline-block rounded-full h-8 w-8 border-t-2 border-b-2 border-[#064E3B] mb-4"></div>
              <p className="text-[14px] font-medium text-slate-500">Loading pending validations...</p>
            </div>
          ) : rewards.length === 0 ? (
            <div className="bg-white p-16 rounded-[24px] border border-slate-200/80 shadow-sm flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-emerald-500 text-[32px]">check_circle</span>
              </div>
              <h3 className="text-[18px] font-bold text-slate-900 mb-1">All Caught Up!</h3>
              <p className="text-[14px] text-slate-500">There are no pending reward validations at the moment.</p>
            </div>
          ) : (
            rewards.map((r, idx) => (
              <div 
                key={r.id} 
                className="bg-white rounded-[24px] border border-slate-200/80 shadow-sm overflow-hidden flex flex-col md:flex-row group hover:shadow-md transition-shadow"
              >
                {/* Image Section */}
                <div className="w-full md:w-64 h-48 md:h-auto bg-slate-100 relative shrink-0">
                  <img 
                    src={r.reward?.imageUrl || 'https://images.unsplash.com/photo-1605600659873-d808a1d85f25?auto=format&fit=crop&q=80&w=400'} 
                    alt={r.reward?.title || 'Reward Item'}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-[#064E3B] text-white text-[10px] font-bold px-2.5 py-1 rounded-md shadow-sm flex items-center gap-1">
                    <span className="material-symbols-outlined text-[12px]">eco</span>
                    ECOKADIA
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-[18px] font-black text-slate-900 mb-1">{r.user?.name}</h3>
                        <p className="text-[13px] text-slate-500 font-medium flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[14px]">schedule</span>
                          Requested {new Date(r.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="block text-[24px] font-black text-[#064E3B] leading-none">{r.pointsSpent || r.reward?.pointsCost || 0}</span>
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Points</span>
                      </div>
                    </div>

                    <div className="mb-6">
                      <div className="flex items-center justify-between text-[13px] font-bold text-slate-700 mb-2">
                        <span>{r.reward?.title || 'Reward Item'}</span>
                        <span className="text-amber-600">Pending Approval</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 w-[85%] rounded-full"></div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mt-4 pt-4 border-t border-slate-100">
                    <button 
                      onClick={() => handleApprove(r.id)}
                      disabled={processingId === r.id}
                      className="flex-1 bg-[#064E3B] hover:bg-[#064E3B]/90 text-white font-bold text-[14px] py-3 rounded-xl flex items-center justify-center gap-2 shadow-sm shadow-[#064E3B]/20 transition-colors disabled:opacity-50"
                    >
                      {processingId === r.id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                      ) : (
                        <span className="material-symbols-outlined text-[18px]">verified</span>
                      )}
                      Approve Reward
                    </button>
                    <button 
                      onClick={() => { setSelectedRewardId(r.id); setIsRevisionModalOpen(true); }}
                      className="flex-1 bg-white hover:bg-red-50 text-red-600 border border-red-200 font-bold text-[14px] py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">assignment_return</span>
                      Request Revision
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
          
          {rewards.length > 0 && (
            <div className="text-center mt-8">
              <button className="text-[13px] font-bold text-slate-500 hover:text-slate-900 transition-colors">
                Load more pending validations v
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Revision Modal */}
      <AnimatePresence>
        {isRevisionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-[32px] shadow-2xl w-full max-w-md p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-[20px] font-black text-slate-900">Request Revision</h2>
                <button onClick={() => setIsRevisionModalOpen(false)} className="w-8 h-8 flex items-center justify-center bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"><span className="material-symbols-outlined text-[18px]">close</span></button>
              </div>
              <p className="text-[13px] text-slate-500 mb-4">Send this request back to the user to fix any missing or invalid details.</p>
              <textarea 
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-[14px] focus:outline-none focus:border-[#064E3B] h-32 resize-none mb-6 bg-slate-50 focus:bg-white transition-all" 
                placeholder="Type your reason for revision..."
              ></textarea>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button onClick={() => setIsRevisionModalOpen(false)} className="px-6 py-2.5 text-[14px] font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
                <button onClick={handleRevisionSubmit} className="px-6 py-2.5 bg-red-600 text-white rounded-xl text-[14px] font-bold shadow-md shadow-red-600/20 hover:bg-red-700 transition-colors flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">send</span>
                  Send Request
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default AdminRewards;
