import React from 'react';
import {usePluginData} from '@docusaurus/useGlobalData';
import AuthorList from '@theme-original/Blog/Pages/BlogAuthorsListPage';

export default function BlogAuthorsListPage({authors, ...props}) {
  const counts = usePluginData('blog-directory').authors;
  return <AuthorList {...props} authors={authors.map(author => ({...author, count: counts[author.key] ?? 0}))} />;
}
