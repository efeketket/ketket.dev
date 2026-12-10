import React, { useState, useEffect, useRef } from 'react';
import { loadMinecraftProjects, loadCurseforgeStats } from '@site/src/data/minecraftProjects.mjs';
import styles from './styles.module.css';

const MOBILE_BREAKPOINT = 768;
const DESKTOP_CARDS_PER_PAGE = 6;
const MOBILE_CARDS_PER_PAGE = 3;
const FALLBACK_IMAGE = '/img/commandblock.png';

function formatDownloads(downloads) {
  if (downloads >= 1000000) {
    return (downloads / 1000000).toFixed(1) + 'M';
  }
  if (downloads >= 1000) {
    return (downloads / 1000).toFixed(1) + 'K';
  }
  return downloads.toString();
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const diffDays = Math.ceil(Math.abs(new Date() - date) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) return 'Today';
  if (diffDays === 2) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  }
  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `${months} month${months > 1 ? 's' : ''} ago`;
  }
  const years = Math.floor(diffDays / 365);
  return `${years} year${years > 1 ? 's' : ''} ago`;
}

function useImageFallback() {
  return (e) => {
    if (!e.currentTarget.src.endsWith(FALLBACK_IMAGE)) {
      e.currentTarget.src = FALLBACK_IMAGE;
    }
  };
}

/*
 * Kartın tamamı GitHub reposuna gider: başlıktaki link (::after ile) tüm kartı kaplar.
 * Platform ikonları bunun üstünde ayrı linkler olarak çalışır (iç içe <a> olmadan).
 */
