const fs = require('fs');
const content = fs.readFileSync('stank_main.js', 'utf8');
const strings = content.match(/(?:'|")([^'"]{3,200})(?:'|")/g) || [];
const candidates = strings.filter(s => {
  const str = s.toLowerCase();
  return str.includes('http') || str.includes('api') || str.includes('data') || str.includes('.ru');
});
fs.writeFileSync('strings.txt', Array.from(new Set(candidates)).join('\n'));
