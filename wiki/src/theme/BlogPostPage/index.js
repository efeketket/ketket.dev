import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import Head from '@docusaurus/Head';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import clsx from 'clsx';
import {HtmlClassNameProvider, ThemeClassNames} from '@docusaurus/theme-common';
import {BlogPostProvider, useBlogPost} from '@docusaurus/plugin-content-blog/client';
import Layout from '@theme/Layout';
import BlogPostPageMetadata from '@theme/BlogPostPage/Metadata';
import BlogPostPageStructuredData from '@theme/BlogPostPage/StructuredData';
import BlogPostItemContent from '@theme/BlogPostItem/Content';
import TOCItems from '@theme/TOCItems';
import AuthorCard, {Avatar} from '@site/src/components/AuthorCard';
import {Tags, Icon, formatDate, readTime} from '@site/src/components/Blog';
import {rememberLanguage} from '@site/src/components/Blog/language';
import styles from './styles.module.css';

function Progress({body}) {
  const bar = useRef(null);
  useEffect(() => {
    function update() {
      if (!body.current || !bar.current) return;
      const {top, height} = body.current.getBoundingClientRect();
      const distance = Math.max(1, height - window.innerHeight + 100);
      const progress = Math.min(1, Math.max(0, (100 - top) / distance));
      bar.current.style.transform = 'scaleX(' + progress + ')';
    }
    const observer = new ResizeObserver(update);
    observer.observe(body.current);
    window.addEventListener('scroll', update, {passive: true});
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [body]);
  return <div aria-hidden="true" ref={bar} className={styles.progress} />;
}

function Share({title, tr}) {
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState('');
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2400);
    return () => clearTimeout(timer);
  }, [copied]);
  const url = () => window.location.origin + window.location.pathname;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
    } catch {
      setFallback(url());
    }
  }
  async function share() {
    try {
      if (navigator.share) await navigator.share({title, url: url()});
      else setFallback(url());
    } catch (error) {
      if (error.name !== 'AbortError') setFallback(url());
    }
  }
  return (
    <div className={styles.share}>
      <button type="button" onClick={copy} aria-live="polite">
        <Icon name={copied ? 'check' : 'copy'} />
        {copied ? (tr ? 'Kopyalandı' : 'Copied') : (tr ? 'Bağlantıyı kopyala' : 'Copy link')}
      </button>
      <button type="button" onClick={share}><Icon name="share" />{tr ? 'Paylaş' : 'Share'}</button>
      {fallback && <div className={styles.fallback}>
        <input aria-label={tr ? 'Bağlantı' : 'Link'} readOnly value={fallback} onFocus={e => e.target.select()} />
        <a href={'mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(fallback)}>
          {tr ? 'E-posta' : 'Email'}
        </a>
      </div>}
    </div>
  );
}

function Contents({tr, toc, frontMatter}) {
  const label = tr ? 'İçindekiler' : 'On this page';
  const props = {toc, minHeadingLevel: frontMatter.toc_min_heading_level, maxHeadingLevel: frontMatter.toc_max_heading_level};
  return (
    <nav aria-label={label} className={styles.contents}>
      <div className={styles.desktop}>
        <div className={styles.label}><Icon name="list" />{label}</div>
        <TOCItems {...props} linkClassName="table-of-contents__link toc-highlight"
          linkActiveClassName="table-of-contents__link--active" />
      </div>
      <details className={styles.mobile}>
        <summary>{label}</summary>
        <TOCItems {...props} />
      </details>
    </nav>
  );
}

function EditionLinks({editions, lang}) {
  if (editions.length < 2) return null;
  return (
    <nav className={styles.languages} aria-label={lang === 'tr' ? 'Yazı dili' : 'Article language'}>
      {editions.map(version => {
        const name = version.lang === 'tr' ? 'Türkçe' : 'English';
        return version.lang === lang
          ? <span key={lang} aria-current="page">{name}</span>
          : <Link key={version.lang} to={version.permalink} lang={version.lang} hrefLang={version.lang}
              onClick={() => rememberLanguage(version.lang)}>{name}</Link>;
      })}
    </nav>
  );
}

