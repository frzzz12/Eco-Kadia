import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import api from '../../lib/api';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [formData, setFormData] = useState({ slug: '', name: '', description: '', icon: '', pointsPerKg: 0 });

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/categories');
      setCategories(res.data || []);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentCategory) {
        await api.put(`/categories/${currentCategory.id}`, formData);
        alert('Kategori berhasil diperbarui!');
      } else {
        await api.post('/categories', formData);
        alert('Kategori berhasil ditambahkan!');
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (err) {
      alert('Gagal menyimpan kategori: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus kategori ini? Pastikan tidak ada data sampah yang masih menggunakan kategori ini.')) return;
    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch (err) {
      alert('Gagal menghapus: ' + (err.response?.data?.error || err.message));
    }
  };

  const openModal = (category = null) => {
    setCurrentCategory(category);
    if (category) {
      setFormData({ 
        slug: category.slug, 
        name: category.name, 
        description: category.description || '', 
        icon: category.icon || '', 
        pointsPerKg: category.pointsPerKg || 0 
      });
    } else {
      setFormData({ slug: '', name: '', description: '', icon: '', pointsPerKg: 0 });
    }
    setIsModalOpen(true);
  };

  return (
    <AdminLayout activePage="categories">
      <main className="p-8 md:p-12 lg:p-16 xl:px-24 w-full max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-on-surface">Kelola Kategori Sampah</h2>
          <p className="text-on-surface-variant">Manajemen jenis sampah, ikon, dan nilai poin per Kg.</p>
        </div>
        <button onClick={() => openModal()} className="bg-primary hover:bg-[#004d22] text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-md">
          <span className="material-symbols-outlined">add</span>
          Tambah Kategori
        </button>
      </div>

        <div className="bg-white rounded-[24px] shadow-sm border border-outline-variant/30 overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-on-surface-variant"><span className="material-symbols-outlined animate-spin text-4xl">autorenew</span></div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center text-on-surface-variant">Belum ada kategori.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-lowest border-b border-outline-variant/30 text-on-surface-variant font-medium">
                <tr>
                  <th className="p-4 w-16">Ikon</th>
                  <th className="p-4">Nama (Slug)</th>
                  <th className="p-4">Deskripsi</th>
                  <th className="p-4">Poin / Kg</th>
                  <th className="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {categories.map(category => (
                  <tr key={category.id} className="hover:bg-surface/50">
                    <td className="p-4 text-center">
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                        <span className="material-symbols-outlined icon-fill">{category.icon || 'category'}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-on-surface">{category.name}</div>
                      <div className="text-xs text-on-surface-variant">slug: {category.slug}</div>
                    </td>
                    <td className="p-4 text-sm max-w-xs truncate">{category.description || '-'}</td>
                    <td className="p-4">
                      <span className="bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full font-bold text-sm">
                        {category.pointsPerKg} pts
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button onClick={() => openModal(category)} className="text-secondary hover:text-secondary-container p-2 rounded-full hover:bg-surface-variant transition-colors"><span className="material-symbols-outlined">edit</span></button>
                      <button onClick={() => handleDelete(category.id)} className="text-error hover:text-error p-2 rounded-full hover:bg-error-container transition-colors"><span className="material-symbols-outlined">delete</span></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        </div>
      </main>

      {/* Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[32px] shadow-2xl p-6 md:p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-[20px] font-black text-slate-900 mb-6">{currentCategory ? 'Edit Kategori' : 'Tambah Kategori'}</h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold mb-1">Nama Kategori</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border-2 border-outline-variant/30 rounded-xl px-4 py-2" />
                </div>
                <div className="w-1/3">
                  <label className="block text-sm font-bold mb-1">Slug (Unik)</label>
                  <input required type="text" value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} className="w-full border-2 border-outline-variant/30 rounded-xl px-4 py-2 bg-surface-variant/30" placeholder="e.g. organik" />
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold mb-1">Poin per Kg</label>
                  <input required type="number" min="0" value={formData.pointsPerKg} onChange={e => setFormData({...formData, pointsPerKg: e.target.value})} className="w-full border-2 border-outline-variant/30 rounded-xl px-4 py-2" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold mb-1">Ikon (Material Symbol)</label>
                  <input type="text" value={formData.icon} onChange={e => setFormData({...formData, icon: e.target.value})} className="w-full border-2 border-outline-variant/30 rounded-xl px-4 py-2" placeholder="e.g. recycling" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Deskripsi Singkat</label>
                <textarea rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border-2 border-outline-variant/30 rounded-xl px-4 py-2"></textarea>
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 rounded-xl font-bold text-on-surface-variant hover:bg-surface-variant transition-colors">Batal</button>
                <button type="submit" className="px-6 py-2.5 rounded-xl font-bold bg-primary text-white hover:bg-[#004d22] transition-colors shadow-md">Simpan Kategori</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminCategories;
