import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import api from '../../lib/api';

const AdminArticles = () => {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentArticle, setCurrentArticle] = useState(null);
  const [formData, setFormData] = useState({ title: '', content: '', tag: 'Beginner Guide', imageUrl: '', readTime: '', isFeatured: false });

  const fetchArticles = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/articles?page=1&limit=50'); // get all for admin
      setArticles(res.data.articles || []);
    } catch (err) {
      console.error("Failed to fetch articles:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (currentArticle) {
        await api.put(`/articles/${currentArticle.id}`, formData);
        alert('Artikel berhasil diperbarui!');
      } else {
        await api.post('/articles', formData);
        alert('Artikel berhasil ditambahkan!');
      }
      setIsModalOpen(false);
      fetchArticles();
    } catch (err) {
      alert('Gagal menyimpan artikel: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus artikel ini?')) return;
    try {
      await api.delete(`/articles/${id}`);
      fetchArticles();
    } catch (err) {
      alert('Gagal menghapus: ' + (err.response?.data?.error || err.message));
    }
  };

  const openModal = (article = null) => {
    setCurrentArticle(article);
    if (article) {
      setFormData({ 
        title: article.title, 
        content: article.content, 
        tag: article.tag, 
        imageUrl: article.imageUrl || '', 
        readTime: article.readTime || '', 
        isFeatured: article.isFeatured || false 
      });
    } else {
      setFormData({ title: '', content: '', tag: 'Beginner Guide', imageUrl: '', readTime: '', isFeatured: false });
    }
    setIsModalOpen(true);
  };

  return (
    <AdminLayout activePage="articles">
      <main className="p-8 md:p-12 lg:p-16 xl:px-24 w-full max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-on-surface">Kelola Artikel Edukasi</h2>
          <p className="text-on-surface-variant">Manajemen konten bacaan dan panduan daur ulang.</p>
        </div>
        <button onClick={() => openModal()} className="bg-primary hover:bg-[#004d22] text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-md">
          <span className="material-symbols-outlined">add</span>
          Tambah Artikel
        </button>
      </div>

        <div className="bg-white rounded-[24px] shadow-sm border border-outline-variant/30 overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-on-surface-variant"><span className="material-symbols-outlined animate-spin text-4xl">autorenew</span></div>
        ) : articles.length === 0 ? (
          <div className="p-12 text-center text-on-surface-variant">Belum ada artikel.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-lowest border-b border-outline-variant/30 text-on-surface-variant font-medium">
                <tr>
                  <th className="p-4">Judul</th>
                  <th className="p-4">Kategori/Tag</th>
                  <th className="p-4">Unggulan</th>
                  <th className="p-4">Tgl Dibuat</th>
                  <th className="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {articles.map(article => (
                  <tr key={article.id} className="hover:bg-surface/50">
                    <td className="p-4 font-bold text-on-surface">
                      <div className="flex items-center gap-3">
                        {article.imageUrl && <img src={article.imageUrl} alt="" className="w-10 h-10 object-cover rounded-md" />}
                        {article.title}
                      </div>
                    </td>
                    <td className="p-4"><span className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-bold">{article.tag}</span></td>
                    <td className="p-4">
                      {article.isFeatured ? (
                        <span className="material-symbols-outlined text-orange-500">star</span>
                      ) : (
                        <span className="material-symbols-outlined text-outline-variant">star_border</span>
                      )}
                    </td>
                    <td className="p-4">{new Date(article.publishedAt || article.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 text-right">
                      <button onClick={() => openModal(article)} className="text-secondary hover:text-secondary-container p-2 rounded-full hover:bg-surface-variant transition-colors"><span className="material-symbols-outlined">edit</span></button>
                      <button onClick={() => handleDelete(article.id)} className="text-error hover:text-error p-2 rounded-full hover:bg-error-container transition-colors"><span className="material-symbols-outlined">delete</span></button>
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
          <div className="bg-white rounded-[32px] shadow-2xl p-6 md:p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-[20px] font-black text-slate-900 mb-6">{currentArticle ? 'Edit Artikel' : 'Tambah Artikel'}</h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-bold mb-1">Judul Artikel</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full border-2 border-outline-variant/30 rounded-xl px-4 py-2" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">URL Gambar</label>
                <input type="text" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className="w-full border-2 border-outline-variant/30 rounded-xl px-4 py-2" placeholder="https://..." />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold mb-1">Tag/Kategori</label>
                  <select value={formData.tag} onChange={e => setFormData({...formData, tag: e.target.value})} className="w-full border-2 border-outline-variant/30 rounded-xl px-4 py-2">
                    <option value="Beginner Guide">Beginner Guide</option>
                    <option value="Sustainability Tips">Sustainability Tips</option>
                    <option value="Local News">Local News</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold mb-1">Waktu Baca (Menit)</label>
                  <input type="number" value={formData.readTime} onChange={e => setFormData({...formData, readTime: e.target.value})} className="w-full border-2 border-outline-variant/30 rounded-xl px-4 py-2" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">Konten Markdown/Text</label>
                <textarea required rows="8" value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} className="w-full border-2 border-outline-variant/30 rounded-xl px-4 py-2"></textarea>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <input type="checkbox" id="featured" checked={formData.isFeatured} onChange={e => setFormData({...formData, isFeatured: e.target.checked})} className="w-5 h-5 rounded" />
                <label htmlFor="featured" className="font-bold">Jadikan Artikel Unggulan (Hero)</label>
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 rounded-xl font-bold text-on-surface-variant hover:bg-surface-variant transition-colors">Batal</button>
                <button type="submit" className="px-6 py-2.5 rounded-xl font-bold bg-primary text-white hover:bg-[#004d22] transition-colors shadow-md">Simpan Artikel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminArticles;