function Article({children}) {
  const {metadata, frontMatter, assets, toc} = useBlogPost();
  const {siteConfig} = useDocusaurusContext();
  const editions = metadata.editions || [];
  const published = editions.filter(version => !version.draft);
  const {title, date, tags, authors, readingTime, related} = metadata;
  const lang = frontMatter.lang || 'en';
  const tr = lang === 'tr';
  const image = assets.image || frontMatter.image;
  const body = useRef(null);
  const showToc = !frontMatter.hide_table_of_contents && toc.some(item =>
    item.level >= (frontMatter.toc_min_heading_level ?? 2) && item.level <= (frontMatter.toc_max_heading_level ?? 3));
  return (
    <main lang={lang} className={styles.page}>
      <Head>
        <html lang={lang} />
        <meta property="og:locale" content={tr ? 'tr_TR' : 'en_US'} />
        {frontMatter.draft && <meta name="robots" content="noindex,nofollow" />}
        {!frontMatter.draft && published.map(version => (
          <link key={version.lang} rel="alternate" hrefLang={version.lang} href={siteConfig.url + version.permalink} />
        ))}
        {!frontMatter.draft && published.length > 0 &&
          <link rel="alternate" hrefLang="x-default" href={siteConfig.url + published[0].permalink} />}
      </Head>
      <Progress body={body} />
      <article>
        <header className={styles.hero}>
          <div className={styles.wrap}>
            <div className={styles.top}>
              <Link className={styles.back} to="/blog"><Icon name="back" />{tr ? 'Blog’a dön' : 'Back to blog'}</Link>
              {frontMatter.draft && <span className={styles.draft}>{tr ? 'Taslak' : 'Draft'}</span>}
              <EditionLinks editions={editions} lang={lang} />
            </div>
            <Tags tags={tags} styles={styles} />
            <h1>{title}</h1>
            <div className={styles.meta}>
              {authors.map(author => <span key={author.name} className={styles.author}>
                <Avatar src={author.imageURL} />
                {author.name}
              </span>)}
              <time dateTime={date}>{formatDate(date, lang, 'long')}</time>
              {readingTime != null && <span><Icon name="clock" size={15} />{readTime(readingTime, lang)}</span>}
            </div>
          </div>
        </header>
        <div className={styles.wrap}>
          {image && <img className={styles.cover} src={image} alt={frontMatter.coverAlt || ''} />}
          <div className={clsx(styles.grid, !showToc && styles.solo)}>
            {showToc && <Contents tr={tr} toc={toc} frontMatter={frontMatter} />}
            <div className={styles.column}>
              <div ref={body}>
                <BlogPostItemContent className={styles.prose}>{children}</BlogPostItemContent>
              </div>
              {!frontMatter.draft && <Share title={title} tr={tr} />}
              {authors[0]?.key && <AuthorCard variant="compact" lang={lang} authorKey={authors[0].key} />}
            </div>
          </div>
        </div>
      </article>
      {related?.length > 0 && <section className={clsx(styles.wrap, styles.related)}>
        <h2>{tr ? 'İlgini çekebilecek yazılar' : 'More on this topic'}</h2>
        <div>
          {related.map(post => <Link to={post.permalink} key={post.permalink} lang={post.lang}>
            <time dateTime={post.date}>{formatDate(post.date, post.lang)}</time>
            <strong>{post.title}</strong><Icon name="arrow" size={20} />
          </Link>)}
        </div>
      </section>}
    </main>
  );
}

export default function BlogPostPage({content: Post}) {
  return (
    <BlogPostProvider content={Post} isBlogPostPage>
      <HtmlClassNameProvider className={clsx(ThemeClassNames.wrapper.blogPages, ThemeClassNames.page.blogPostPage)}>
        <BlogPostPageMetadata />
        <BlogPostPageStructuredData />
        <Layout><Article><Post /></Article></Layout>
      </HtmlClassNameProvider>
    </BlogPostProvider>
  );
}
