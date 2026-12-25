import React from 'react';
import BlogListPage from '@theme/BlogListPage';

export default function BlogAuthorsPostsPage({author, items, listMetadata}) {
  return <BlogListPage metadata={listMetadata} author={author} items={items} />;
}
