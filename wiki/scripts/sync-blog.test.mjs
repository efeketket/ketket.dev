import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {tmpdir} from 'node:os';
import {syncBlog, vaultName} from './sync-blog.mjs';
import editions from './blog-editions.cjs';

function fixture(t) {
  const root = fs.mkdtempSync(path.join(tmpdir(), 'ketket-blog-test-'));
  const vault = path.join(root, vaultName);
  t.after(() => fs.rmSync(root, {recursive: true, force: true}));
  function save(name, content) {
    const dest = path.join(vault, name);
    fs.mkdirSync(path.dirname(dest), {recursive: true});
    fs.writeFileSync(dest, content);
  }
  function post(slug) {
    return fs.readFileSync(path.join(root, 'published', slug, 'index.md'), 'utf8');
  }
  return {root, vault, save, post};
}

const live = '---\npublish: true\n---\n';

test('a preview is private, publication inherits topics and date and can be undone', t => {
  const {root, save, post} = fixture(t);
  const translation = '---\npublish: false\nlang: en\ntranslationOf: ornek\ntopicLabels:\n  yazilim: Software\n---\nHello';
  save('Yazılım/Örnek.md', '---\npublish: true\ndate: 2024-03-01\n---\nSelam');
  save('Example.md', translation);
  assert.equal(syncBlog({root, preview: 'Example'}), 'example');
  assert.doesNotMatch(post('ornek'), /example|Software|Hello/i);
  assert.throws(() => post('example'), /ENOENT/);
  const local = fs.readFileSync(path.join(root, 'preview/example/index.md'), 'utf8');
  assert.match(local, /draft: true/);
  assert.match(local, /translationOf: ornek/);
  syncBlog({root});
  assert.ok(fs.existsSync(path.join(root, 'preview/example/index.md')));
  save('Example.md', translation.replace('false', 'true'));
  assert.equal(syncBlog({root}), 2);
  assert.ok(!fs.existsSync(path.join(root, 'preview/example/index.md')));
  assert.match(post('example'), /date: '2024-03-01'/);
  assert.match(post('example'), /label: Software\n\s+permalink: \/yazilim/);
  assert.match(post('example'), /translationOf: ornek/);
  assert.doesNotMatch(post('example'), /draft: true/);
  save('Example.md', translation);
  assert.equal(syncBlog({root}), 1);
  assert.throws(() => post('example'), /ENOENT/);
});

test('invalid, same-language and duplicate translations fail before writing', t => {
  const {root, save} = fixture(t);
  const translation = '---\npublish: true\nlang: en\ntranslationOf: kaynak\n---\nEnglish';
  save('One.md', translation);
  assert.throws(() => syncBlog({root}), /translationOf/);
  save('Kaynak.md', 'Gizli');
  assert.throws(() => syncBlog({root, preview: 'Kaynak'}), /translationOf/);
  save('Kaynak.md', live + 'Selam');
  save('One.md', translation.replace('lang: en', 'lang: tr'));
  assert.throws(() => syncBlog({root}), /translationOf/);
  save('One.md', translation);
  save('Two.md', translation);
  assert.throws(() => syncBlog({root}), /translationOf/);
  assert.ok(!fs.existsSync(path.join(root, 'published')));
});

test('editions share one topic count, recommendations exclude siblings and prefer the same language', async () => {
  function article(slug, translationOf, preview = false) {
    const lang = translationOf ? 'en' : 'tr';
    return {metadata: {
      title: slug, permalink: '/blog/' + slug, authors: [{key: 'ketket'}],
      tags: [{permalink: '/blog/tags/yazilim', label: lang === 'en' ? 'Software' : 'Yazılım'}],
      frontMatter: {slug, lang, translationOf, draft: preview, preview},
    }};
  }
  const blogPosts = [article('one', 'bir'), article('bir'), article('iki'), article('two', 'iki'),
    article('uc'), article('three', 'uc', true)];
  await editions.processBlogPosts({blogPosts});
  assert.deepEqual(blogPosts[0].metadata.editions.map(e => e.lang), ['tr', 'en']);
  assert.deepEqual(blogPosts[0].metadata.related.map(e => e.title), ['two', 'uc']);
  assert.deepEqual(blogPosts[1].metadata.related.map(e => e.title), ['iki', 'uc']);
  let directory;
  editions.blogDirectory().allContentLoaded({
    allContent: {'docusaurus-plugin-content-blog': {default: {blogPosts}}},
    actions: {setGlobalData(data) { directory = data; }},
  });
  assert.equal(directory.authors.ketket, 3);
  assert.equal(directory.topics[0].count, 3);
  assert.deepEqual(directory.topics[0].labels, {tr: 'Yazılım', en: 'Software'});
});

