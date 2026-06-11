const fs = require('fs');

const fileMitra = 'src/pages/mitra/MitraDashboard.jsx';
const filePetugas = 'src/pages/petugas/PetugasDashboard.jsx';

function fixLayoutStructure(content) {
  // Replace the outer div
  content = content.replace(
    /<div className="bg-\[#f4f7f6\] text-slate-900 min-h-screen font-sans">/,
    '<div className="h-screen w-full bg-[#f4f7f6] flex overflow-hidden selection:bg-[#064E3B]/20 selection:text-[#064E3B] font-sans">'
  );

  // Replace Sidebar
  content = content.replace(
    /<aside className={`fixed left-0 top-0 h-screen flex flex-col py-8 px-5 bg-white w-72 shadow-2xl md:shadow-md z-\[70\] border-r border-slate-200\/80 transition-transform duration-300 ease-in-out \${isMobileMenuOpen \? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}/g,
    '<aside className={`absolute md:relative left-0 top-0 h-full flex flex-col py-8 px-5 bg-white w-[280px] shrink-0 shadow-2xl md:shadow-sm z-[70] md:z-30 border-r border-slate-200/80 transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? \\\'translate-x-0\\\' : \\\'-translate-x-full md:translate-x-0\\\'}`}'
  );

  // Replace Main Container Wrapper
  content = content.replace(
    /<div className="md:ml-72 flex flex-col min-h-screen bg-\[#f4f7f6\]">/g,
    '<div className="flex-1 flex flex-col relative h-full overflow-y-auto bg-[#f4f7f6]">'
  );

  // Replace Header
  content = content.replace(
    /<header className="sticky top-0 z-40 flex justify-between items-center px-4 md:px-10 py-4 bg-white\/80 backdrop-blur-xl border-b border-slate-200\/80 shadow-sm h-20">/g,
    '<header className="sticky top-0 z-40 flex justify-between items-center px-5 md:px-10 py-4 bg-white/80 backdrop-blur-xl border-b border-slate-200/80 shadow-sm shrink-0">'
  );

  return content;
}

[fileMitra, filePetugas].forEach(file => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    content = fixLayoutStructure(content);
    fs.writeFileSync(file, content);
  }
});
