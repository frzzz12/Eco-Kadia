import { GoogleGenAI } from '@google/genai';

export class ChatbotService {
  static async reply(userId: string, message: string, attachment?: any) {
    if (attachment) {
      return `Terima kasih! Saya telah menerima lampiran dokumen/gambar Anda. Walaupun saya masih dalam versi demo dan belum bisa memproses isi file secara visual, saya siap membantu menjawab pertanyaan Anda yang lain tentang EcoKadia!`;
    }

    try {
      if (process.env.GEMINI_API_KEY) {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Kamu adalah EcoBot, asisten AI ramah dari EcoKadia (sistem bank sampah cerdas di Kecamatan Kadia).
Jawablah pertanyaan berikut dengan singkat, informatif, gunakan format markdown ringan (bold/bullet points jika perlu), bahasa Indonesia santai tapi sopan. Fokus pada panduan daur ulang, jadwal, dan poin reward. Jika ditanya selain topik lingkungan, arahkan kembali dengan sopan.
Pertanyaan User: ${message}`
        });
        if (response.text) return response.text;
      }
    } catch (err) {
      console.error("Gemini API error (falling back to smart rules):", err);
    }

    // Smart Rules Fallback
    const lower = message.toLowerCase();
    if (lower.includes('jadwal') || lower.includes('jemput') || lower.includes('truk') || lower.includes('kapan')) {
      return "Untuk penjemputan, armada kami beroperasi setiap hari Senin hingga Sabtu. \n\n• **Pagi (08:00 - 10:00)** untuk Organik & Kertas\n• **Sore (15:00 - 17:00)** untuk Plastik, Kaca & B3.\n\nPastikan Anda sudah mendaftar penjemputan di menu **Setoran** ya!";
    }
    if (lower.includes('poin') || lower.includes('reward') || lower.includes('tukar') || lower.includes('hadiah')) {
      return "Poin Reward Anda sangat berharga! Anda bisa menukarkannya di menu **Papan Peringkat** atau halaman **Profil**. \nSetiap 10.000 Poin bernilai Rp10.000 saldo E-Wallet/Token Listrik. Terus kumpulkan poin untuk mencapai Tier Emas!";
    }
    if (lower.includes('bank sampah') || lower.includes('lokasi') || lower.includes('alamat') || lower.includes('dimana')) {
      return "Bank Sampah Induk Kadia berlokasi di **Jl. Budi Utomo No. 45**. \nKami beroperasi Senin-Sabtu (08:00 - 16:00). Anda bisa memilih opsi 'Antar ke Bank Sampah' untuk datang langsung. Keuntungannya, poin Anda bisa langsung masuk tanpa potongan!";
    }
    if (lower.includes('plastik') || lower.includes('botol') || lower.includes('kaca') || lower.includes('kaleng')) {
      return "Botol plastik dan kaca (Anorganik) harus dikosongkan dan dibersihkan dari sisa makanan/minuman ya. Remukkan botol plastiknya agar hemat ruang. 1 Kg botol plastik bersih nilainya sangat tinggi lho!";
    }
    if (lower.includes('organik') || lower.includes('makanan') || lower.includes('sisa') || lower.includes('kompos') || lower.includes('sayur')) {
      return "Sampah organik seperti sisa makanan, kulit buah, dan daun sangat bagus untuk dikomposkan. Tiriskan airnya dan masukkan ke wadah kedap udara. Kami punya tong komposter komunal untuk mengolahnya!";
    }
    if (lower.includes('b3') || lower.includes('baterai') || lower.includes('berbahaya') || lower.includes('racun') || lower.includes('obat')) {
      return "Hati-hati dengan sampah B3 (Bahan Berbahaya Beracun) seperti baterai, lampu neon, atau obat kadaluarsa. **Jangan dicampur** dengan sampah lain. Harap masukkan wadah tertutup dan bawa langsung ke Dropbox B3 di Bank Sampah pusat.";
    }
    if (lower.includes('halo') || lower.includes('hai') || lower.includes('pagi') || lower.includes('siang') || lower.includes('sore') || lower.includes('malam')) {
      return "Halo! Saya EcoBot 🤖. Ada yang ingin Anda tanyakan seputar bank sampah, jadwal jemput, penukaran poin, atau cara memilah sampah yang benar?";
    }
    if (lower.includes('terima kasih') || lower.includes('makasih') || lower.includes('thanks')) {
      return "Sama-sama! Selalu semangat menjaga kebersihan lingkungan Kadia ya. Kalau ada pertanyaan lain, jangan ragu sapa saya lagi! 🌱";
    }

    return "Itu poin yang menarik! Sebagai EcoBot, saya masih terus belajar untuk merespon pertanyaan tersebut dengan lebih baik. \n\nSecara umum, konsistensi memilah sampah dari rumah adalah pahlawan sebenarnya untuk lingkungan kita. Ada hal spesifik tentang **poin**, **kategori sampah**, atau **jadwal** yang bisa saya bantu?";
  }
}
