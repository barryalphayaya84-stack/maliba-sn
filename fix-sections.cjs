const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'components/home/sections');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Skip FlashSales since we already updated it
  if (file === 'HomeFlashSales.tsx') continue;

  // Replace section wrapper
  content = content.replace(
    /<section className="w-full animate-fade-in mb-0(?: group\/carousel relative bg-transparent pb-0)?"(?:[^>]*)?>/,
    '<section className="w-full animate-fade-in mb-0 bg-white dark:bg-dark-lighter rounded-xl md:rounded-2xl border border-gray-200 dark:border-white/5 overflow-hidden shadow-sm">'
  );

  content = content.replace(
    /<section className="w-full bg-white dark:bg-dark-lighter py-6 border-y border-gray-100 dark:border-white\/5 mb-2">/,
    '<section className="w-full animate-fade-in mb-2 bg-white dark:bg-dark-lighter rounded-xl md:rounded-2xl border border-gray-200 dark:border-white/5 overflow-hidden shadow-sm pt-4">'
  );

  // Remove the wrapper div `<div className="max-w-[1600px] mx-auto px-1 md:px-2">`
  // and its corresponding closing div just before `</section>`
  let lines = content.split('\n');
  const targetLineIdx = lines.findIndex(l => l.includes('<div className="max-w-[1600px] mx-auto px-1 md:px-2">') || l.includes('<div className="max-w-[1600px] mx-auto px-1 md:px-2 relative">') || l.includes('<div className="max-w-[1600px] mx-auto px-2 relative">'));
  
  if (targetLineIdx !== -1) {
    // Remove or comment out that line
    lines[targetLineIdx] = '';
    
    // Find last matching </div> before </section>
    for (let i = lines.length - 1; i >= 0; i--) {
       if (lines[i].includes('</section>')) {
           // Look for the div right above it
           let j = i - 1;
           while (j >= 0) {
               if (lines[j].trim() === '</div>') {
                   lines[j] = ''; // remove
                   break;
               }
               if (lines[j].trim() !== '') break;
               j--;
           }
           break;
       }
    }
  }

  fs.writeFileSync(filePath, lines.join('\n'));
}

console.log("Layout wrappers updated successfully.");
