import path from 'node:path';
import {existsSync} from 'node:fs';
import chokidar from 'chokidar';
import {blogDir, syncBlog, vaultName} from './sync-blog.mjs';

const args = process.argv.slice(2);
const isPreview = args[0] === '--preview';
const preview = isPreview ? args.splice(0, 2)[1] : undefined;
if (isPreview && !preview) throw new Error('npm run preview-blog -- "Yazı adı"');
process.env.NODE_ENV = process.env.BABEL_ENV = 'development';
process.env.BLOG_PREVIEW = preview ? '1' : '0';
// Preview and the normal local server can run at the same time without sharing routes.
if (preview) process.env.DOCUSAURUS_GENERATED_FILES_DIR_NAME = '.docusaurus-preview';
if (preview && !existsSync(new URL('../src/css/wiki-icons.generated.css', import.meta.url))) {
  await import('./sync-wiki.mjs');
}

function refresh() {
  const result = syncBlog({preview});
  if (preview) console.log('Yerel önizleme → /blog/' + result);
  else if (result !== undefined) {
    console.log('Blog için hazırlanan Obsidian yazısı: ' + result);
    if (!result) console.log('Yazıyı listelemek için Obsidian özelliklerinde publish kutusunu işaretle.');
  }
}
refresh();
process.argv.splice(2, Infinity, 'start', ...args);
await import('@docusaurus/core/bin/docusaurus.mjs');
let timer;
function scheduleRefresh(retry = true) {
  clearTimeout(timer);
  timer = setTimeout(() => {
    try {
      refresh();
    } catch (error) {
      // A second server may have written the same output since the initial scan.
      if (retry) scheduleRefresh(false);
      else console.error(error.message);
    }
  }, 300);
}
chokidar.watch(path.join(blogDir, vaultName), {
  ignored: /(^|[/\\])(\.|_(?!Görseller[/\\]?))/, followSymlinks: false, ignoreInitial: true,
}).on('all', () => scheduleRefresh());
