import React from 'react';
import Link from '@docusaurus/Link';
import {PageMetadata} from '@docusaurus/theme-common';
import Layout from '@theme/Layout';
import {formatDate} from '@site/src/components/Blog';
import {useBlogLanguage} from '@site/src/components/Blog/language';
import {BlogHeader} from '../BlogListPage';
import styles from '../BlogListPage/styles.module.css';

export default function BlogArchivePage({archive}) {
  const {preferred} = useBlogLanguage();
  const title = preferred === 'tr' ? 'Arşiv' : 'Archive';
  const years = new Map();
  for (const {metadata} of archive.blogPosts) {
    if (metadata.frontMatter.translationOf) continue;
    const year = metadata.date.slice(0, 4);
    if (!years.has(year)) years.set(year, []);
    years.get(year).push(metadata.editions.find(item => item.lang === preferred) || metadata.editions[0]);
  }
  return (
    <Layout>
      <PageMetadata title={title} />
      <BlogHeader title={title} tr={preferred === 'tr'} />
      <main className={'container ' + styles.directory}>
        {[...years].map(([year, posts]) => (
          <section key={year} className={styles.year}>
            <h2>{year}</h2>
            <div>{posts.map(({title, date, permalink, lang}) => (
              <Link key={permalink} to={permalink} lang={lang}>
                <time dateTime={date}>{formatDate(date, lang)}</time>
                {title}
              </Link>
            ))}</div>
          </section>
        ))}
      </main>
    </Layout>
  );
}
