import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SUGGESTIONS = [
  { icon: 'calendar_month', text: 'Jadwal Jemput Sampah' },
  { icon: 'location_on', text: 'Lokasi Bank Sampah Terdekat' },
  { icon: 'redeem', text: 'Tukar Poin Reward' }
];

const INITIAL_MESSAGES = [
  {
    id: 1,
    type: 'bot',
    text: 'Halo! Saya EcoBot. Ada yang bisa saya bantu tentang pengelolaan sampah, jadwal penjemputan, atau poin reward di EcoKadia hari ini?'
  },
  {
    id: 2,
    type: 'user',
    text: 'Bagaimana cara memilah dan mendaur ulang botol plastik dengan benar?'
  },
  {
    id: 3,
    type: 'bot',
    content: (
      <>
        <p className="text-[15px] mb-3">Tentu! Berikut adalah langkah-langkah mudah untuk mendaur ulang botol plastik Anda sebelum disetorkan ke Bank Sampah:</p>
        <ol className="list-decimal list-inside space-y-2 text-[15px] text-on-surface/90 ml-1">
          <li><strong>Kosongkan & Bersihkan:</strong> Pastikan tidak ada sisa cairan atau kotoran di dalam botol. Bilas dengan sedikit air.</li>
          <li><strong>Lepaskan Label & Tutup:</strong> Pisahkan label plastik dan tutup botol. Beberapa jenis tutup terbuat dari plastik berbeda (HDPE) yang diproses terpisah.</li>
          <li><strong>Pipihkan Botol:</strong> Remas botol dari tengah untuk mengeluarkan udara dan menghemat ruang penyimpanan.</li>
        </ol>
        <div className="mt-4 p-3 bg-primary-container/20 rounded-xl flex items-start gap-3 border border-primary-container/30">
          <span className="material-symbols-outlined text-primary mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>lightbulb</span>
          <p className="text-[13px] font-bold text-primary leading-relaxed">Tahukah Anda? Menyetorkan 10 botol plastik bersih akan memberikan Anda 50 Poin Reward!</p>
        </div>
      </>
    )
  }
];

