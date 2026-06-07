import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../components/DashboardLayout';

const CATEGORIES = [
  'Semua Topik', 'Tips & Trik', 'Tanya Jawab', 'Event Komunitas', 'Daur Ulang Kreatif'
];

const TRENDING_TOPICS = [
  { id: 1, title: 'Kerja Bakti Masal Area Pasar Kadia Akhir Pekan Ini', replies: 120 },
  { id: 2, title: 'Penukaran Poin Reward dengan Bibit Tanaman Buah', replies: 85 },
  { id: 3, title: 'Lokasi Bank Sampah Terdekat yang Menerima Baterai Bekas?', replies: 54 },
];

const INITIAL_POSTS = [
  {
    id: 1,
    author: 'Admin Kadia',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAV26vaEDtkinW9dMq3_HzLVRovNqdzenyhDcuN9iXzgQh5bz4p62jGNlJg7M2NG0it4W5ZvaU_pcoZSU0qRKPW4njVxoOamJkztFu1XQzzC2hW7tQvoeffPY5T3tf6emLW_T8EzFfx2cXtdx6uxcCmVbD_oo0_31K1mNowZs0EsIJxbj0lPuKtsmaRcKT3PkX0iAJSMYtL6yRgaygzZqEYjU1lnqtBk645d-HudJ7_YBQrgZpfu-7F3pWItekuFvZ4XePMgPHW6N4',
    verified: true,
    time: '2 jam yang lalu',
    tag: 'Pengumuman',
    isPinned: true,
    title: 'Jadwal Pengambilan Sampah Organik Khusus RT 01-05 (Minggu Ini)',
    content: 'Halo warga Kadia! Mengingatkan kembali untuk jadwal pengambilan sampah organik minggu ini akan ada penyesuaian jam karena perbaikan jalan utama. Mohon siapkan tempat sampah di depan rumah sebelum jam 06:00 pagi. Terima kasih atas kerjasamanya untuk lingkungan yang lebih bersih!',
    likes: 42,
    isLiked: false,
    showComments: false,
    comments: [
      { id: 101, author: 'Budi Santoso', text: 'Baik min, terima kasih infonya.', time: '1 jam yang lalu' }
    ]
  },
  {
    id: 2,
    author: 'Budi Santoso',
    avatar: 'B', // Using initial
    verified: false,
    time: '5 jam yang lalu',
    tag: 'Tips & Trik',
    isPinned: false,
    title: 'Cara Mengolah Minyak Jelantah Menjadi Sabun Cuci',
    content: 'Saya baru saja mencoba tutorial dari EcoKadia untuk mengubah sisa minyak jelantah menjadi sabun cuci batangan. Ternyata prosesnya cukup mudah kalau kita takar soda apinya dengan pas. Ada yang sudah pernah coba? Saya mau tanya soal pewangi yang cocok untuk menghilangkan bau minyaknya.',
    likes: 28,
    isLiked: false,
    showComments: false,
    comments: [
      { id: 201, author: 'Siti Aminah', text: 'Wah hebat pak Budi! Biasanya saya pakai ekstrak jeruk nipis atau sereh buat pewanginya.', time: '4 jam yang lalu' },
      { id: 202, author: 'Rina Marlina', text: 'Minta resep takaran soda apinya dong pak?', time: '3 jam yang lalu' }
    ]
  },
  {
    id: 3,
    author: 'Siti Aminah',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBRzPpSs0VqJp-_t_Ct9siidP5pWz82NTJ9JY5pvSnDhcZXZOEKNvHgiv9UJY-zACZ1VeyT7_IHyg0MUgc2BP4TmdDo98IZb8xuwO0A81ZZnACCXnIh-_IrpnLNHM_f9qH4U-jqdW66kaemMYE3BB5W4F5diQTxTtce9ZIta407CXSzIFhyWvSyHdsEFLhQdxIsJmaX3C9N-4i9aTWnCpxu-8UZ56AAtdOaL6C-_v8mmmvnRCBQt3Rt8-lqm0p-_Oc3FCnFmMGia3Q',
    verified: false,
    time: 'Kemarin',
    tag: 'Tanya Jawab',
    isPinned: false,
    title: 'Apakah kardus pizza berlumur minyak bisa didaur ulang?',
    content: 'Seringkali setelah pesan makanan, kardusnya kotor kena minyak. Apakah bagian yang kotor itu harus digunting dulu sebelum disetor ke Bank Sampah, atau ditolak sama sekali ya? Mohon pencerahannya bapak/ibu sekalian.',
    likes: 12,
    isLiked: false,
    showComments: false,
    comments: []
  }
];

