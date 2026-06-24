import { readFileSync } from 'fs';

const filePath = process.argv[2];
if (!filePath) {
  console.error('Usage: node scripts/pdf-pages.js <pdf-file>');
  process.exit(1);
}

function countPages(filePath) {
  const buf = readFileSync(filePath);
  const content = buf.toString('utf-8');
  
  const countMatch = content.match(/\/Type\s*\/Pages[^}]*\/Count\s+(\d+)/);
  if (countMatch) {
    return parseInt(countMatch[1], 10);
  }
  
  const pageMatches = content.match(/\/Type\s*\/Page[^s]/g);
  if (pageMatches) {
    return pageMatches.length;
  }
  
  return 1;
}

const pageCount = countPages(filePath);
process.stdout.write(`${pageCount}\n`);
