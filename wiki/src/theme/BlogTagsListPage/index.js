import React from 'react';
import {PageMetadata} from '@docusaurus/theme-common';
import Layout from '@theme/Layout';
import {Tags} from '@site/src/components/Blog';
import {useBlogLanguage, useTopics} from '@site/src/components/Blog/language';
import {BlogHeader} from '../BlogListPage';
import styles from '../BlogListPage/styles.module.css';

export default function BlogTagsListPage() {
  const {preferred} = useBlogLanguage();
  const tags = useTopics(preferred);
  const title = preferred === 'tr' ? 'Tüm konular' : 'All topics';
  return (
    <Layout>
      <PageMetadata title={title} />
      <BlogHeader title={title} tr={preferred === 'tr'} />
      <main className={'container ' + styles.directory}>
        <Tags tags={tags.sort((a,b) => a.label.localeCompare(b.label, preferred))} styles={styles} />
      </main>
    </Layout>
  );
}
