import React, { useState } from 'react';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import PortfolioHub from '@site/src/components/PortfolioHub';
import styles from './about.module.css';
import AboutContent from './about.md';
import AboutEngContent from './abouteng.md';

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  const [lang, setLang] = useState('en');
  const playlistId = '2yaa7DYfJyBhQj6jxJ4xj8';
  const playlistWebUrl = 'https://open.spotify.com/playlist/2yaa7DYfJyBhQj6jxJ4xj8?si=63b2880c5a714f6f';

  const content = {
    tr: {
      title: "Software Developer • Entrepreneur",
      cvButton: "CV'm",
      cvHref: "/cv/Efe_Ketanci_Ozgecmis.pdf",
      spotifyOpen: "Spotify uygulamasında aç",
    },
    en: {
      title: "Software Developer • Entrepreneur",
      cvButton: "My CV",
      cvHref: "/cv/Efe_Ketanci_CV.pdf",
      spotifyOpen: "Open in Spotify app",
    },
  };

  // GitHub profil fotoğrafı: GitHub'da değiştirildiğinde sitede de otomatik güncellenir.
  // GitHub'a ulaşılamazsa yerel kopyaya düşer.
  const avatarUrl = 'https://github.com/efeketket.png?size=400';
  const avatarFallback = '/img/aboutme/avatar1.png';

  const c = content[lang];
  const AboutMd = lang === 'tr' ? <AboutContent /> : <AboutEngContent />;

  function openSpotifyApp() {
    const appUrl = `spotify:playlist:${playlistId}`;
    const startedAt = Date.now();
    window.location.href = appUrl;
    window.setTimeout(() => {
      if (!document.hidden && Date.now() - startedAt < 2200) {
        window.location.href = playlistWebUrl;
      }
    }, 1200);
  }

  return (
    <Layout
      title={siteConfig.title}
      description="Efe Ketancı — Developer, Mathematics and Computer Science student.">
      <main className={styles.page}>
        <div className={styles.wrapper}>

          {/* Language toggle */}
          <div className={styles.langToggle}>
            <button
              className={`${styles.langBtn} ${lang === 'tr' ? styles.langActive : ''}`}
              onClick={() => setLang('tr')}
            >
              🇹🇷 Türkçe
            </button>
            <button
              className={`${styles.langBtn} ${lang === 'en' ? styles.langActive : ''}`}
              onClick={() => setLang('en')}
            >
              🇺🇸 English
            </button>
          </div>

          {/* Two-column profile section */}
          <div className={styles.topSection}>
            {/* Left — profile */}
            <div className={styles.leftCol}>
              <div className={styles.avatarWrap}>
                <div className={styles.avatarGlow} />
                <img
                  src={avatarUrl}
                  alt="Efe Ketancı"
                  className={styles.avatar}
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith(avatarFallback)) {
                      e.currentTarget.src = avatarFallback;
                    }
                  }}
                />
              </div>
              <h1 className={styles.name}>Efe Ketancı</h1>
              <p className={styles.titleText}>{c.title}</p>
              <div className={styles.socialRow}>
                {/* CV */}
                <a href={c.cvHref} target="_blank" rel="noopener noreferrer" className={styles.socialBtn} title={c.cvButton}>
                  <svg xmlns="http://www.w3.org/2000/svg" className={styles.socialIcon} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM6 20V4h5v7h7v9H6zm2-5h8v1.5H8V15zm0-3h8v1.5H8V12zm0-3h5v1.5H8V9z"/>
                  </svg>
                </a>
                {/* LinkedIn */}
                <a href="https://tr.linkedin.com/in/efeketket" target="_blank" rel="noopener noreferrer" className={styles.socialBtn} title="LinkedIn">
                  <svg xmlns="http://www.w3.org/2000/svg" className={styles.socialIcon} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                  </svg>
                </a>
                {/* GitHub */}
                <a href="https://github.com/efeketket" target="_blank" rel="noopener noreferrer" className={styles.socialBtn} title="GitHub">
                  <svg xmlns="http://www.w3.org/2000/svg" className={styles.socialIcon} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  </svg>
                </a>
                {/* Instagram */}
                <a href="https://instagram.com/efeketket" target="_blank" rel="noopener noreferrer" className={styles.socialBtn} title="Instagram">
                  <svg xmlns="http://www.w3.org/2000/svg" className={styles.socialIcon} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
                {/* Discord */}
                <a href="https://discord.com/users/324325674678485002" target="_blank" rel="noopener noreferrer" className={styles.socialBtn} title="Discord">
                  <svg xmlns="http://www.w3.org/2000/svg" className={styles.socialIcon} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028 14.09 14.09 0 001.226-1.994.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                  </svg>
                </a>
              </div>

              {/* Mobile-only language toggle */}
              <div className={styles.langToggleMobile}>
                <button
                  className={`${styles.langBtn} ${lang === 'tr' ? styles.langActive : ''}`}
                  onClick={() => setLang('tr')}
                >
                  🇹🇷 Türkçe
                </button>
                <button
                  className={`${styles.langBtn} ${lang === 'en' ? styles.langActive : ''}`}
                  onClick={() => setLang('en')}
                >
                  🇺🇸 English
                </button>
              </div>
            </div>

            {/* Right — about content */}
            <div className={styles.rightCol}>
              <div className={styles.aboutContent}>
                {AboutMd}
              </div>
              <section className={styles.spotifyOnly}>
                <iframe
                  title="Spotify playlist"
                  src={`https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator`}
                  width="100%"
                  height="352"
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  className={styles.spotifyEmbed}
                />
                <button type="button" className={styles.spotifyOpenButton} onClick={openSpotifyApp}>
                  {c.spotifyOpen}
                </button>
              </section>
            </div>
          </div>
          {/* Portfolio cards */}
          <div id="projeler-kismi"></div>
          <PortfolioHub />
        </div>
      </main>
    </Layout>
  );
}