function DatapackCard({ project, curseforge }) {
  const onImageError = useImageFallback();
  const cfDownloads = curseforge ? curseforge.downloads : 0;
  const totalDownloads = project.modrinthDownloads + cfDownloads;

  const breakdown = [`Modrinth: ${project.modrinthDownloads.toLocaleString('en-US')}`];
  if (curseforge) {
    breakdown.push(`CurseForge: ${cfDownloads.toLocaleString('en-US')}`);
  }

  return (
    <article className={styles.card}>
      <div className={styles.cardImage}>
        <img
          src={project.coverUrl || project.iconUrl || FALLBACK_IMAGE}
          alt={project.title}
          onError={onImageError}
        />
      </div>
      <span className={styles.iconBox}>
        <img
          src={project.iconUrl || FALLBACK_IMAGE}
          alt=""
          className={styles.iconImg}
          onError={onImageError}
        />
      </span>
      <div className={styles.cardContent}>
        <h3 className={styles.cardTitle}>
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.cardLink}
          >
            {project.title}
          </a>
        </h3>
        <p className={styles.cardDescription}>{project.description}</p>
        <div className={styles.cardFooter}>
          <div className={styles.cardFooterTop}>
            <span className={styles.downloadIconBox} title={breakdown.join(' · ')}>
              <img src="/img/mediaicons/download.png" alt="Downloads" className={styles.downloadIcon} />
              <span className={styles.downloadNumber}>{formatDownloads(totalDownloads)}</span>
            </span>
          </div>
          <div className={styles.cardFooterBottom}>
            <div className={styles.platformIcons}>
              <a
                href={project.modrinthUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.modrinthIconLink}
                title="View on Modrinth"
              >
                <img src="/img/mediaicons/modrinthicon.png" alt="Modrinth" className={styles.modrinthIcon} />
              </a>
              {curseforge && curseforge.url && (
                <a
                  href={curseforge.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.curseforgeIconLink}
                  title="View on CurseForge"
                >
                  <img src="/img/mediaicons/curseforge.png" alt="CurseForge" className={styles.curseforgeIcon} />
                </a>
              )}
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.githubIconLink}
                title="View Source on GitHub"
              >
                <svg className={styles.githubIcon} viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 0C5.37 0 0 5.37 0 12C0 17.3 3.44 21.8 8.21 23.39C8.81 23.5 9 23.13 9 22.81V20.58C5.66 21.31 4.97 19.16 4.97 19.16C4.42 17.77 3.63 17.4 3.63 17.4C2.55 16.66 3.72 16.67 3.72 16.67C4.93 16.75 5.56 17.91 5.56 17.91C6.63 19.75 8.37 19.22 9.06 18.92C9.17 18.14 9.48 17.61 9.83 17.31C7.17 17.01 4.37 15.98 4.37 11.39C4.37 10.08 4.84 9.01 5.61 8.17C5.49 7.87 5.08 6.65 5.73 5C5.73 5 6.74 4.68 9.03 6.23C9.99 5.97 11.01 5.83 12.03 5.83C13.05 5.83 14.08 5.97 15.04 6.23C17.33 4.68 18.34 5 18.34 5C18.99 6.65 18.58 7.87 18.46 8.17C19.23 9.01 19.7 10.08 19.7 11.39C19.7 15.99 16.9 17 14.23 17.3C14.67 17.68 15.08 18.42 15.08 19.55V22.81C15.08 23.13 15.27 23.51 15.88 23.39C20.65 21.8 24.08 17.3 24.08 12C24.08 5.37 18.71 0 12.08 0H12Z" />
                </svg>
              </a>
            </div>
            {project.updated && (
              <span className={styles.lastUpdate}>
                Updated {formatDate(project.updated)}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function DatapackCarousel({ onStatsLoaded }) {
  const [projects, setProjects] = useState([]);
  const [curseforgeStats, setCurseforgeStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [cardsPerPage, setCardsPerPage] = useState(DESKTOP_CARDS_PER_PAGE);
  const onStatsLoadedRef = useRef(onStatsLoaded);
  onStatsLoadedRef.current = onStatsLoaded;

  const totalOf = (project) =>
    project.modrinthDownloads + (curseforgeStats[project.id] ? curseforgeStats[project.id].downloads : 0);
  const sortedProjects = [...projects].sort((a, b) => totalOf(b) - totalOf(a));
  const totalPages = Math.ceil(sortedProjects.length / cardsPerPage);
  const pageCards = sortedProjects.slice(currentPage * cardsPerPage, (currentPage + 1) * cardsPerPage);

  const nextPage = () => setCurrentPage((page) => Math.min(page + 1, totalPages - 1));
  const prevPage = () => setCurrentPage((page) => Math.max(page - 1, 0));

  useEffect(() => {
    const updateCardsPerPage = () => {
      setCardsPerPage(window.innerWidth <= MOBILE_BREAKPOINT ? MOBILE_CARDS_PER_PAGE : DESKTOP_CARDS_PER_PAGE);
    };
    updateCardsPerPage();
    window.addEventListener('resize', updateCardsPerPage);
    return () => window.removeEventListener('resize', updateCardsPerPage);
  }, []);

  useEffect(() => {
    const maxPage = Math.max(totalPages - 1, 0);
    if (currentPage > maxPage) {
      setCurrentPage(maxPage);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      let loaded = [];
      try {
        loaded = await loadMinecraftProjects();
      } catch (error) {
        console.error('Failed to load Minecraft projects:', error);
      }
      if (cancelled) return;
      setProjects(loaded);
      setLoading(false);
      if (loaded.length === 0) return;

      // Kartlar Modrinth verisiyle görünür, CurseForge sayıları ardından eklenir
      const cfStats = await loadCurseforgeStats(loaded);
      if (cancelled) return;
      setCurseforgeStats(cfStats);

      if (onStatsLoadedRef.current) {
        onStatsLoadedRef.current({
          projectCount: loaded.length,
          modrinthDownloads: loaded.reduce((sum, p) => sum + p.modrinthDownloads, 0),
          curseforgeDownloads: Object.values(cfStats).reduce((sum, s) => sum + s.downloads, 0),
        });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className={styles.carouselSection}>
      <div className="container">
        <div className={styles.carouselHeader}>
          <h2 className={styles.carouselTitle}>Featured Datapacks & Mods</h2>
        </div>

        <div className={styles.carouselContainer}>
          {loading ? (
            <div className={styles.statusMessage}>Loading projects...</div>
          ) : sortedProjects.length === 0 ? (
            <div className={styles.statusMessage}>
              Projects could not be loaded right now. Please try again later.
            </div>
          ) : (
            <>
              <div className={styles.carousel}>
                {pageCards.map((project) => (
                  <DatapackCard
                    key={project.id}
                    project={project}
                    curseforge={curseforgeStats[project.id]}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className={styles.paginationContainer}>
                  <div className={styles.pagination}>
                    <button
                      className={`${styles.pageButton} ${styles.prevButton} ${currentPage === 0 ? styles.disabled : ''}`}
                      onClick={prevPage}
                      disabled={currentPage === 0}
                      aria-label="Previous page"
                    >
                      ‹
                    </button>

                    <div className={styles.pageDots}>
                      {Array.from({ length: totalPages }, (_, index) => (
                        <button
                          key={index}
                          className={`${styles.pageDot} ${currentPage === index ? styles.activeDot : ''}`}
                          onClick={() => setCurrentPage(index)}
                          aria-label={`Go to page ${index + 1}`}
                        />
                      ))}
                    </div>

                    <button
                      className={`${styles.pageButton} ${styles.nextButton} ${currentPage === totalPages - 1 ? styles.disabled : ''}`}
                      onClick={nextPage}
                      disabled={currentPage === totalPages - 1}
                      aria-label="Next page"
                    >
                      ›
                    </button>
                  </div>

                  <div className={styles.pageInfo}>
                    Page {currentPage + 1} of {totalPages}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
