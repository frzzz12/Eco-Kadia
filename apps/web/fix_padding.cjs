const fs = require('fs');
const path = require('path');
const dir = 'c:/FILE PENTING/Tugas Kampus/SEMESTER 4/REKAYASA PERANGKAT LUNAK/TES TES UAS/apps/web/src/pages/admin';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Increase main padding
  content = content.replace(/className=\"p-6 md:p-8 lg:p-10 w-full max-w-7xl mx-auto( bg-slate-50 min-h-screen)?\"/g, 'className=\"p-8 md:p-12 lg:p-16 xl:px-24 w-full max-w-7xl mx-auto$1\"');
  
  // Increase table padding
  content = content.replace(/className=\"([^\"]*)p-4([^\"]*)\"/g, (match, p1, p2) => {
    // only replace if it's exactly p-4, not p-40 or gap-4
    if (/(^|\s)p-4(\s|$)/.test(match)) {
       return match.replace(/(^|\s)p-4(\s|$)/, '$1px-6 py-5$2');
    }
    return match;
  });

  fs.writeFileSync(filePath, content);
  console.log('Fixed', file);
});
