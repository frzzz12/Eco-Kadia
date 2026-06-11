import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../lib/api';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', village: 'Kadia', role: 'warga' });

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const res = await api.get('/admin/users');
      setUsers(res.data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', formData);
      setIsAddModalOpen(false);
      setFormData({ name: '', email: '', password: '', village: 'Kadia', role: 'warga' });
      fetchUsers();
    } catch (error) {
      console.error('Error adding user:', error);
      alert('Failed to add user');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/users/${selectedUser.id}`, formData);
      setIsEditModalOpen(false);
      fetchUsers();
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Failed to update user');
    }
  };

  const handleDeleteSubmit = async () => {
    try {
      await api.delete(`/admin/users/${selectedUser.id}`);
      setIsDeleteModalOpen(false);
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user');
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.village && u.village.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <AdminLayout activePage="users">
      <main className="p-8 md:p-12 lg:p-16 xl:px-24 w-full max-w-7xl mx-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
            <h1 className="text-[24px] font-bold text-slate-900 tracking-tight mb-2">Resident Directory</h1>
            <p className="text-[13px] text-slate-500 font-medium">Manage all EcoKadia participants, their points, and account status.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">search</span>
              <input 
                type="text" 
                placeholder="Search residents..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-[13px] font-medium shadow-sm focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all w-64"
              />
            </div>
            <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-[13px] font-bold shadow-sm flex items-center gap-2 hover:bg-slate-50">
              <span className="material-symbols-outlined text-[18px]">filter_list</span>
              Filter
            </button>
            <button onClick={() => setIsAddModalOpen(true)} className="px-5 py-2.5 bg-[#064E3B] text-white rounded-xl text-[13px] font-bold shadow-md shadow-[#064E3B]/20 hover:bg-emerald-800 transition-colors active:scale-95 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">person_add</span>
              Tambah Pengguna
            </button>
          </div>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Total Residents</p>
              <h3 className="text-[28px] font-black text-slate-900">{users.length.toLocaleString()}</h3>
            </div>
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center">
              <span className="material-symbols-outlined">group</span>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Active Today</p>
              <h3 className="text-[28px] font-black text-slate-900">{(Math.floor(users.length * 0.4)).toLocaleString()}</h3>
            </div>
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
              <span className="material-symbols-outlined">trending_up</span>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Pending Rewards</p>
              <h3 className="text-[28px] font-black text-slate-900">12</h3>
            </div>
            <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center">
              <span className="material-symbols-outlined">stars</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[24px] shadow-sm border border-slate-200/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/80 border-b border-slate-200/80">
                <tr>
                  <th className="px-6 py-4 font-bold text-slate-500 text-[12px] uppercase tracking-wider">Pengguna</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-[12px] uppercase tracking-wider text-center">ID / Email</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-[12px] uppercase tracking-wider text-center">Desa / Kelurahan</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-[11px] uppercase tracking-wider text-center">Total Points</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-[11px] uppercase tracking-wider text-center">Account Status</th>
                  <th className="px-6 py-4 font-bold text-slate-500 text-[11px] uppercase tracking-wider text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan="6" className="p-10 text-center text-slate-400">
                      <div className="animate-spin inline-block rounded-full h-6 w-6 border-t-2 border-b-2 border-slate-400 mb-2"></div>
                      <p className="text-[13px] font-medium">Loading residents...</p>
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-16 text-center text-slate-400">
                      <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                        <span className="material-symbols-outlined text-slate-400 text-[24px]">group_off</span>
                      </div>
                      <p className="text-[14px] font-bold text-slate-600 mb-1">No residents found</p>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u, idx) => (
                    <motion.tr 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2, delay: idx * 0.03 }}
                      key={u.id} 
                      className="bg-white hover:bg-slate-50/50 transition-colors duration-200 group"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <img 
                            src={u.avatarUrl || u.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.name}&backgroundColor=f8fafc`} 
                            alt={u.name} 
                            className="w-10 h-10 rounded-full object-cover border border-slate-200/60"
                          />
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 text-[14px] leading-tight">{u.name}</span>
                            <span className="text-[12px] text-slate-500 font-medium mt-0.5">{u.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-[12px] font-medium text-slate-500 font-mono bg-slate-100 px-2 py-1 rounded">
                          EC-{u.id.substring(0, 4).toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13px] text-slate-600 font-medium text-center">
                        {u.village || 'Kadia'}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-bold text-[#064E3B] text-[14px]">{(u.totalPoints || 0).toLocaleString()} <span className="text-[11px] text-slate-400 font-medium">pts</span></span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
                          Active
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => { setSelectedUser(u); setFormData({ name: u.name, email: u.email, village: u.village || 'Kadia' }); setIsEditModalOpen(true); }} className="text-slate-400 hover:text-slate-900 transition-colors duration-200 p-1.5 hover:bg-slate-100 rounded-lg">
                            <span className="material-symbols-outlined text-[18px]">edit</span>
                          </button>
                          <button onClick={() => { setSelectedUser(u); setIsDeleteModalOpen(true); }} className="text-slate-400 hover:text-red-600 transition-colors duration-200 p-1.5 hover:bg-red-50 rounded-lg">
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
            
            <div className="border-t border-slate-200/80 px-6 py-4 flex items-center justify-between">
              <span className="text-[12px] font-medium text-slate-500">
                Showing {filteredUsers.length} of {users.length} residents
              </span>
              <div className="flex items-center gap-1">
                <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50"><span className="material-symbols-outlined text-[16px]">chevron_left</span></button>
                <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#064E3B] text-white font-bold text-[13px]">1</button>
                <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 font-bold text-[13px] hover:bg-slate-50">2</button>
                <span className="text-slate-400 mx-1">...</span>
                <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50"><span className="material-symbols-outlined text-[16px]">chevron_right</span></button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Add Resident Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-[32px] shadow-2xl w-full max-w-md p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-[20px] font-black text-slate-900">Tambah Pengguna Baru</h2>
                <button onClick={() => setIsAddModalOpen(false)} className="w-8 h-8 flex items-center justify-center bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"><span className="material-symbols-outlined text-[18px]">close</span></button>
              </div>
              <form onSubmit={handleAddSubmit} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-2">Nama Lengkap</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 border border-slate-200 rounded-xl text-[14px] focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all bg-slate-50 focus:bg-white" />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-2">Email</label>
                  <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 border border-slate-200 rounded-xl text-[14px] focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all bg-slate-50 focus:bg-white" />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-2">Password</label>
                  <input required type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full px-4 py-3 border border-slate-200 rounded-xl text-[14px] focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all bg-slate-50 focus:bg-white" />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-2">Desa / Kelurahan</label>
                  <input required type="text" value={formData.village} onChange={e => setFormData({...formData, village: e.target.value})} className="w-full px-4 py-3 border border-slate-200 rounded-xl text-[14px] focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all bg-slate-50 focus:bg-white" />
                </div>
                <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-slate-100">
                  <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-6 py-2.5 text-[14px] font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">Batal</button>
                  <button type="submit" className="px-6 py-2.5 bg-[#064E3B] text-white rounded-xl text-[14px] font-bold shadow-md shadow-[#064E3B]/20 hover:bg-emerald-800 transition-colors">Simpan</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Edit Resident Modal */}
        {isEditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-[32px] shadow-2xl w-full max-w-md p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-[20px] font-black text-slate-900">Edit Pengguna</h2>
                <button onClick={() => setIsEditModalOpen(false)} className="w-8 h-8 flex items-center justify-center bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"><span className="material-symbols-outlined text-[18px]">close</span></button>
              </div>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-2">Nama Lengkap</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 border border-slate-200 rounded-xl text-[14px] focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all bg-slate-50 focus:bg-white" />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-2">Email</label>
                  <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 border border-slate-200 rounded-xl text-[14px] focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all bg-slate-50 focus:bg-white" />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-2">Desa / Kelurahan</label>
                  <input required type="text" value={formData.village} onChange={e => setFormData({...formData, village: e.target.value})} className="w-full px-4 py-3 border border-slate-200 rounded-xl text-[14px] focus:outline-none focus:border-[#064E3B] focus:ring-1 focus:ring-[#064E3B] transition-all bg-slate-50 focus:bg-white" />
                </div>
                <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-slate-100">
                  <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-6 py-2.5 text-[14px] font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">Batal</button>
                  <button type="submit" className="px-6 py-2.5 bg-[#064E3B] text-white rounded-xl text-[14px] font-bold shadow-md shadow-[#064E3B]/20 hover:bg-emerald-800 transition-colors">Simpan Perubahan</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {isDeleteModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-[32px] shadow-2xl w-full max-w-sm p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-6">
                <span className="material-symbols-outlined text-[40px]">warning</span>
              </div>
              <h2 className="text-[20px] font-black text-slate-900 mb-2">Hapus Pengguna?</h2>
              <p className="text-[14px] text-slate-500 mb-8">Anda yakin ingin menghapus <strong>{selectedUser?.name}</strong>? Tindakan ini tidak dapat dibatalkan.</p>
              <div className="flex justify-center gap-4">
                <button onClick={() => setIsDeleteModalOpen(false)} className="px-6 py-3 text-[14px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex-1">Batal</button>
                <button onClick={handleDeleteSubmit} className="px-6 py-3 bg-red-600 text-white rounded-xl text-[14px] font-bold shadow-md shadow-red-600/20 hover:bg-red-700 transition-colors flex-1">Hapus</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default AdminUsers;
