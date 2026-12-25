import React from 'react';
import BlogListPage from '@theme/BlogListPage';

export default function BlogTagsPostsPage({tag, items, listMetadata}) {
  return <BlogListPage metadata={listMetadata} tag={tag} items={items} />;
}
