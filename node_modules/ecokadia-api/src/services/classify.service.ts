import { GoogleGenAI } from '@google/genai';

export class ClassifyService {
  static async classifyImage(base64Image: string) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not set');
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");
    
    let mimeType = 'image/jpeg';
    const match = base64Image.match(/^data:(image\/\w+);base64,/);
    if (match) {
      mimeType = match[1];
    }

    const prompt = `Anda adalah asisten AI ahli klasifikasi sampah. Analisis gambar berikut dan identifikasi sampah utama yang ada di dalamnya.
Kategori yang diperbolehkan hanya: "organik", "anorganik", atau "b3".
Berikan response STRICTLY dalam format JSON persis seperti berikut (tanpa markdown \`\`\`json, tanpa teks lain):
{
  "name": "Nama spesifik objek sampah (misal: Botol Plastik PET)",
  "category": "organik | anorganik | b3",
  "confidence": angka_persentase_0_sd_100,
  "description": "Deskripsi singkat (1 kalimat) alasan dan panduan ringkas"
}`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          prompt,
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType
            }
          }
        ]
      });

      const text = response.text || "{}";
      const jsonStrMatch = text.match(/```(?:json)?\n?([\s\S]*?)\n?```/) || [null, text];
      const resultStr = jsonStrMatch[1].trim();
      
      const result = JSON.parse(resultStr);
      return result;
    } catch (error) {
      console.error('Error in classifyImage:', error);
      throw new Error('Gagal mengklasifikasikan gambar');
    }
  }
}
