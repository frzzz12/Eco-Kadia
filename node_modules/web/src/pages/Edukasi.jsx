import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';
import api from '../lib/api';

const CATEGORIES = ["Semua", "Beginner Guide", "Sustainability Tips", "Local News", "Artikel Unggulan"];

const Edukasi = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [articles, setArticles] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchArticles = async (pageNum = 1, append = false) => {
    setIsLoading(true);
    try {
      const [articlesRes, featuredRes] = await Promise.all([
        api.get(`/articles?page=${pageNum}&limit=6`),
        pageNum === 1 ? api.get('/articles/featured').catch(() => ({ data: null })) : Promise.resolve({ data: featured })
      ]);
      
      if (append) {
        setArticles(prev => [...prev, ...articlesRes.data.articles]);
      } else {
        setArticles(articlesRes.data.articles);
      }
      setHasMore(articlesRes.data.hasMore);

      if (pageNum === 1 && featuredRes.data && !featuredRes.data.error) {
        setFeatured(featuredRes.data);
      }
    } catch (err) {
      console.error("Error fetching articles:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles(1, false);
  }, []);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchArticles(nextPage, true);
  };

  const filteredArticles = articles.filter(
    article => activeCategory === "Semua" || article.tag === activeCategory
  );

  return (
    <DashboardLayout activePage="edukasi">
      <main className="flex-1 px-4 md:px-8 lg:px-12 py-24 md:py-28 pb-32 md:pb-16 w-full max-w-[1400px] mx-auto flex flex-col gap-8">
        
        {/* Search Bar */}
        <div className="relative group w-full mb-2">
          <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors text-[22px] pointer-events-none">search</span>
          <input 
            className="w-full bg-white border-2 border-outline-variant/40 hover:border-primary/50 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-on-surface rounded-full py-4 pl-14 pr-6 text-[16px] font-bold transition-all shadow-[0_8px_30px_rgba(0,0,0,0.06)] placeholder:text-on-surface-variant/60" 
            placeholder="Cari artikel edukasi..." 
            type="text"
          />
        </div>

        {/* Hero Section: Featured Article */}
        {featured && (
          <motion.div 
            onClick={() => navigate(`/edukasi/${featured.id}`)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative w-full h-[400px] md:h-[480px] lg:h-[540px] rounded-[2rem] overflow-hidden group cursor-pointer shadow-[0_20px_40px_rgba(0,0,0,0.08)]"
          >
            <div className="absolute inset-0 bg-surface-variant">
              {featured.imageUrl ? (
                 <img src={featured.imageUrl} alt={featured.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
              ) : (
                 <div className="w-full h-full flex items-center justify-center bg-primary/20"><span className="material-symbols-outlined text-6xl text-primary">image</span></div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
            </div>
            
            <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 lg:p-16 flex flex-col justify-end">
              <div className="flex items-center gap-3 mb-4">
                <span className="bg-primary/90 backdrop-blur-md text-on-primary font-bold px-4 py-1.5 rounded-full text-[13px] tracking-wide uppercase shadow-sm">
                  {featured.tag}
                </span>
                <span className="text-white/80 text-[14px] font-medium flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">schedule</span>
                  {featured.readTime} min baca
                </span>
              </div>
              
              <h1 className="text-[32px] md:text-[42px] lg:text-[52px] font-black text-white leading-[1.1] mb-4 md:mb-6 max-w-4xl tracking-tight group-hover:text-primary-container transition-colors">
                {featured.title}
              </h1>
              
              <p className="text-white/80 text-[16px] md:text-[18px] font-medium max-w-2xl leading-relaxed mb-8 line-clamp-2 md:line-clamp-none">
                {featured.content}
              </p>
              
              <button className="self-start bg-white text-primary font-bold px-6 py-3 rounded-xl hover:bg-primary-container hover:text-on-primary-container transition-colors flex items-center gap-2 group/btn">
                Baca Selengkapnya
                <span className="material-symbols-outlined group-hover/btn:translate-x-1 transition-transform">arrow_forward</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* Category Filters */}
        <section className="flex overflow-x-auto pb-4 -mx-4 px-4 md:mx-0 md:px-0 gap-3 hide-scrollbar" style={{ scrollbarWidth: 'none' }}>
          {CATEGORIES.map(category => (
            <button 
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`whitespace-nowrap px-6 py-2.5 rounded-full font-bold text-[14px] transition-all border ${
                activeCategory === category 
                  ? 'bg-primary text-white border-primary shadow-md' 
                  : 'bg-surface text-on-surface-variant hover:bg-surface-variant/50 border-outline-variant/40'
              }`}
            >
              {category}
            </button>
          ))}
        </section>

        {/* Article Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          <AnimatePresence mode="popLayout">
            {filteredArticles.map((article) => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                key={article.id}
                onClick={() => navigate(`/edukasi/${article.id}`)}
                className="bg-white rounded-[2rem] overflow-hidden border border-outline-variant/30 hover:shadow-[0_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-2 transition-all duration-500 group flex flex-col cursor-pointer"
              >
                <div className="relative h-56 w-full overflow-hidden bg-surface-variant">
                  {article.imageUrl ? (
                    <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-primary/10"><span className="material-symbols-outlined text-4xl text-primary/50">image</span></div>
                  )}
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-lg font-label-sm font-black flex items-center gap-1.5 shadow-sm text-primary">
                    {article.tag}
                  </div>
                </div>
                
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-4 text-on-surface-variant/70 text-[13px] font-medium mb-3">
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">calendar_today</span>
                      {new Date(article.publishedAt || article.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">schedule</span>
                      {article.readTime} min baca
                    </span>
                  </div>
                  
                  <h3 className="font-headline-sm text-[20px] text-on-surface font-black mb-3 leading-snug group-hover:text-primary transition-colors">{article.title}</h3>
                  <p className="font-body-md text-on-surface-variant leading-relaxed line-clamp-3 mb-6 flex-1">{article.content}</p>
                  
                  <div className="mt-auto pt-4 border-t border-outline-variant/20 flex items-center justify-between text-primary font-bold">
                    <span className="text-[15px]">Baca Artikel</span>
                    <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </section>

        {/* Load More Button */}
        {hasMore && (
          <div className="flex justify-center mt-4 mb-8">
            <button 
              onClick={handleLoadMore}
              disabled={isLoading}
              className="bg-white text-primary border-2 border-primary/20 px-8 py-3.5 rounded-2xl text-[15px] font-black hover:bg-primary hover:border-primary hover:text-white hover:shadow-lg active:scale-95 transition-all flex items-center gap-2 group disabled:opacity-50"
            >
              <span className={`material-symbols-outlined ${isLoading ? 'animate-spin' : 'group-hover:-rotate-180 transition-transform duration-500'}`}>refresh</span> 
              {isLoading ? 'Memuat...' : 'Muat Lebih Banyak'}
            </button>
          </div>
        )}

      </main>
    </DashboardLayout>
  );
};

export default Edukasi;

