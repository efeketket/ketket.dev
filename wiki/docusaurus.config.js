// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config

import {themes as prismThemes} from 'prism-react-renderer';
import {blogDirectory, processBlogPosts} from './scripts/blog-editions.cjs';

const preview = process.env.NODE_ENV === 'development' && process.env.BLOG_PREVIEW === '1';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: "Ketket's Developments",
  tagline: "Welcome to wonderful world of Ketket's Creations.",
  favicon: 'img/profile-icon.png',

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
  },

  // Set the production url of your site here
  url: 'https://ketket.dev',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'efeketket', // Usually your GitHub org/user name.
  projectName: 'ketket.dev', // Usually your repo name.

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  // Google AdSense script
  scripts: preview ? [] : [
    {
      src: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9510503271005373',
      async: true,
      crossorigin: 'anonymous',
    },
  ],

  plugins: [blogDirectory],
  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          routeBasePath: 'minecraft/wiki',
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/efeketket/ketket.dev/tree/master/wiki/',
        },
        blog: {
          blogTitle: 'Notes & Guides',
          blogDescription:
            'I share stories from my journal, notes on software development, and what I’ve learned from building products.',
          // Never let the default recursive glob pick up the private vault.
          include: ['*.{md,mdx}', 'published/*/index.md', ...(preview ? ['preview/*/index.md'] : [])],
          // Tek profil kaynağı: ana sayfa ve yazar kartı da bu dosyayı okur
          authorsMapPath: 'authors.json',
          postsPerPage: 'ALL',
          blogSidebarCount: 0,
          processBlogPosts,
          showReadingTime: true,
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          onInlineTags: 'ignore',
          onInlineAuthors: 'warn',
          // Liste sayfası kart gösteriyor, yazı içeriği değil: kesme işaretine gerek yok
          onUntruncatedBlogPosts: 'ignore',
        },
        theme: {
          customCss: [
            './src/css/custom.css',
            // Wiki sol menü ikonları — scripts/sync-wiki.mjs üretir
            './src/css/wiki-icons.generated.css',
          ],
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // Replace with your project's social card
      image: 'img/transppp.png',
      
      // Color mode configuration
      colorMode: {
        defaultMode: 'dark',
        disableSwitch: false,
        respectPrefersColorScheme: true,
      },
      
      navbar: {
        title: 'Ketket.dev',
        items: [
          {to: '/minecraft', label: 'Minecraft', position: 'right'},
          {
            type: 'docSidebar',
            sidebarId: 'tutorialSidebar',
            position: 'right',
            label: 'Wiki',
          },
          {to: '/blog', label: 'Blog', position: 'right'},
          {
            href: 'https://github.com/efeketket',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Navigate',
            items: [
              { label: 'Home', to: '/' },
              { label: 'Minecraft', to: '/minecraft' },
              { label: 'Wiki', to: '/minecraft/wiki/intro' },
              { label: 'Blog', to: '/blog' },
            ],
          },
          {
            title: 'Find me',
            items: [
              { label: 'GitHub', href: 'https://github.com/efeketket' },
              { label: 'LinkedIn', href: 'https://www.linkedin.com/in/efeketket/' },
              { label: 'Modrinth', href: 'https://modrinth.com/user/efeketket' },
              { label: 'Instagram', href: 'https://instagram.com/efeketket' },
            ],
          },
        ],
        copyright: `© ${new Date().getFullYear()} Efe Ketancı`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};

export default config;
