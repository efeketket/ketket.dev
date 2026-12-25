// Keep both post routes and feeds. Group by original slug for browsing and recommendations.
function language(metadata) {
  return metadata.frontMatter.lang || 'en';
}

function edition(metadata) {
  return {
    title: metadata.title, permalink: metadata.permalink, date: metadata.date,
    lang: language(metadata), draft: !!metadata.frontMatter.draft,
  };
}

async function processBlogPosts({blogPosts}) {
  const groups = new Map();
  for (const {metadata} of blogPosts) {
    const fm = metadata.frontMatter;
    if (fm.draft && !fm.preview) metadata.unlisted = true;
    if (metadata.unlisted) continue;
    const key = fm.translationOf || fm.slug || metadata.permalink;
    if (!groups.has(key)) groups.set(key, []);
    const group = groups.get(key);
    if (fm.translationOf) group.push(metadata);
    else group.unshift(metadata);
  }
  for (const group of groups.values()) {
    const [original] = group;
    if (original.frontMatter.translationOf || new Set(group.map(language)).size !== group.length) {
      throw new Error('Geçersiz blog çevirisi: ' + original.permalink);
    }
    const topics = new Set(original.tags.map(tag => tag.permalink));
    const editions = group.map(edition);
    for (const metadata of group) {
      metadata.editions = editions;
      metadata.related = [...groups.values()]
        .filter(other => other !== group)
        .map(other => other.find(post => !post.frontMatter.draft && language(post) === language(metadata))
          || other.find(post => !post.frontMatter.draft))
        .filter(Boolean)
        .map(post => ({...edition(post), score: post.tags.filter(tag => topics.has(tag.permalink)).length}))
        .filter(post => post.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 2);
    }
  }
  return blogPosts;
}

// Docusaurus counts URLs on tag and author directories. Count each story once there.
function blogDirectory() {
  return {
    name: 'blog-directory',
    allContentLoaded({allContent, actions}) {
      const {blogPosts} = allContent['docusaurus-plugin-content-blog'].default;
      const topics = new Map();
      const authors = new Map();
      for (const {metadata} of blogPosts) {
        if (metadata.unlisted) continue;
        const original = !metadata.frontMatter.translationOf;
        for (const {permalink, label} of metadata.tags) {
          const topic = topics.get(permalink) || {permalink, count: 0, labels: {}};
          if (original) topic.count++;
          topic.labels[language(metadata)] = label;
          topics.set(permalink, topic);
        }
        if (original) {
          for (const {key} of metadata.authors) authors.set(key, (authors.get(key) || 0) + 1);
        }
      }
      actions.setGlobalData({topics: [...topics.values()], authors: Object.fromEntries(authors)});
    },
  };
}

module.exports = {processBlogPosts, blogDirectory};
