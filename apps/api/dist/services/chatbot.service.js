export class ChatbotService {
    static async reply(userId, message, attachment) {
        // In a real implementation, this would integrate with an LLM
        // such as Google Gemini or OpenAI. For now, it's a simple mock.
        if (attachment) {
            return `Terima kasih! Saya telah menerima lampiran "${attachment.name}". Walaupun saya masih dalam versi demo dan belum bisa memproses isinya, saya siap membantu pertanyaan Anda yang lain!`;
        }
        return `Terima kasih atas pertanyaan Anda! Sebagai asisten AI demo, saya mencatat pertanyaan Anda tentang: "${message}". Di versi penuh nanti, saya akan memberikan jawaban spesifik dari basis data EcoKadia.`;
    }
}