const Forum = () => {
  const [activeCategory, setActiveCategory] = useState('Semua Topik');
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [newCommentText, setNewCommentText] = useState('');
  const [activeCommentPostId, setActiveCommentPostId] = useState(null);
  
  // New Discussion State
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostCategory, setNewPostCategory] = useState('');
  const [newPostContent, setNewPostContent] = useState('');

  const filteredPosts = posts.filter(post => {
    if (activeCategory === 'Semua Topik') return true;
    return post.tag === activeCategory || (activeCategory === 'Pengumuman' && post.isPinned);
  });

  const handleLike = (postId) => {
    setPosts(prevPosts => prevPosts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          isLiked: !post.isLiked,
          likes: post.isLiked ? post.likes - 1 : post.likes + 1
        };
      }
      return post;
    }));
  };

  const toggleComments = (postId) => {
    setPosts(prevPosts => prevPosts.map(post => {
      if (post.id === postId) {
        // Track which input is active for typing
        if (!post.showComments) setActiveCommentPostId(postId);
        return { ...post, showComments: !post.showComments };
      }
      return post;
    }));
  };

  const handleAddComment = (e, postId) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    setPosts(prevPosts => prevPosts.map(post => {
      if (post.id === postId) {
        const newComment = {
          id: Date.now(),
          author: 'Anda (User)',
          text: newCommentText,
          time: 'Baru saja'
        };
        return { ...post, comments: [...post.comments, newComment] };
      }
      return post;
    }));
    
    setNewCommentText('');
  };

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim() || !newPostCategory) return;
    
    const newPost = {
      id: Date.now(),
      author: 'Anda (User)',
      avatar: 'U', // Initial
      verified: false,
      time: 'Baru saja',
      tag: newPostCategory,
      isPinned: false,
      title: newPostTitle,
      content: newPostContent,
      likes: 0,
      isLiked: false,
      showComments: false,
      comments: []
    };
    
    setPosts([newPost, ...posts]);
    setIsComposeOpen(false);
    setNewPostTitle('');
    setNewPostCategory('');
    setNewPostContent('');
  };

  return (
    <DashboardLayout activePage="forum">
      <main className="flex-1 px-4 md:px-8 lg:px-12 py-28 md:py-32 pb-24 md:pb-16 w-full max-w-[1400px] mx-auto">
        
        {/* Premium Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[2.5rem] p-8 md:p-12 mb-10 shadow-[0_20px_40px_rgb(0,0,0,0.15)] relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-8 group"
        >
          {/* Stunning Nature Background Image */}
          <img 
            src="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2000&auto=format&fit=crop" 
            alt="Nature Background" 
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-[5s] ease-out z-0"
          />
          {/* Cinematic Glassmorphism Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#003816]/95 via-[#003816]/80 to-primary/40 backdrop-blur-[4px] z-0"></div>
          
          <div className="relative z-10">
            <h1 className="text-[40px] md:text-[56px] font-display-lg font-black text-white mb-4 leading-tight tracking-tight drop-shadow-lg">
              Forum <span className="bg-gradient-to-r from-primary-fixed to-primary-fixed-dim bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(127,252,151,0.3)]">Diskusi</span>
            </h1>
            <p className="text-[18px] md:text-[20px] font-body-lg text-white/80 max-w-2xl font-medium leading-relaxed">
              Berbagi ide, melempar pertanyaan, dan berdiskusi hangat seputar lingkungan bersama komunitas warga Kadia.
            </p>
          </div>
          
          <div className="relative z-10 shrink-0">
            <button 
              onClick={() => setIsComposeOpen(true)}
              className="bg-white text-primary font-black text-[16px] px-8 py-4 rounded-xl hover:bg-primary-fixed hover:text-on-primary-fixed active:scale-95 transition-all shadow-[0_10px_30px_rgb(0,0,0,0.3)] hover:shadow-[0_15px_40px_rgb(127,252,151,0.4)] flex items-center justify-center gap-3 w-full md:w-auto group"
            >
              <span className="material-symbols-outlined text-[24px] group-hover:-rotate-12 transition-transform duration-300">edit_square</span>
              Buat Diskusi Baru
            </button>
          </div>
        </motion.div>

        {/* Dynamic Category Filters */}
        <section className="mb-10">
          <div className="flex items-center gap-3 overflow-x-auto pb-4 px-2" style={{ scrollbarWidth: 'none' }}>
            {CATEGORIES.map((cat, index) => (
              <motion.button 
                key={cat}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap px-8 py-3.5 rounded-full font-label-md text-[15px] font-bold transition-all duration-300 active:scale-95 ${
                  activeCategory === cat 
                    ? 'bg-primary text-on-primary shadow-[0_8px_20px_rgb(0,107,44,0.25)] transform -translate-y-1' 
                    : 'bg-white border border-outline-variant/30 text-on-surface-variant hover:bg-surface-container-low hover:border-primary/30 hover:text-primary shadow-sm'
                }`}
              >
                {cat}
              </motion.button>
            ))}
          </div>
        </section>

        {/* Main Forum Grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Feed Column (Left Side) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <AnimatePresence mode="popLayout">
              {filteredPosts.map((post) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -20 }}
                  key={post.id}
                  className={`${post.isPinned ? 'bg-gradient-to-br from-secondary-container/20 to-white' : 'bg-white'} rounded-[2rem] shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-outline-variant/20 hover:border-primary/30 group hover:shadow-[0_15px_40px_rgb(0,0,0,0.08)] transition-all duration-300 relative overflow-hidden`}
                >
                  {/* Pin Ribbon */}
                  {post.isPinned && (
                    <div className="absolute top-0 right-0 bg-secondary text-on-secondary px-6 py-2 rounded-bl-2xl font-bold text-[13px] flex items-center gap-2 shadow-md">
                      <span className="material-symbols-outlined text-[16px]">push_pin</span>
                      Pengumuman
                    </div>
                  )}

                  <div className="p-6 md:p-8">
                    <div className="flex items-start gap-4 md:gap-6">
                      <div className="relative shrink-0">
                        {post.avatar.length > 1 ? (
                          <img src={post.avatar} alt={post.author} className="w-14 h-14 rounded-full object-cover border-4 border-white shadow-sm" />
                        ) : (
                          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-primary-container text-white flex items-center justify-center font-black text-[24px] border-4 border-white shadow-sm">
                            {post.avatar}
                          </div>
                        )}
                        {post.verified && (
                          <div className="absolute -bottom-1 -right-1 bg-primary text-white w-6 h-6 rounded-full flex items-center justify-center border-2 border-white">
                            <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                          <span className="font-bold text-[16px] text-on-surface">{post.author}</span>
                          {!post.isPinned && (
                            <span className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant text-[11px] uppercase font-bold tracking-wider">{post.tag}</span>
                          )}
                          <span className="hidden sm:block text-outline-variant">•</span>
                          <span className="text-[13px] font-medium text-on-surface-variant">{post.time}</span>
                        </div>
                        
                        <h3 className="text-[20px] md:text-[22px] font-black text-on-surface mb-3 leading-snug group-hover:text-primary transition-colors">
                          {post.title}
                        </h3>
                        
                        <p className="text-[16px] text-on-surface-variant mb-6 leading-relaxed">
                          {post.content}
                        </p>
                        
                        <div className="flex items-center gap-2 md:gap-4">
                          <button 
                            onClick={() => handleLike(post.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all font-bold ${
                              post.isLiked 
                                ? 'bg-primary/20 text-primary shadow-sm' 
                                : 'text-on-surface-variant hover:text-primary hover:bg-primary/10'
                            }`}
                          >
                            <motion.span 
                              key={post.isLiked ? 'liked' : 'unliked'}
                              initial={{ scale: 0.8 }}
                              animate={{ scale: 1 }}
                              className="material-symbols-outlined text-[20px]" 
                              style={{ fontVariationSettings: post.isLiked ? "'FILL' 1" : "'FILL' 0" }}
                            >
                              thumb_up
                            </motion.span>
                            {post.likes}
                          </button>
                          
                          <button 
                            onClick={() => toggleComments(post.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all font-bold ${
                              post.showComments
                                ? 'bg-surface-variant/50 text-on-surface'
                                : 'text-on-surface-variant hover:text-primary hover:bg-primary/10'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[20px]">chat_bubble</span>
                            {post.comments.length} Komentar
                          </button>
                          
                          <button className="ml-auto text-on-surface-variant hover:text-primary p-2 rounded-full hover:bg-primary/10 transition-colors">
                            <span className="material-symbols-outlined">share</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Comments Section */}
                  <AnimatePresence>
                    {post.showComments && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-t border-outline-variant/10 bg-surface-container-lowest/50"
                      >
                        <div className="p-6 md:px-8 md:py-6 ml-0 md:ml-16">
                          <div className="flex flex-col gap-4 mb-6">
                            {post.comments.length === 0 ? (
                              <p className="text-center text-on-surface-variant text-[14px] py-2">Belum ada komentar. Jadilah yang pertama!</p>
                            ) : (
                              post.comments.map(comment => (
                                <div key={comment.id} className="bg-white p-4 rounded-2xl shadow-sm border border-outline-variant/10">
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="font-bold text-[14px] text-on-surface">{comment.author}</span>
                                    <span className="text-[12px] text-on-surface-variant">{comment.time}</span>
                                  </div>
                                  <p className="text-[15px] text-on-surface-variant leading-relaxed">{comment.text}</p>
                                </div>
                              ))
                            )}
                          </div>
                          
                          {/* Add Comment Input */}
                          <form onSubmit={(e) => handleAddComment(e, post.id)} className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
                              U
                            </div>
                            <input 
                              type="text" 
                              value={activeCommentPostId === post.id ? newCommentText : ''}
                              onChange={(e) => {
                                setActiveCommentPostId(post.id);
                                setNewCommentText(e.target.value);
                              }}
                              placeholder="Tulis komentar Anda..." 
                              className="flex-1 bg-white border border-outline-variant/30 rounded-full px-5 py-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-[15px]"
                            />
                            <button 
                              type="submit"
                              disabled={activeCommentPostId !== post.id || !newCommentText.trim()}
                              className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                            >
                              <span className="material-symbols-outlined text-[20px]">send</span>
                            </button>
                          </form>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Sticky Sidebar (Right Side) */}
          <div className="lg:col-span-4 sticky top-32">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.05)] border border-outline-variant/20 overflow-hidden"
            >
              <div className="bg-gradient-to-r from-secondary-container to-secondary-fixed p-6 border-b border-outline-variant/10">
                <h3 className="text-[20px] font-black text-on-secondary-container flex items-center gap-3">
                  <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>
                  Topik Hangat
                </h3>
                <p className="text-on-secondary-container/80 text-[14px] mt-1 font-medium">Diskusi paling aktif minggu ini</p>
              </div>
              
              <div className="p-4">
                {TRENDING_TOPICS.map((topic, index) => (
                  <a 
                    key={topic.id} 
                    href="#"
                    className={`block p-4 rounded-xl hover:bg-surface-container transition-all duration-300 group ${index !== TRENDING_TOPICS.length - 1 ? 'border-b border-outline-variant/10' : ''}`}
                  >
                    <div className="flex gap-4 items-start">
                      <div className="font-black text-[24px] text-outline-variant/50 group-hover:text-primary/30 transition-colors">
                        0{index + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-[15px] text-on-surface group-hover:text-primary transition-colors leading-snug line-clamp-2 mb-2">
                          {topic.title}
                        </h4>
                        <div className="flex items-center gap-1.5 text-on-surface-variant/80 text-[13px] font-medium">
                          <span className="material-symbols-outlined text-[16px]">forum</span>
                          {topic.replies} balasan
                        </div>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
              
              <div className="p-4 bg-surface-container-low text-center">
                <button className="text-primary font-bold hover:underline text-[14px]">
                  Lihat Semua Trending
                </button>
              </div>
            </motion.div>
          </div>

        </div>

        {/* Compose Discussion Modal */}
        <AnimatePresence>
          {isComposeOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setIsComposeOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-[700px] bg-surface-container-lowest rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col z-10"
              >
                {/* Header */}
                <div className="bg-gradient-to-r from-primary to-primary-container p-8 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-[50px] pointer-events-none"></div>
                  <h2 className="text-[28px] md:text-[32px] font-black font-display-lg leading-tight relative z-10 flex items-center gap-3">
                    <span className="material-symbols-outlined text-[36px] md:text-[42px]" style={{ fontVariationSettings: "'FILL' 1" }}>campaign</span>
                    Mulai Diskusi Baru
                  </h2>
                  <p className="text-white/90 mt-2 relative z-10 text-[15px] md:text-[16px]">Bagikan ide cemerlangmu, tanya tips, atau mulai obrolan seru!</p>
                  <button onClick={() => setIsComposeOpen(false)} className="absolute top-6 right-6 w-10 h-10 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center text-white backdrop-blur-md transition-colors z-20 shadow-sm">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleCreatePost} className="p-6 md:p-8 flex flex-col gap-6 max-h-[70vh] overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
                  
                  {/* Category Selection */}
                  <div>
                    <label className="block text-[15px] font-bold text-on-surface mb-3 flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[20px]">category</span>
                      Pilih Kategori Topik
                    </label>
                    <div className="flex flex-wrap gap-2 md:gap-3">
                      {CATEGORIES.filter(c => c !== 'Semua Topik').map(cat => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setNewPostCategory(cat)}
                          className={`px-5 py-2.5 rounded-full font-bold text-[13px] md:text-[14px] transition-all border-2 ${
                            newPostCategory === cat 
                              ? 'border-primary bg-primary/10 text-primary shadow-sm scale-105'
                              : 'border-outline-variant/30 text-on-surface-variant hover:border-primary/50 hover:bg-surface-container'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Title Input */}
                  <div>
                    <label className="block text-[15px] font-bold text-on-surface mb-2 flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[20px]">title</span>
                      Judul Topik
                    </label>
                    <input 
                      type="text" 
                      required
                      value={newPostTitle}
                      onChange={(e) => setNewPostTitle(e.target.value)}
                      placeholder="Contoh: Cara efektif mengolah sisa sayuran organik?"
                      className="w-full bg-surface-container-low border border-outline-variant/50 rounded-2xl px-6 py-4 text-[16px] md:text-[18px] font-bold text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:font-medium placeholder:text-on-surface-variant/50"
                    />
                  </div>

                  {/* Content Input */}
                  <div>
                    <label className="block text-[15px] font-bold text-on-surface mb-2 flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[20px]">edit_note</span>
                      Isi Diskusi
                    </label>
                    <textarea 
                      required
                      rows={5}
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      placeholder="Ceritakan lebih detail apa yang ingin Anda diskusikan kepada warga lainnya..."
                      className="w-full bg-surface-container-low border border-outline-variant/50 rounded-2xl px-6 py-4 text-[15px] md:text-[16px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-on-surface-variant/50 resize-none leading-relaxed"
                    />
                  </div>

                  {/* Footer Actions */}
                  <div className="flex justify-end gap-3 mt-4">
                    <button 
                      type="button"
                      onClick={() => setIsComposeOpen(false)}
                      className="px-6 py-3.5 font-bold text-on-surface-variant hover:bg-surface-variant/50 rounded-xl transition-colors text-[15px]"
                    >
                      Batal
                    </button>
                    <button 
                      type="submit"
                      disabled={!newPostTitle.trim() || !newPostContent.trim() || !newPostCategory}
                      className="px-8 py-3.5 bg-primary text-on-primary font-black rounded-xl hover:brightness-110 transition-all disabled:opacity-50 flex items-center gap-2 shadow-[0_8px_20px_rgb(0,107,44,0.3)] disabled:shadow-none text-[15px] active:scale-95"
                    >
                      Kirim Diskusi
                      <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </main>
    </DashboardLayout>
  );
};

export default Forum;
