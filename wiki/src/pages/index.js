import React, { useState } from 'react';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import PortfolioHub from '@site/src/components/PortfolioHub';
import styles from './about.module.css';
import AboutContent from './about.md';
import AboutEngContent from './abouteng.md';
import SocialIcon, { SOCIAL_LABELS } from '@site/src/components/SocialIcon';
import authors from '@site/blog/authors.json';

// Tek profil kaynağı: blog/authors.json (blog yazar kartı da aynı veriyi kullanır)
const profile = authors.ketket;
const HOME_SOCIALS = ['linkedin', 'github', 'instagram', 'discord'];

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  const [lang, setLang] = useState('en');
  const playlistId = '2yaa7DYfJyBhQj6jxJ4xj8';
  const playlistWebUrl = 'https://open.spotify.com/playlist/2yaa7DYfJyBhQj6jxJ4xj8?si=63b2880c5a714f6f';

  const content = {
    tr: {
      cvButton: "CV'm",
      cvHref: "/cv/Efe_Ketanci_Ozgecmis.pdf",
      spotifyOpen: "Spotify uygulamasında aç",
    },
    en: {
      cvButton: "My CV",
      cvHref: "/cv/Efe_Ketanci_CV.pdf",
      spotifyOpen: "Open in Spotify app",
    },
  };

  // Profil fotoğrafı GitHub'dan: GitHub'da değiştirildiğinde sitede de otomatik güncellenir.
  // GitHub'a ulaşılamazsa yerel kopyaya düşer.
  const avatarUrl = profile.image_url;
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
                  alt={profile.name}
                  className={styles.avatar}
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith(avatarFallback)) {
                      e.currentTarget.src = avatarFallback;
                    }
                  }}
                />
              </div>
              <h1 className={styles.name}>{profile.name}</h1>
              <p className={styles.titleText}>{profile.title}</p>
              <div className={styles.socialRow}>
                <a href={c.cvHref} target="_blank" rel="noopener noreferrer" className={styles.socialBtn} title={c.cvButton}>
                  <SocialIcon name="cv" className={styles.socialIcon} />
                </a>
                {HOME_SOCIALS.filter((name) => profile.socials[name]).map((name) => (
                  <a
                    key={name}
                    href={profile.socials[name]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.socialBtn}
                    title={SOCIAL_LABELS[name]}>
                    <SocialIcon name={name} className={styles.socialIcon} />
                  </a>
                ))}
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
