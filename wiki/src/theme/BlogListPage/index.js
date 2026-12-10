/**
 * Blog liste sayfası (Docusaurus'un BlogListPage bileşeninin yerine).
 * Düzen: başlık alanı + yazı kartları; yan sütunda yazar kartı ve konular.
 * Yazılar blog/*.md dosyalarından gelir; yazar bilgisi blog/authors.json'dan.
 */
import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { PageMetadata, HtmlClassNameProvider, ThemeClassNames } from '@docusaurus/theme-common';
import Layout from '@theme/Layout';
import SearchMetadata from '@theme/SearchMetadata';
import BlogListPaginator from '@theme/BlogListPaginator';
import BlogListPageStructuredData from '@theme/BlogListPage/StructuredData';
import AuthorCard from '@site/src/components/AuthorCard';
import styles from './styles.module.css';

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function PostCard({ content, featured }) {
  const { metadata, frontMatter, assets } = content;
  const image = assets.image || frontMatter.image;

  return (
    <article className={clsx(styles.postCard, featured && styles.featured, image && styles.hasImage)}>
      {image && (
        <div className={styles.postImage}>
          <img src={image} alt="" loading="lazy" />
        </div>
      )}
      <div className={styles.postBody}>
        <div className={styles.postMeta}>
          <time dateTime={metadata.date}>{formatDate(metadata.date)}</time>
          {metadata.readingTime !== undefined && (
            <>
              <span aria-hidden="true">·</span>
              <span>{Math.max(1, Math.ceil(metadata.readingTime))} min read</span>
            </>
          )}
        </div>
        <h2 className={styles.postTitle}>
          <Link to={metadata.permalink} className={styles.postLink}>
            {metadata.title}
          </Link>
        </h2>
        {metadata.description && <p className={styles.postDescription}>{metadata.description}</p>}
        {metadata.tags.length > 0 && (
          <ul className={styles.tagList}>
            {metadata.tags.map((tag) => (
              <li key={tag.permalink}>
                <Link to={tag.permalink} className={styles.tag}>
                  {tag.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

function Topics({ items }) {
  const tags = new Map();
  items.forEach(({ content }) => {
    content.metadata.tags.forEach((tag) => {
      const entry = tags.get(tag.permalink) || { ...tag, count: 0 };
      entry.count += 1;
      tags.set(tag.permalink, entry);
    });
  });
  const sorted = [...tags.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  if (sorted.length === 0) return null;

  return (
    <section className={styles.sideBlock}>
      <h3 className={styles.sideTitle}>Topics</h3>
      <ul className={styles.tagList}>
        {sorted.map((tag) => (
          <li key={tag.permalink}>
            <Link to={tag.permalink} className={styles.tag}>
              {tag.label}
              <span className={styles.tagCount}>{tag.count}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className={styles.sideLinks}>
        <Link to="/blog/tags">All topics</Link>
        <Link to="/blog/archive">Archive</Link>
        <a href="/blog/rss.xml">RSS</a>
      </div>
    </section>
  );
}

export default function BlogListPage(props) {
  const { metadata, items } = props;
  const { siteConfig } = useDocusaurusContext();
  const isFirstPage = metadata.page === 1;

  return (
    <HtmlClassNameProvider
      className={clsx(ThemeClassNames.wrapper.blogPages, ThemeClassNames.page.blogListPage)}>
      <PageMetadata
        title={metadata.permalink === '/' ? siteConfig.title : metadata.blogTitle}
        description={metadata.blogDescription}
      />
      <SearchMetadata tag="blog_posts_list" />
      <BlogListPageStructuredData {...props} />
      <Layout>
        <header className={styles.hero}>
          <div className="container">
            <span className={styles.eyebrow}>Blog</span>
            <h1 className={styles.heroTitle}>{metadata.blogTitle}</h1>
            <p className={styles.heroSubtitle}>{metadata.blogDescription}</p>
          </div>
        </header>

        <div className={clsx('container', styles.layout)}>
          <main className={styles.posts}>
            {items.length === 0 ? (
              <p className={styles.empty}>No posts yet — stay tuned.</p>
            ) : (
              items.map(({ content }, index) => (
                <PostCard
                  key={content.metadata.permalink}
                  content={content}
                  featured={isFirstPage && index === 0}
                />
              ))
            )}
            <BlogListPaginator metadata={metadata} />
          </main>

          <div className={styles.aside}>
            <AuthorCard variant="full" />
            <Topics items={items} />
          </div>
        </div>
      </Layout>
    </HtmlClassNameProvider>
  );
}
