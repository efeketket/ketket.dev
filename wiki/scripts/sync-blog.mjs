import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import yaml from 'js-yaml';
import {fromMarkdown} from 'mdast-util-from-markdown';
import {toString} from 'mdast-util-to-string';

export const blogDir = fileURLToPath(new URL('../blog/', import.meta.url));
export const vaultName = 'blog-yazılarım';
const imagePattern = /\.(png|jpe?g|gif|webp|avif)$/i;
const marker = 'sync-blog-v1';
const read = file => fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');

function slugify(value) {
  const slug = value.toLowerCase().replaceAll('ı', 'i').normalize('NFKD')
    .replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!slug) throw new Error('Geçerli bir kısa ad (slug) gerekli: ' + value);
  return slug;
}

function parse(file) {
  const raw = read(file);
  if (!raw.startsWith('---\n')) return {data: {}, body: raw};
  const match = /^---\n([\s\S]*?)^---[ \t]*(?:\n|$)/m.exec(raw);
  if (!match) throw new Error('Kapanmamış YAML bloğu: ' + file);
  const data = yaml.load(match[1], {schema: yaml.JSON_SCHEMA, filename: file}) ?? {};
  return {data, body: raw.slice(match[0].length)};
}

// Build a list of allowed files first. Links cannot directly open arbitrary paths.
function scan(dir, prefix = '', imagesOnly = false, result = {notes: [], images: []}) {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const name = entry.name;
    if (name.startsWith('.') || entry.isSymbolicLink()) continue;
    const media = name === '_Görseller';
    if (name.startsWith('_') && !media) continue;
    const relative = prefix + name;
    if (entry.isDirectory()) scan(path.join(dir, name), relative + '/', imagesOnly || media, result);
    else if (entry.isFile() && imagePattern.test(name)) result.images.push(relative);
    else if (entry.isFile() && !imagesOnly && /\.md$/i.test(name)) result.notes.push(relative);
  }
  return result;
}

function lookup(paths, name, from = '') {
  const target = path.posix.normalize(name.replaceAll('\\', '/'));
  const local = path.posix.join(path.posix.dirname(from), target);
  if (paths.includes(local)) return local;
  if (paths.includes(target)) return target;
  const matches = paths.filter(p => p.endsWith('/' + target));
  if (matches.length !== 1) throw new Error('Dosya bulunamadı veya isim tekrarlanıyor: ' + name);
  return matches[0];
}

// Obsidian comments may span multiple paragraphs. Never copy them into the public source.
function withoutComments(body, relative) {
  if (!body.includes('%%')) return body;
  let start = 0;
  let hidden = false;
  let output = '';
  function visit(node) {
    if (node.type === 'code' || node.type === 'inlineCode') return;
    if (node.children) return node.children.forEach(visit);
    const offset = node.position.start.offset;
    const raw = body.slice(offset, node.position.end.offset);
    for (const match of raw.matchAll(/%%/g)) {
      const at = offset + match.index;
      if (hidden) start = at + 2;
      else output += body.slice(start, at);
      hidden = !hidden;
    }
  }
  visit(fromMarkdown(body));
  if (hidden) throw new Error('Kapanmamış %% yorumu: ' + relative);
  return output + body.slice(start);
}

