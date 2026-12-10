/**
 * Wiki senkronu — `npm start` / `npm run build` öncesinde otomatik çalışır.
 *
 * Proje listesi GitHub'daki kayıttan (ketketdatapacks/projects.json), içerik
 * Modrinth proje açıklamalarından gelir. Her proje için üretilenler:
 *
 *   docs/<proje>/index.md        Genel bakış sayfası (Modrinth açıklaması)
 *   docs/<proje>/_category_.json Sol menü kaydı (başlık, sıra)
 *   src/css/wiki-icons.generated.css  Sol menüdeki proje ikonları
 *
 * Bu dosyalar git'e girmez. Aynı klasördeki elle yazılmış sayfalar
 * (crafting.md, uninstall.md…) olduğu gibi kalır ve projenin alt sayfaları olur.
 *
 * Ağ hatasında daha önce üretilmiş dosyalar varsa onlarla devam edilir;
 * yoksa (ör. Netlify'da temiz kurulum) derleme durdurulur.
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  fetchModrinthProjects,
  loadRegistry,
  matchRegistryEntry,
} from '../src/data/minecraftProjects.mjs';

const SITE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS_DIR = path.join(SITE_DIR, 'docs');
const ICON_CSS_FILE = path.join(SITE_DIR, 'src', 'css', 'wiki-icons.generated.css');
const WIKI_BASE_PATH = '/minecraft/wiki/'; // docusaurus.config.js → docs.routeBasePath
const GENERATED_MARKER = 'sync-wiki';

const log = (msg) => console.log(`[sync-wiki] ${msg}`);

/**
 * Modrinth açıklamasını wiki sayfasına uyarlar:
 * - En baştaki başlık atılır (sayfa başlığı front matter'dan gelir)
 * - "EXTERNAL LINKS" bölümü (PlanetMC / GitHub / bağış banner'ları) çıkarılır
 * - ketket.dev'e geri dönen satırlar çıkarılır (wiki zaten kendisi)
 * - Kalan H1'ler H2'ye indirilir (sayfa içi "İçindekiler" için)
 */
function transformBody(body, projectKey) {
  const lines = (body || '').replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let inFence = false;
  let skippingSection = false;
  let seenContent = false;

  for (const line of lines) {
    const trimmed = line.trim();
    const isFence = /^(```|~~~)/.test(trimmed) && !/^```.*```/.test(trimmed);
    if (isFence) inFence = !inFence;
    const heading = !inFence && !isFence ? /^(#{1,6})\s+(.*)$/.exec(trimmed) : null;

    if (skippingSection) {
      if (heading || /^<details/i.test(trimmed)) {
        skippingSection = false;
      } else {
        continue;
      }
    }
    if (heading && /external\s+links/i.test(heading[2])) {
      skippingSection = true;
      continue;
    }
    if (!inFence && /ketket\.dev/i.test(line)) {
      log(`  ${projectKey}: removed self-link line: ${trimmed.slice(0, 90)}`);
      continue;
    }
    if (!seenContent) {
      if (trimmed === '') continue;
      seenContent = true;
      if (heading) continue;
    }
    if (heading && heading[1] === '#') {
      out.push(line.replace(/^(\s*)#(\s+)/, '$1##$2'));
      continue;
    }
    out.push(line);
  }

  return `${out.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

function frontMatter(fields) {
  const lines = Object.entries(fields)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}: ${value === null ? 'null' : JSON.stringify(value)}`);
  return `---\n${lines.join('\n')}\n---\n`;
}

function coverImage(project) {
  const gallery = project.gallery || [];
  const item = gallery.find((g) => g.featured) || gallery[0];
  return item ? item.url || item.raw_url : undefined;
}

function iconCss(projects) {
  const withIcon = projects.filter((p) => p.iconUrl);
  const linkSelector = (p) => `.menu__link[href="${WIKI_BASE_PATH}${p.key}/"]`;
  const all = withIcon.map(linkSelector);
  return [
    '/* scripts/sync-wiki.mjs tarafından üretilir — elle düzenleme. */',
    `${all.join(',\n')} {`,
    '  display: flex;',
    '  align-items: center;',
    '  gap: 0.6rem;',
    '}',
    '',
    `${all.map((s) => `${s}::before`).join(',\n')} {`,
    "  content: '';",
    '  flex-shrink: 0;',
    '  width: 24px;',
    '  height: 24px;',
    '  border-radius: 6px;',
    '  background: var(--wiki-project-icon) center / cover no-repeat;',
    '}',
    '',
    ...withIcon.map((p) => `${linkSelector(p)} { --wiki-project-icon: url(${JSON.stringify(p.iconUrl)}); }`),
    '',
  ].join('\n');
}

async function removeStaleProjects(activeKeys) {
  for (const entry of await readdir(DOCS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory() || activeKeys.has(entry.name)) continue;
    const dir = path.join(DOCS_DIR, entry.name);
    const categoryFile = path.join(dir, '_category_.json');
    if (!existsSync(categoryFile)) continue;
    const category = JSON.parse(await readFile(categoryFile, 'utf8'));
    if (category.customProps?.generatedBy !== GENERATED_MARKER) continue;

    await rm(categoryFile);
    await rm(path.join(dir, 'index.md'), { force: true });
    if ((await readdir(dir)).length === 0) await rm(dir, { recursive: true });
    log(`removed stale project: ${entry.name}`);
  }
}

async function sync() {
  const registry = await loadRegistry();
  const modrinthProjects = await fetchModrinthProjects(registry.map((e) => e.modrinthId));

  const projects = modrinthProjects
    .map((mr) => ({ mr, entry: matchRegistryEntry(registry, mr) }))
    .filter(({ mr, entry }) => {
      if (!entry) log(`skipped Modrinth project without registry entry: ${mr.slug}`);
      return Boolean(entry);
    })
    .sort((a, b) => (b.mr.downloads || 0) - (a.mr.downloads || 0))
    .map(({ mr, entry }) => ({
      key: entry.key,
      title: mr.title || entry.name,
      description: mr.description,
      iconUrl: mr.icon_url || null,
      cover: coverImage(mr),
      body: mr.body,
    }));

  for (const [index, project] of projects.entries()) {
    const dir = path.join(DOCS_DIR, project.key);
    await mkdir(dir, { recursive: true });

    const category = {
      label: project.title,
      position: index + 1,
      collapsed: true,
      customProps: { generatedBy: GENERATED_MARKER },
    };
    await writeFile(path.join(dir, '_category_.json'), `${JSON.stringify(category, null, 2)}\n`);

    const page =
      frontMatter({
        title: project.title,
        description: project.description,
        image: project.cover,
        // Modrinth açıklamaları ham HTML içerir (<details>, <img>, <iframe>): MDX yerine CommonMark + HTML
        mdx: { format: 'md' },
        custom_edit_url: null,
      }) +
      '\n' +
      transformBody(project.body, project.key);
    await writeFile(path.join(dir, 'index.md'), page);
  }

  await writeFile(ICON_CSS_FILE, iconCss(projects));
  await removeStaleProjects(new Set(projects.map((p) => p.key)));
  log(`synced ${projects.length} projects from Modrinth`);
}

try {
  await sync();
} catch (error) {
  const hasPreviousOutput = existsSync(ICON_CSS_FILE);
  if (hasPreviousOutput) {
    log(`WARNING: sync failed (${error.message}); continuing with previously generated wiki files.`);
  } else {
    console.error(`[sync-wiki] ERROR: could not load wiki content: ${error.message}`);
    process.exit(1);
  }
}
