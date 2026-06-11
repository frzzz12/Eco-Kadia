const fs = require('fs');

const files = ['src/pages/mitra/MitraDashboard.jsx', 'src/pages/petugas/PetugasDashboard.jsx'];

function replaceMoreTokens(content) {
  const replacements = [
    { from: /text-on-primary/g, to: 'text-white' },
    { from: /text-on-secondary-container/g, to: 'text-emerald-900' },
    { from: /bg-white-container/g, to: 'bg-white' },
    { from: /border-primary\/40/g, to: 'border-[#064E3B]/40' },
    { from: /border-primary/g, to: 'border-[#064E3B]' },
    { from: /shadow-primary\/20/g, to: 'shadow-[#064E3B]/20' },
    { from: /font-headline-sm/g, to: '' },
    { from: /font-display-lg/g, to: '' },
    { from: /text-outline-variant\/60/g, to: 'text-slate-300' },
  ];
  let newContent = content;
  for (const r of replacements) {
    newContent = newContent.replace(r.from, r.to);
  }
  return newContent;
}

files.forEach(file => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    content = replaceMoreTokens(content);
    fs.writeFileSync(file, content);
  }
});
