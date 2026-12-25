import React, {useState} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import {PageMetadata, HtmlClassNameProvider, ThemeClassNames} from '@docusaurus/theme-common';
import Layout from '@theme/Layout';
import SearchMetadata from '@theme/SearchMetadata';
import BlogListPageStructuredData from '@theme/BlogListPage/StructuredData';
import AuthorCard from '@site/src/components/AuthorCard';
import {Tags, Icon, formatDate, readTime} from '@site/src/components/Blog';
import {rememberLanguage, useBlogLanguage, useTopics} from '@site/src/components/Blog/language';
import styles from './styles.module.css';

function PostCard({content, featured}) {
  const {metadata, frontMatter, assets} = content;
  const image = assets.image || frontMatter.image;
  const lang = frontMatter.lang || 'en';
  return (
    <article lang={lang} className={clsx(styles.postCard, featured && styles.featured, image && styles.hasImage)}>
      {image && <div className={styles.postImage}><img src={image} alt="" loading="lazy" /></div>}
      <div className={styles.postBody}>
        <div className={styles.postMeta}>
          <time dateTime={metadata.date}>{formatDate(metadata.date, lang)}</time>
          {metadata.readingTime != null && <><span>·</span>{readTime(metadata.readingTime, lang)}</>}
          <span className={styles.editions}>
            {metadata.editions.map(version => version.lang === lang
              ? <span key={lang} className={styles.lang}>{lang.toUpperCase()}</span>
              : <Link key={version.lang} to={version.permalink} lang={version.lang} hrefLang={version.lang}
                  aria-label={version.title} onClick={() => rememberLanguage(version.lang)}>
                  {version.lang.toUpperCase()}
                </Link>)}
          </span>
          {frontMatter.draft && <span>{lang === 'tr' ? 'Taslak' : 'Draft'}</span>}
        </div>
        <h2 className={styles.postTitle}>
          <Link to={metadata.permalink} className={styles.postLink}>{metadata.title}</Link>
        </h2>
        {metadata.description && <p className={styles.postDescription}>{metadata.description}</p>}
        <Tags tags={metadata.tags} styles={styles} />
      </div>
    </article>
  );
}

export function BlogHeader({title, description, back = true, tr = false}) {
  return (
    <header className={styles.hero}>
      <div className="container">
        {back ? <Link to="/blog" className={styles.back}><Icon name="back" />{tr ? 'Blog’a dön' : 'Back to blog'}</Link>
          : <span className={styles.eyebrow}>Blog</span>}
        <h1 className={styles.heroTitle}>{title}</h1>
        {description && <p className={styles.heroSubtitle}>{description}</p>}
      </div>
    </header>
  );
}

function normalize(value) {
  return value.toLowerCase().replaceAll('ı', 'i').normalize('NFD').replace(/\p{M}/gu, '');
}

function PostList({items, language: {filter, preferred, choose}}) {
  const [query, setQuery] = useState('');
  const search = normalize(query.trim());
  const stories = new Map();
  for (const {content} of items) {
    const lang = content.frontMatter.lang || 'en';
    if (filter && filter !== lang) continue;
    const {title, description, tags, editions} = content.metadata;
    if (search && !normalize([title, description, ...tags.map(t => t.label)].join(' ')).includes(search)) continue;
    const key = editions[0].permalink;
    if (!stories.has(key) || lang === preferred) stories.set(key, content);
  }
  const filtered = [...stories.values()].sort((a, b) => Number(!!b.frontMatter.featured) - Number(!!a.frontMatter.featured));
  const tr = preferred === 'tr';
  const placeholder = tr ? 'Yazılarda ve konularda ara' : 'Search posts and topics';

  return (
    <main>
      <div className={styles.controls}>
        <label className={styles.search}>
          <Icon name="search" size={19} />
          <input type="search" value={query} onChange={event => setQuery(event.target.value)}
            placeholder={placeholder} aria-label={placeholder} />
        </label>
        <div role="group" aria-label={tr ? 'Dil' : 'Language'} className={styles.languages}>
          {['', 'tr', 'en'].map(lang => (
            <button key={lang} type="button" aria-pressed={filter === lang} onClick={() => choose(lang)}>
              {lang.toUpperCase() || (tr ? 'Tümü' : 'All')}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.posts} aria-live="polite">
        {filtered.map((content, index) => (
          <PostCard key={content.metadata.permalink} content={content} featured={index === 0} />
        ))}
        {!filtered.length && <div className={styles.empty}>
          {tr ? 'Yazı bulunamadı.' : 'No matching posts.'}
          <button type="button" onClick={() => {choose(''); setQuery('');}}>
            {tr ? 'Filtreleri temizle' : 'Reset filters'}
          </button>
        </div>}
      </div>
    </main>
  );
}

export default function BlogListPage(props) {
  const {metadata, tag, items, author} = props;
  const language = useBlogLanguage();
  const tr = language.preferred === 'tr';
  const topics = useTopics(language.preferred).sort((a,b) => b.count - a.count || a.label.localeCompare(b.label, language.preferred));
  const title = tag ? topics.find(item => item.permalink === tag.permalink)?.label || tag.label
    : author?.name || (tr ? 'Notlar ve Rehberler' : metadata.blogTitle);
  const description = tag ? tag.description : author?.description ||
    (tr ? 'Günlüğümden hikâyeleri, yazılım notlarımı ve ürün geliştirirken öğrendiklerimi burada paylaşıyorum.' : metadata.blogDescription);
  const classes = ThemeClassNames.page;
  return (
    <HtmlClassNameProvider className={clsx(ThemeClassNames.wrapper.blogPages,
      tag ? classes.blogTagPostListPage : classes.blogListPage)}>
      <PageMetadata title={title} description={description} />
      <SearchMetadata tag={tag ? 'blog_tags_posts' : 'blog_posts_list'} />
      {!tag && !author && <BlogListPageStructuredData {...props} items={items.filter(({content}) => !content.frontMatter.translationOf)} />}
      <Layout>
        <BlogHeader title={title} description={description} back={!!tag || !!author} tr={tr} />
        <div className={clsx('container', styles.layout)}>
          <PostList key={tag?.permalink || 'blog'} items={items} language={language} />
          <div className={styles.aside}>
            <AuthorCard variant="full" lang={language.preferred} />
            <section className={styles.sideBlock}>
              {!tag && <>
                <h3 className={styles.sideTitle}>{tr ? 'Konular' : 'Topics'}</h3>
                <Tags tags={topics} styles={styles} />
              </>}
              <div className={styles.sideLinks}>
                <Link to="/blog/tags">{tr ? 'Tüm konular' : 'All topics'}</Link>
                <Link to="/blog/archive">{tr ? 'Arşiv' : 'Archive'}</Link>
                <a href="/blog/rss.xml">RSS</a>
              </div>
            </section>
          </div>
        </div>
      </Layout>
    </HtmlClassNameProvider>
  );
}
