/**
 * Minecraft projelerinin ortak veri katmanı.
 * Hem tarayıcı (/minecraft sayfası) hem Node (scripts/sync-wiki.mjs) kullanır;
 * bu yüzden .mjs ve dış bağımlılıksız.
 *
 * Merkez GitHub: proje listesi, repo adresleri ve platform kimlikleri
 * Ketket-s-Datapacks/ketketdatapacks reposundaki projects.json'dan okunur.
 * Yeni bir paket oraya eklendiğinde sitede de kendiliğinden görünür.
 *
 * - Başlık, açıklama, görseller, wiki metni, Modrinth indirmeleri → Modrinth API
 * - CurseForge indirmeleri ve sayfa linkleri → cfwidget (anahtarsız CurseForge aynası)
 */

export const GITHUB_ORG = 'Ketket-s-Datapacks';
export const GITHUB_ORG_REPOS_URL = `https://github.com/orgs/${GITHUB_ORG}/repositories`;

const REGISTRY_URL = `https://raw.githubusercontent.com/${GITHUB_ORG}/ketketdatapacks/HEAD/projects.json`;
const MODRINTH_API = 'https://api.modrinth.com/v2';
const MODRINTH_USER = 'efeketket';
const CFWIDGET_API = 'https://api.cfwidget.com';

/**
 * Canlı çekilemeyen diğer platformlardaki indirmeler için sabit ek sayı.
 * Sayfadaki toplam = Modrinth (canlı) + CurseForge (canlı) + bu sayı.
 */
export const OTHER_PLATFORM_DOWNLOADS = 213000;

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`${res.status} ${url}`);
  }
  return res.json();
}

function repoUrl(org, repository) {
  return repository.includes('/')
    ? `https://github.com/${repository}`
    : `https://github.com/${org}/${repository}`;
}

/**
 * GitHub'daki proje kaydını okur.
 * Dönen her kayıt: { key, name, modrinthId, githubUrl, curseforgeIds }
 * key, kayıttaki proje anahtarıdır (ör. 'furnicraft') — wiki klasör adı olarak da kullanılır.
 */
export async function loadRegistry() {
  const registry = await fetchJson(REGISTRY_URL);
  const org = registry.organization || GITHUB_ORG;
  const prefix = registry.repository_prefix || '';
  return Object.entries(registry.projects || {})
    .filter(([, p]) => p && p.publish && p.publish.modrinth)
    .map(([key, p]) => ({
      key,
      name: p.name,
      modrinthId: p.publish.modrinth,
      githubUrl: repoUrl(org, p.repository || prefix + key),
      // Datapack sayfası önce: CurseForge ikonu ona bağlanır, mod sayfasının indirmeleri toplama eklenir
      curseforgeIds: [p.publish.curseforge, p.mod && p.mod.curseforge].filter(Boolean),
    }));
}

/** Modrinth'ten tam proje nesnelerini (body dahil) kimlik listesiyle çeker. */
export async function fetchModrinthProjects(ids) {
  const param = encodeURIComponent(JSON.stringify(ids));
  return fetchJson(`${MODRINTH_API}/projects?ids=${param}`);
}

/** Kayıttaki girdiyi Modrinth nesnesiyle eşleştirmek için (kimlik veya slug). */
export function matchRegistryEntry(entries, modrinthProject) {
  return entries.find(
    (e) => e.modrinthId === modrinthProject.id || e.modrinthId === modrinthProject.slug,
  ) || null;
}

function pickCover(gallery) {
  if (!gallery || gallery.length === 0) return null;
  const item = gallery.find((g) => g.featured) || gallery[0];
  return item.url || item.raw_url || null;
}

function normalize(mr, entry) {
  return {
    id: mr.id,
    title: mr.title || (entry && entry.name),
    description: mr.description,
    iconUrl: mr.icon_url || null,
    coverUrl: pickCover(mr.gallery),
    updated: mr.updated,
    modrinthUrl: `https://modrinth.com/${mr.project_type || 'mod'}/${mr.slug}`,
    modrinthDownloads: mr.downloads || 0,
    githubUrl: (entry && entry.githubUrl) || mr.source_url || GITHUB_ORG_REPOS_URL,
    curseforgeIds: (entry && entry.curseforgeIds) || [],
  };
}

/**
 * /minecraft sayfası için projeleri yükler.
 * projects.json okunamazsa Modrinth kullanıcı projelerine düşülür (CurseForge'suz).
 */
export async function loadMinecraftProjects() {
  let entries = null;
  try {
    entries = await loadRegistry();
  } catch (error) {
    console.warn('GitHub project registry unavailable, falling back to Modrinth:', error);
  }

  if (entries && entries.length > 0) {
    const modrinthProjects = await fetchModrinthProjects(entries.map((e) => e.modrinthId));
    return modrinthProjects.map((mr) => normalize(mr, matchRegistryEntry(entries, mr)));
  }

  const modrinthProjects = await fetchJson(`${MODRINTH_API}/user/${MODRINTH_USER}/projects`);
  return modrinthProjects.map((mr) => normalize(mr, null));
}

async function fetchCurseforgeProject(id) {
  try {
    const data = await fetchJson(`${CFWIDGET_API}/${id}`);
    // cfwidget henüz önbelleğe almadığı projeler için 202 + hata mesajı döner
    if (!data || !data.downloads) return null;
    return {
      downloads: data.downloads.total || 0,
      url: (data.urls && data.urls.curseforge) || null,
    };
  } catch (error) {
    return null;
  }
}

/**
 * Her proje için CurseForge indirmelerini (datapack + varsa mod sayfası) toplar.
 * Dönen nesne: { [projectId]: { downloads, url } }
 */
export async function loadCurseforgeStats(projects) {
  const allIds = [...new Set(projects.flatMap((p) => p.curseforgeIds))];
  const results = new Map(
    await Promise.all(allIds.map(async (id) => [id, await fetchCurseforgeProject(id)])),
  );

  const stats = {};
  projects.forEach((project) => {
    const found = project.curseforgeIds.map((id) => results.get(id)).filter(Boolean);
    if (found.length === 0) return;
    const withUrl = found.find((r) => r.url);
    stats[project.id] = {
      downloads: found.reduce((sum, r) => sum + r.downloads, 0),
      url: withUrl ? withUrl.url : null,
    };
  });
  return stats;
}
