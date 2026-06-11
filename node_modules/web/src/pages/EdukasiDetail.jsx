import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import api from '../lib/api';

const EdukasiDetail = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const res = await api.get(`/articles/${id}`);
        setArticle(res.data);
      } catch (err) {
        console.error("Failed to load article:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchArticle();
  }, [id]);

  if (isLoading) {
    return (
      <DashboardLayout activePage="edukasi">
        <main className="flex-1 flex items-center justify-center h-screen">
          <span className="material-symbols-outlined animate-spin text-5xl text-primary">progress_activity</span>
        </main>
      </DashboardLayout>
    );
  }

  if (!article) {
    return (
      <DashboardLayout activePage="edukasi">
        <main className="flex-1 flex flex-col items-center justify-center h-screen gap-4">
          <span className="material-symbols-outlined text-6xl text-error">error</span>
          <h2 className="text-2xl font-bold">Artikel tidak ditemukan</h2>
          <Link to="/edukasi" className="text-primary hover:underline">Kembali ke Edukasi</Link>
        </main>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activePage="edukasi">
      <main className="flex-1 px-4 md:px-8 lg:px-12 py-24 md:py-28 pb-32 md:pb-16 w-full max-w-4xl mx-auto">
        <Link to="/edukasi" className="inline-flex items-center gap-2 text-primary font-bold hover:bg-primary/10 px-4 py-2 rounded-xl mb-6 transition-colors">
          <span className="material-symbols-outlined">arrow_back</span>
          Kembali
        </Link>
        
        <motion.article 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-outline-variant/30"
        >
          <div className="w-full h-[300px] md:h-[400px] relative bg-surface-variant">
            {article.imageUrl ? (
              <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="material-symbols-outlined text-6xl text-on-surface-variant/30">image</span>
              </div>
            )}
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl font-bold text-primary shadow-sm">
              {article.tag}
            </div>
          </div>
          
          <div className="p-8 md:p-12">
            <div className="flex items-center gap-6 text-on-surface-variant text-sm font-medium mb-6">
              <span className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">calendar_today</span>
                {new Date(article.publishedAt || article.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
              <span className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">schedule</span>
                {article.readTime} min baca
              </span>
            </div>
            
            <h1 className="text-3xl md:text-4xl font-black text-on-surface mb-8 leading-tight">
              {article.title}
            </h1>
            
            <div className="prose prose-lg max-w-none text-on-surface-variant prose-headings:text-on-surface prose-a:text-primary">
              {article.content.split('\n').map((paragraph, idx) => (
                <p key={idx} className="mb-4 leading-relaxed">{paragraph}</p>
              ))}
            </div>
          </div>
        </motion.article>
      </main>
    </DashboardLayout>
  );
};

export default EdukasiDetail;
