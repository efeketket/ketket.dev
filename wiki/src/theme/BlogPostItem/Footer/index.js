/**
 * Yazı alt bilgisini sarar: yazı sayfasında (listede değil) sona yazar kartı ekler.
 */
import React from 'react';
import Footer from '@theme-original/BlogPostItem/Footer';
import { useBlogPost } from '@docusaurus/plugin-content-blog/client';
import AuthorCard from '@site/src/components/AuthorCard';

export default function FooterWrapper(props) {
  const { isBlogPostPage, metadata } = useBlogPost();
  const authorKey = metadata.authors.find((a) => a.key)?.key;

  return (
    <>
      <Footer {...props} />
      {isBlogPostPage && authorKey && <AuthorCard authorKey={authorKey} variant="compact" />}
    </>
  );
}
