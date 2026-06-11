import { db } from './index.js';
import { wasteCategories, locations, products, rewards } from './schema/index.js';

async function seed() {
  console.log('Seeding database...');

  try {
    // Seed Waste Categories
    const categories = [
      { slug: 'plastik', name: 'Plastik', pointsPerKg: 500, icon: 'recycling' },
      { slug: 'kertas', name: 'Kertas & Karton', pointsPerKg: 300, icon: 'description' },
      { slug: 'kaca', name: 'Kaca & Beling', pointsPerKg: 200, icon: 'wine_bar' },
      { slug: 'logam', name: 'Logam & Kaleng', pointsPerKg: 800, icon: 'settings' },
      { slug: 'organik', name: 'Organik', pointsPerKg: 100, icon: 'eco' },
      { slug: 'b3', name: 'B3 (Berbahaya)', pointsPerKg: 1000, icon: 'warning' },
    ];
    await db.insert(wasteCategories).values(categories).onConflictDoNothing({ target: wasteCategories.slug });

    // Seed Locations
    const locs = [
      { type: 'smart_bin', name: 'Smart Bin #042', address: 'Jl. Ahmad Yani, Kadia', latitude: '-3.9750', longitude: '122.5180', capacity: 40 },
      { type: 'bank_sampah', name: 'Bank Sampah Budi Daya', address: 'Kompleks Perumahan, Kadia', latitude: '-3.9800', longitude: '122.5220', operatingHours: 'Buka (08:00 - 16:00)' },
      { type: 'tps', name: 'TPS Terpadu Pusat', address: 'Jl. MT Haryono', latitude: '-3.9720', longitude: '122.5250' }
    ];
    await db.insert(locations).values(locs);

    // Seed Products
    const prodData = [
      { title: 'Tas Belanja Denim Daur Ulang', description: 'Tas serbaguna yang kuat, dibuat dari limbah celana jeans lokal. Setiap produk memiliki corak unik yang tidak ada duanya.', pointsPrice: 1200, price: 45000, category: 'kerajinan', imageUrl: 'https://images.unsplash.com/photo-1597484661643-2f5fef640df1?q=80&w=800&auto=format&fit=crop', rating: '4.8', stock: 50 },
      { title: 'Kompos Organik Premium (5kg)', description: 'Pupuk kaya nutrisi hasil pengolahan limbah organik komunitas Kadia. Sangat cocok untuk tanaman hias dan kebun pekarangan rumah agar tumbuh subur.', pointsPrice: 500, price: 20000, category: 'pupuk', imageUrl: 'https://images.unsplash.com/photo-1592424095400-9bfcd801452a?q=80&w=800&auto=format&fit=crop', rating: '5.0', stock: 100 },
      { title: 'Buku Jurnal Kertas Daur Ulang', description: 'Buku catatan bersampul eksklusif yang menggunakan 100% kertas bekas perkantoran lokal.', pointsPrice: 800, price: 30000, category: 'rumah_tangga', imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=800&auto=format&fit=crop', rating: '4.5', stock: 30 },
      { title: 'Pot Tanaman Sabut Kelapa', description: 'Pot ramah lingkungan yang terbuat dari sabut kelapa asli. Membantu menjaga kelembaban tanah lebih lama.', pointsPrice: 350, price: 15000, category: 'rumah_tangga', imageUrl: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?q=80&w=800&auto=format&fit=crop', rating: '4.9', stock: 200 }
    ];
    await db.insert(products).values(prodData);

    // Seed Rewards
    const rewardData = [
      { title: 'Voucher Supermarket', description: 'Diskon Rp 50.000 di Kadia Mart.', pointsCost: 500, category: 'voucher', isAvailable: true, imageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=600&auto=format&fit=crop' },
      { title: 'Token Listrik PLN', description: 'Pulsa listrik prabayar senilai Rp 100.000.', pointsCost: 1000, category: 'voucher', isAvailable: true, imageUrl: 'https://images.unsplash.com/photo-1493106819501-66d381c466f1?q=80&w=600&auto=format&fit=crop' },
      { title: 'Tas Belanja Ramah Lingkungan', description: 'Tas kuat terbuat dari 100% plastik daur ulang.', pointsCost: 300, category: 'barang', isAvailable: true, imageUrl: 'https://images.unsplash.com/photo-1597484661643-2f5fef640df1?q=80&w=600&auto=format&fit=crop' },
      { title: 'Kompos Premium', description: 'Pupuk organik 5kg dari hasil pengolahan lokal.', pointsCost: 150, category: 'barang', isAvailable: false, imageUrl: 'https://images.unsplash.com/photo-1592424095400-9bfcd801452a?q=80&w=600&auto=format&fit=crop' }
    ];
    await db.insert(rewards).values(rewardData);

    // Seed Forum Posts
    const allUsers = await db.query.user.findMany();
    if (allUsers.length > 0) {
      const uid = allUsers[0].id;
      const { forumPosts } = await import('./schema/forum.js');
      await db.insert(forumPosts).values([
        { userId: uid, title: 'Jadwal Pengambilan Sampah Organik', content: 'Halo warga Kadia! Mengingatkan kembali untuk jadwal pengambilan sampah organik minggu ini akan ada penyesuaian jam karena perbaikan jalan utama.', tag: 'Pengumuman', isPinned: true },
        { userId: uid, title: 'Cara Mengolah Minyak Jelantah', content: 'Saya baru saja mencoba tutorial dari EcoKadia untuk mengubah sisa minyak jelantah menjadi sabun cuci batangan.', tag: 'Tips & Trik', isPinned: false },
        { userId: uid, title: 'Kardus pizza bisa didaur ulang?', content: 'Sering ada bekas minyak, boleh tidak kardusnya disetor?', tag: 'Tanya Jawab', isPinned: false }
      ]);
    }

    // Seed Articles
    const { articles } = await import('./schema/article.js');
    await db.insert(articles).values([
      { title: "Cara Memilah Sampah Plastik yang Benar", description: "Panduan ringkas memilah sampah plastik", content: "Tidak semua plastik sama. Panduan ringkas ini membantu Anda mengidentifikasi jenis plastik dan cara memilahnya sebelum disetor.", tag: "Beginner Guide", imageUrl: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?q=80&w=800&auto=format&fit=crop", readTime: "3", isFeatured: false },
      { title: "Kreasi Pot Cantik dari Botol Bekas", description: "Ide daur ulang botol plastik", content: "Ubah botol plastik air mineral menjadi pot gantung estetis untuk tanaman hias di teras rumah Anda.", tag: "Sustainability Tips", imageUrl: "https://images.unsplash.com/photo-1595274453531-1e967a5bba1b?q=80&w=800&auto=format&fit=crop", readTime: "7", isFeatured: false },
      { title: "Bank Sampah Kadia Resmikan Fasilitas Baru", description: "Peresmian fasilitas bank sampah baru", content: "Wali Kota meresmikan mesin pencacah plastik terbaru yang akan meningkatkan kapasitas daur ulang hingga 2 ton per hari.", tag: "Local News", imageUrl: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=800&auto=format&fit=crop", readTime: "4", isFeatured: false },
      { title: "Panduan Lengkap Membuat Kompos di Rumah", description: "Cara mudah membuat kompos", content: "Pelajari cara mudah mengolah sisa makanan organik menjadi pupuk yang subur untuk tanaman Anda. Langkah demi langkah untuk pemula.", tag: "Artikel Unggulan", imageUrl: "https://images.unsplash.com/photo-1592424095400-9bfcd801452a?q=80&w=800&auto=format&fit=crop", readTime: "5", isFeatured: true }
    ]);

    console.log('Seed completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seed();