test('only explicit publications are exported, preview stays separate', t => {
  const {root, save} = fixture(t);
  save('Günlük/Not.md', 'kişisel');
  save('Alıntı.md', '---\npublish: "true"\n---\nözel');
  save('Taslak.md', '---\npublish: true\ndraft: true\n---\ntaslak');
  for (const dir of ['_Taslaklar', '_Özel', '.obsidian', 'Günlük/_Özel', '_Görseller']) {
    save(dir + '/Yasak.md', live + 'gizli');
  }
  assert.equal(syncBlog({root}), 0);
  assert.equal(syncBlog({root, preview: 'Not'}), 'not');
  assert.ok(!fs.existsSync(path.join(root, 'published')));
  assert.match(fs.readFileSync(path.join(root, 'preview/not/index.md'), 'utf8'), /draft: true/);
  assert.throws(() => syncBlog({root, preview: '_Özel/Yasak'}));
});

test('filename, folders, first paragraph, custom fields and stable URL/date', t => {
  const {root, vault, save, post} = fixture(t);
  const name = 'Yazılım, Girişimcilik/Çalışma Günlüğü.md';
  save(name, '---\npublish: true\nfeatured: true\nlang: en\nsecret: private\ntags: [Yazılım]\n---\n## Bölüm\n\nİlk **paragraf**.');
  assert.equal(syncBlog({root}), 1);
  const output = post('calisma-gunlugu');
  assert.match(output, /title: Çalışma Günlüğü/);
  assert.match(output, /description: İlk paragraf\./);
  assert.match(output, /lang: en/);
  assert.match(output, /featured: true/);
  assert.doesNotMatch(output, /private/);
  assert.equal(output.match(/label: Yazılım/g).length, 1);
  assert.match(output, /permalink: \/girisimcilik/);
  fs.renameSync(path.join(vault, name), path.join(vault, 'Çalışma Günlüğü.md'));
  syncBlog({root});
  assert.equal(post('calisma-gunlugu').match(/^date: .+$/m)[0], output.match(/^date: .+$/m)[0]);
  assert.doesNotMatch(post('calisma-gunlugu'), /girisimcilik/);
});

test('links, inline images, cover, note, tip, mark and code', t => {
  const {root, save, post} = fixture(t);
  save('_Görseller/kapak.jpg', 'image');
  save('_Görseller/başka.jpg', 'unused');
  save('Deneme.md', live + 'Merhaba');
  save('Günlük/Yazı.md', [
    '---', 'publish: true', 'cover: kapak.jpg', '---', '',
    '[[Deneme|Oku]] ==vurgulu==', '', '![[kapak.jpg]]', '', '> [!NOTE]', '> [[Deneme]]',
    '', '> [!TIP] Fikir', '> Bir fikir.', '', '~~~js', '[[yok]]', '~~~',
    '', String.fromCharCode(96) + '[[kod]]' + String.fromCharCode(96),
  ].join('\n'));
  syncBlog({root});
  const output = post('yazi');
  assert.match(output, /\[Oku\]\(\/blog\/deneme\) <mark>vurgulu<\/mark>/);
  assert.match(output, /:::note\[Not\]\n\n\[Deneme\]\(\/blog\/deneme\)/);
  assert.match(output, /:::tip\[Fikir\]/);
  assert.match(output, /image: \.\/asset-\w+.jpg/);
  assert.match(output, /!\[kapak.jpg\]\(\.\/asset-\w+.jpg\)/);
  assert.equal(fs.readdirSync(path.join(root, 'published/yazi')).length, 2);
  assert.ok(output.includes('[[yok]]') && output.includes('[[kod]]'));
});

test('Obsidian comments stay private even across paragraphs and code is preserved', t => {
  const {root, save, post} = fixture(t);
  save('Yorum.md', live + 'Bir %%özel\n\n[[taslak]]%% yazı\n\n~~~\n%%kod%%\n~~~');
  syncBlog({root});
  assert.doesNotMatch(post('yorum'), /özel|taslak/);
  assert.match(post('yorum'), /%%kod%%/);
  save('Yorum.md', live + '%%Kapanmamış');
  assert.throws(() => syncBlog({root}), /Kapanmamış/);
});

test('rejects duplicate slugs, private attachments and unpublished links before writing', t => {
  const {root, save} = fixture(t);
  save('Deneme.md', live);
  save('Kategori/Deneme.md', live);
  assert.throws(() => syncBlog({root}), /slug/);
  save('Kategori/Deneme.md', 'not');
  save('_Özel/kişisel.jpg', 'private');
  save('Diğer.md', live + '![[../_Özel/kişisel.jpg]]');
  assert.throws(() => syncBlog({root}), /Dosya/);
  save('Diğer.md', live + '[[Gizli]]');
  save('Gizli.md', 'private');
  assert.throws(() => syncBlog({root}), /Dosya/);
  assert.ok(!fs.existsSync(path.join(root, 'published')));
});

test('unpublishing removes generated files, clean checkout and other files survive', t => {
  const {root, vault, save, post} = fixture(t);
  save('Yazı.md', live + 'Yazı');
  syncBlog({root});
  fs.renameSync(vault, vault + '-offline');
  syncBlog({root});
  assert.match(post('yazi'), /Yazı/);
  fs.renameSync(vault + '-offline', vault);
  const extra = path.join(root, 'published/yazi/extra.txt');
  fs.writeFileSync(extra, 'other');
  save('Yazı.md', 'private');
  syncBlog({root});
  assert.throws(() => post('yazi'), /ENOENT/);
  assert.ok(fs.existsSync(extra));
});