const ChatbotModal = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile({
        name: file.name,
        type: file.type,
        url: URL.createObjectURL(file)
      });
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isTyping, isOpen]);

  const handleSend = (text) => {
    if (!text.trim() && !selectedFile) return;
    
    // Add User Message
    const newMsg = { 
      id: Date.now(), 
      type: 'user', 
      text: text.trim(),
      attachment: selectedFile
    };
    setMessages(prev => [...prev, newMsg]);
    setInputText("");
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setIsTyping(true);

    // Simulate Bot Response
    setTimeout(() => {
      setIsTyping(false);
      const botResponse = selectedFile 
        ? `Terima kasih! Saya telah menerima lampiran dokumen/gambar "${selectedFile.name}". Walaupun saya masih dalam versi demo dan belum bisa memproses isinya, saya siap membantu pertanyaan Anda yang lain!`
        : `Terima kasih atas pertanyaan Anda! Sebagai asisten AI demo, saya mencatat pertanyaan Anda tentang: "${text}". Di versi penuh nanti, saya akan memberikan jawaban spesifik dari basis data EcoKadia.`;
        
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'bot',
        text: botResponse
      }]);
    }, 2000);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(inputText);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 pointer-events-auto">
          {/* Backdrop Blur */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-surface/40 backdrop-blur-sm cursor-pointer"
          />

          {/* Chat Window */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
            className="w-full max-w-4xl h-[85vh] max-h-[800px] bg-white/95 backdrop-blur-2xl rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,107,44,0.2)] border border-surface-variant flex flex-col overflow-hidden ring-1 ring-primary/10 relative z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-variant bg-surface/80">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-md">
                    <span className="material-symbols-outlined text-white text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>robot_2</span>
                  </div>
                  <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-primary-fixed border-2 border-white rounded-full"></span>
                </div>
                <div>
                  <h2 className="text-[20px] font-bold text-primary tracking-tight leading-tight">EcoBot Assistant</h2>
                  <p className="text-[13px] font-semibold text-on-surface-variant flex items-center gap-1 mt-0.5">
                    <span className="material-symbols-outlined text-[14px] text-secondary-container" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
                    AI Siap Membantu
                  </p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-variant/80 hover:text-error transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 bg-surface-container-lowest/50" style={{ scrollbarWidth: 'thin' }}>
              
              {/* Date Divider */}
              <div className="flex items-center justify-center my-2">
                <span className="bg-surface-container px-4 py-1.5 rounded-full text-[12px] font-bold text-on-surface-variant/80 tracking-wider uppercase">Hari Ini, 10:42 AM</span>
              </div>

              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div 
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={`flex gap-4 max-w-[85%] ${msg.type === 'user' ? 'self-end flex-row-reverse' : ''}`}
                  >
                    {/* Avatar */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm ${
                      msg.type === 'bot' 
                        ? 'bg-primary' 
                        : 'bg-surface border-2 border-primary/20 overflow-hidden'
                    }`}>
                      {msg.type === 'bot' ? (
                        <span className="material-symbols-outlined text-white text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>robot_2</span>
                      ) : (
                        <img alt="User" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCrO7NQ7Sh7v9kqPYVcSorGyTvkCRnyeHXIRRIm85r-8fGoFjE9Qbmruh7pnwvjfw3pZjAuoUTcwlGvq7UW4oo8EYb-ehUfZu9SDhzxTocTLsKKHwGkbuEwGcIKfeABKAQwh9bARsQk-hlTIfDYUoixKTtMfand9TsjOCLfGpjAmqqerP5UP4jP1uAx_EspxmjvNlTzzgf5Q7sm5xRHkT_gCCwC3dFJ4MkV8JKLN2wJPv_ev_nulhGH3VulCCngm3nV-6PiBk8FO_s" />
                      )}
                    </div>

                    {/* Bubble */}
                    <div className={`flex flex-col gap-1.5 ${msg.type === 'user' ? 'items-end' : ''}`}>
                      <span className="text-[12px] font-bold text-on-surface-variant/70 px-1">
                        {msg.type === 'bot' ? 'EcoBot' : 'Anda'}
                      </span>
                      <div className={`p-4 shadow-sm ${
                        msg.type === 'bot'
                          ? 'bg-surface-container-low text-on-surface rounded-2xl rounded-tl-sm border border-outline-variant/30'
                          : 'bg-primary text-white rounded-2xl rounded-tr-sm'
                      }`}>
                        {msg.attachment && (
                          <div className={`mb-2 rounded-xl overflow-hidden border p-2 ${
                            msg.type === 'bot' ? 'border-outline-variant/50 bg-white' : 'border-white/30 bg-black/10'
                          }`}>
                            {msg.attachment.type.startsWith('image/') ? (
                              <img src={msg.attachment.url} alt="Attachment" className="max-w-xs max-h-48 rounded-lg object-cover" />
                            ) : (
                              <div className="flex items-center gap-2 px-2 py-1">
                                <span className="material-symbols-outlined text-[20px]">description</span>
                                <span className="text-[13px] font-bold truncate max-w-[200px]">{msg.attachment.name}</span>
                              </div>
                            )}
                          </div>
                        )}
                        {msg.text && (
                          <p className="text-[15px] leading-relaxed">{msg.text}</p>
                        )}
                        {msg.content}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Typing Indicator */}
              {isTyping && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex gap-4 max-w-[85%]"
                >
                  <div className="w-8 h-8 rounded-full bg-primary/50 flex items-center justify-center shrink-0 mt-1">
                    <span className="material-symbols-outlined text-white text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>robot_2</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[12px] font-bold text-on-surface-variant/70 px-1">EcoBot</span>
                    <div className="bg-surface-container-low p-4 rounded-2xl rounded-tl-sm border border-outline-variant/30 flex gap-1.5 items-center w-fit h-[52px]">
                      <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut" }} className="w-2 h-2 bg-primary/40 rounded-full" />
                      <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut", delay: 0.15 }} className="w-2 h-2 bg-primary/60 rounded-full" />
                      <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut", delay: 0.3 }} className="w-2 h-2 bg-primary/80 rounded-full" />
                    </div>
                  </div>
                </motion.div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 md:p-6 bg-surface/90 border-t border-surface-variant relative">
              
              {/* File Preview Before Send */}
              <AnimatePresence>
                {selectedFile && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }} 
                    animate={{ opacity: 1, y: 0, scale: 1 }} 
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute bottom-full mb-4 left-6 right-6 md:left-auto md:right-auto md:w-[350px] bg-white rounded-2xl p-3 border border-outline-variant/50 shadow-[0_10px_30px_rgba(0,0,0,0.1)] flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      {selectedFile.type.startsWith('image/') ? (
                        <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-outline-variant/30">
                           <img src={selectedFile.url} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center shrink-0 border border-outline-variant/30">
                           <span className="material-symbols-outlined text-primary text-[24px]">description</span>
                        </div>
                      )}
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-[13px] font-bold text-on-surface truncate w-full">{selectedFile.name}</span>
                        <span className="text-[11px] font-medium text-on-surface-variant uppercase">Siap dikirim</span>
                      </div>
                    </div>
                    <button 
                      onClick={removeFile} 
                      className="w-8 h-8 rounded-full flex items-center justify-center bg-error-container text-error hover:bg-error hover:text-white transition-colors shrink-0 ml-2"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Suggested Prompts */}
              <div className="flex flex-wrap gap-2 mb-4">
                {SUGGESTIONS.map((s, idx) => (
                  <button 
                    key={idx}
                    onClick={() => handleSend(s.text)}
                    className="px-4 py-2 rounded-full border border-outline-variant/50 bg-white text-primary text-[13px] font-bold hover:bg-surface-container hover:border-primary transition-all flex items-center gap-2 shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[16px]">{s.icon}</span>
                    {s.text}
                  </button>
                ))}
              </div>

              {/* Chat Box */}
              <div className="relative flex items-end gap-3 bg-white p-2 rounded-3xl border border-outline-variant/50 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all shadow-inner">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  accept="image/*,.pdf,.doc,.docx"
                />
                <button 
                  onClick={() => fileInputRef.current?.click()} 
                  className={`p-3 transition-colors rounded-full shrink-0 flex items-center justify-center ${
                    selectedFile ? 'bg-primary/10 text-primary' : 'text-on-surface-variant hover:text-primary hover:bg-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined">attach_file</span>
                </button>
                <textarea 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="w-full bg-transparent border-none outline-none resize-none py-3 text-[15px] font-medium text-on-surface placeholder:text-on-surface-variant/50 max-h-32 min-h-[48px]" 
                  placeholder="Ketik pertanyaan Anda tentang lingkungan..." 
                  rows="1" 
                  style={{ scrollbarWidth: 'none' }}
                />
                <button 
                  onClick={() => handleSend(inputText)}
                  disabled={!inputText.trim() && !selectedFile}
                  className={`p-3 rounded-full transition-all shadow-sm shrink-0 flex items-center justify-center ${
                    inputText.trim() || selectedFile
                      ? 'bg-primary text-white hover:bg-primary/90 hover:scale-105 active:scale-95' 
                      : 'bg-surface-container text-on-surface-variant/40 cursor-not-allowed'
                  }`}
                >
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
                </button>
              </div>
              <div className="text-center mt-3">
                <p className="text-[11px] font-semibold text-on-surface-variant/50">EcoBot dapat membuat kesalahan. Harap periksa kembali informasi penting terkait jadwal pengangkutan.</p>
              </div>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ChatbotModal;
