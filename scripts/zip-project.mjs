import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import archiver from 'archiver';
import ignore from 'ignore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = { output: 'projeto.zip', root: process.cwd() };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--output' && i + 1 < args.length) {
      opts.output = args[++i];
    } else if (args[i] === '--root' && i + 1 < args.length) {
      opts.root = args[++i];
    }
  }
  return opts;
}

function readGitignore(root) {
  const gitignorePath = path.join(root, '.gitignore');
  try {
    return fs.readFileSync(gitignorePath, 'utf8');
  } catch {
    return '';
  }
}

function walk(root, ig, scriptBasename, outputBasename) {
  const included = [];
  let total = 0;

  function recurse(dir) {
    let entries;
    try {
      entries = fs.readdirSync(dir);
    } catch (e) {
      console.warn(`Warning: cannot read directory ${dir}: ${e.message}`);
      return;
    }

    for (const entry of entries) {
      const abs = path.join(dir, entry);
      let rel;
      try {
        rel = path.relative(root, abs);
      } catch {
        continue;
      }
      const posix = rel.replace(/\\/g, '/');
      total++;

      let stat;
      try {
        stat = fs.statSync(abs);
      } catch (e) {
        console.warn(`Warning: cannot stat ${abs}: ${e.message}`);
        continue;
      }

      if (stat.isDirectory()) {
        if (ig.ignores(posix) || entry === scriptBasename || entry === outputBasename) {
          continue;
        }
        recurse(abs);
      } else if (stat.isFile()) {
        if (ig.ignores(posix) || entry === scriptBasename || entry === outputBasename) {
          continue;
        }
        included.push({ abs, posix });
      }
    }
  }

  recurse(root);
  return { total, included };
}

function createZip(files, outputPath) {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outputPath);
    const zip = archiver('zip', { zlib: { level: 9 } });

    zip.on('close', () => {
      resolve(zip.pointer());
    });
    zip.on('error', (err) => {
      reject(err);
    });
    zip.on('warning', (err) => {
      console.warn(`Zip warning: ${err.message}`);
    });

    output.on('error', (err) => reject(err));

    zip.pipe(output);

    for (const { abs, posix } of files) {
      zip.file(abs, { name: posix });
    }

    zip.finalize();
  });
}

async function main() {
  const { output, root } = parseArgs();
  const outputPath = path.isAbsolute(output) ? output : path.join(root, output);
  const outputBasename = path.basename(outputPath);
  const scriptBasename = path.basename(__filename);

  const gitignoreContent = readGitignore(root);
  const ig = ignore().add(gitignoreContent).add('.git');

  console.log(`Root: ${root}`);
  console.log(`Output: ${outputPath}`);
  console.log(`Scanning...`);

  const { total, included } = walk(root, ig, scriptBasename, outputBasename);

  console.log(`Total entries: ${total}`);
  console.log(`Included files: ${included.length}`);
  console.log(`Writing zip...`);

  const bytes = await createZip(included, outputPath);

  console.log(`Created: ${outputPath} (${bytes} bytes)`);
}

main();
