import fs from 'node:fs';
import archiver from 'archiver';

const zipPath = 'projeto.zip';
const data = fs.readFileSync(zipPath);
const entries = [];

// Simple zip parser
let offset = 0;
while (offset < data.length) {
  if (data[offset] !== 0x50 || data[offset + 1] !== 0x4B) break; // PK
  const sig = data.readUInt32LE(offset);
  if (sig === 0x06054b50) break; // end of central dir
  if (sig !== 0x02014b50 && sig !== 0x04034b50) { offset++; continue; } // local file header

  if (sig === 0x04034b50) {
    const compressMethod = data.readUInt16LE(offset + 8);
    const nameLen = data.readUInt16LE(offset + 26);
    const extraLen = data.readUInt16LE(offset + 28);
    const name = data.toString('utf8', offset + 30, offset + 30 + nameLen);
    entries.push({ name, compressMethod });
    offset += 30 + nameLen + extraLen;
  } else {
    offset += 4;
  }
}

console.log('Total entries:', entries.length);
console.log('First 20 entries:');
entries.slice(0, 20).forEach(e => console.log(' ', e.name));
console.log('Last 10 entries:');
entries.slice(-10).forEach(e => console.log(' ', e.name));