function transform(body, image, link, lang) {
  const tree = fromMarkdown(body);
  const edits = [];
  function visit(node) {
    const {start, end} = node.position;
    const raw = body.slice(start.offset, end.offset);
    let value;
    if (node.type === 'text') {
      value = raw.replace(/(!?)\[\[([^\]\n]+)\]\]/g, (_, embed, ref) => {
        const [target, alias] = ref.split('|');
        const label = alias || path.posix.basename(target, '.md');
        return embed ? '![' + label + '](' + image(target) + ')' : '[' + label + '](' + link(target) + ')';
      }).replace(/==([^=\n]+)==/g, '<mark>$1</mark>');
    } else if (node.type === 'image' && !/^https?:\/\//i.test(node.url)) {
      value = '![' + node.alt + '](' + image(decodeURIComponent(node.url)) + ')';
    } else if (node.type === 'link' && /\.md$/i.test(node.url)) {
      value = '[' + toString(node) + '](' + link(decodeURIComponent(node.url)) + ')';
    } else if (node.type === 'blockquote') {
      const callout = /^> *\[!(NOTE|TIP)\] *([^\n]*)\n/i.exec(raw);
      if (callout) {
        const type = callout[1].toLowerCase();
        const title = callout[2] || (lang === 'tr' ? (type === 'tip' ? 'İpucu' : 'Not') : '');
        const inner = raw.slice(callout[0].length).replace(/^> ?/gm, '');
        value = ':::' + type + (title ? '[' + title + ']' : '') + '\n\n' +
          transform(inner, image, link, lang) + '\n\n:::';
      }
    }
    if (value !== undefined) {
      if (raw !== value) edits.push({start: start.offset, end: end.offset, value});
    } else node.children?.forEach(visit);
  }
  visit(tree);
  for (const edit of edits.reverse()) body = body.slice(0, edit.start) + edit.value + body.slice(edit.end);
  return body;
}

function excerpt(body) {
  const paragraph = fromMarkdown(body).children.find(node =>
    node.type === 'paragraph' && !toString(node).startsWith(':::') && toString(node, {includeImageAlt: false}).trim());
  if (!paragraph) return '';
  const text = toString(paragraph, {includeHtml: false, includeImageAlt: false}).replace(/\s+/g, ' ').trim();
  return text.length > 210 ? text.slice(0, 210).replace(/\s+\S*$/, '') + '…' : text;
}

function categories(relative, tags) {
  const labels = relative.split('/').slice(0, -1).flatMap(folder => folder.split(','));
  const unique = new Map();
  for (const label of [...labels, ...[tags ?? []].flat()].map(value => value.trim()).filter(Boolean)) {
    const key = slugify(label);
    unique.set(key, {label, permalink: '/' + key});
  }
  return [...unique.values()];
}

// Only clean up files produced by this script. Keep manually authored posts intact.
function generated(dir) {
  const posts = new Map();
  if (!fs.existsSync(dir)) return posts;
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    if (!entry.isDirectory() || entry.isSymbolicLink()) continue;
    const file = path.join(dir, entry.name, 'index.md');
    if (!fs.existsSync(file)) continue;
    const {data} = parse(file);
    if (data.generatedBy === marker) posts.set(entry.name, data);
  }
  return posts;
}

function writeOutputs(dir, old, outputs) {
  for (const [slug, files] of outputs) {
    const target = path.join(dir, slug);
    if (!old.has(slug) && fs.existsSync(target)) throw new Error('Klasör kullanımda: ' + target);
    fs.mkdirSync(target, {recursive: true});
    for (const [name, bytes] of files) {
      const file = path.join(target, name);
      if (!fs.existsSync(file) || !fs.readFileSync(file).equals(bytes)) fs.writeFileSync(file, bytes);
    }
  }
  for (const slug of old.keys()) {
    const target = path.join(dir, slug);
    for (const name of fs.readdirSync(target)) {
      if (outputs.get(slug)?.has(name)) continue;
      if (name === 'index.md' || /^asset-[a-f0-9]{16}\.\w+$/.test(name)) fs.unlinkSync(path.join(target, name));
    }
    if (!fs.readdirSync(target).length) fs.rmdirSync(target);
  }
}

export function syncBlog({root = blogDir, preview} = {}) {
  const vault = path.join(root, vaultName);
  if (!fs.existsSync(vault) && !preview) return; // Clean checkout uses committed public copies.
  const {notes, images} = scan(vault);
  const selected = preview && lookup(notes, preview.replace(/\.md$/i, '') + '.md');
  const published = path.join(root, 'published');
  const local = path.join(root, 'preview');
  const old = generated(published);
  const today = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Istanbul'}).format(new Date());
  const posts = new Map();
  const slugs = new Set(['tags', 'archive', 'authors', 'page']);
  for (const name of fs.readdirSync(root).filter(file => /\.mdx?$/i.test(file))) {
    const {data} = parse(path.join(root, name));
    slugs.add(data.slug || name.replace(/^\d{4}-\d\d-\d\d-/, '').replace(/\.mdx?$/i, ''));
  }
  for (const relative of notes) {
    const {data, body} = parse(path.join(vault, relative));
    const live = data.publish === true && (data.draft === undefined || data.draft === false);
    if (!live && relative !== selected) continue;
    const filename = path.posix.basename(relative).slice(0, -3);
    const slug = slugify(data.slug || filename);
    if (slugs.has(slug)) throw new Error('Aynı bağlantı zaten var, farklı bir slug seç: ' + slug);
    slugs.add(slug);
    const lang = data.lang || 'tr';
    if (!['tr', 'en'].includes(lang)) throw new Error('lang: tr veya en olmalı: ' + relative);
    const date = data.date || old.get(slug)?.date || today;
    posts.set(relative, {data, body, live, slug, filename, lang, date, tags: categories(relative, data.tags)});
  }
  // Only resolve against eligible notes. Preview-only metadata never enters a public copy.
  const bySlug = new Map([...posts.values()].map(post => [post.slug, post]));
  const translated = new Set();
  for (const post of posts.values()) {
    const {translationOf, topicLabels = {}} = post.data;
    if (translationOf === undefined) continue;
    const source = bySlug.get(translationOf);
    if (!source || source.data.translationOf !== undefined || source.lang === post.lang ||
        (post.live && !source.live) || translated.has(translationOf)) {
      throw new Error('Geçersiz veya tekrarlanan translationOf: ' + post.slug + ' → ' + translationOf);
    }
    translated.add(translationOf);
    post.date = post.data.date || source.date;
    post.tags = source.tags.map(({label, permalink}) => {
      const translatedLabel = topicLabels[permalink.slice(1)];
      return {label: typeof translatedLabel === 'string' && translatedLabel.trim() || label, permalink};
    });
    post.featured = source.data.featured;
  }
  const outputs = new Map();
  const previews = new Map();
  for (const [relative, {data, body, live, slug, filename, lang, date, tags, featured}] of posts) {
    const files = new Map();
    function image(name) {
      if (/^https?:\/\//i.test(name)) return name;
      const source = lookup(images, name, relative);
      const bytes = fs.readFileSync(path.join(vault, source));
      const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
      const asset = 'asset-' + hash + path.extname(source).toLowerCase();
      files.set(asset, bytes);
      return './' + asset;
    }
    function link(name) {
      const dest = lookup([...posts.keys()], name.replace(/\.md$/i, '') + '.md', relative);
      const target = posts.get(dest);
      if (live && !target.live) throw new Error('Yayında olmayan yazıya bağlantı: ' + name);
      return '/blog/' + target.slug;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date) throw new Error('Geçersiz tarih: ' + date);
    const content = transform(withoutComments(body, relative).trim(), image, link, lang);
    const meta = {
      generatedBy: marker, mdx: {format: 'md'}, title: data.title || filename, slug, date, lang,
      authors: ['ketket'], tags,
      ...(data.translationOf && {translationOf: data.translationOf}),
      description: data.description || excerpt(content),
      ...((data.featured ?? featured) === true && {featured: true}),
      ...(data.cover && {image: image(data.cover.replace(/^!?\[\[|\]\]$/g, '')), coverAlt: data.coverAlt || ''}),
      ...(!live && {draft: true, preview: true}),
    };
    const header = yaml.dump(meta, {lineWidth: -1, noRefs: true});
    files.set('index.md', Buffer.from('---\n' + header + '---\n\n<!-- truncate -->\n\n' + content + '\n'));
    (live ? outputs : previews).set(slug, files);
  }
  // Retire a promoted preview before its public route is added, even during normal sync.
  const previousPreviews = generated(local);
  if (!selected) {
    for (const slug of previousPreviews.keys()) {
      if (!outputs.has(slug)) previousPreviews.delete(slug);
    }
  }
  writeOutputs(local, previousPreviews, previews);
  writeOutputs(published, old, outputs);
  return selected ? posts.get(selected).slug : outputs.size;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const count = syncBlog();
  console.log(count === undefined ? 'Yerel kasa yok, yayın kopyaları korunuyor.' : 'Yayındaki Obsidian yazısı: ' + count);
}
