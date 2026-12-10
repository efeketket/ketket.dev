import React from 'react';
import Link from '@docusaurus/Link';
import { PORTFOLIO_CATEGORIES } from '@site/src/data/portfolioCategories';
import styles from './styles.module.css';

/*
 * Kartın tamamı tıklanabilir, ancak kart artık tek bir <a> değil:
 * başlıktaki link (::after ile) tüm kartı kaplıyor. Böylece kartın içine
 * ortak geliştirici linki gibi ikinci, bağımsız linkler konabiliyor
 * (iç içe <a> geçersiz HTML olurdu).
 */
function CategoryCard({ category }) {
  const isExternal = Boolean(category.href);
  const collaborators = category.collaborators || [];

  const titleLink = isExternal ? (
    <a
      href={category.href}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.cardLink}
    >
      {category.title}
    </a>
  ) : (
    <Link to={category.to} className={styles.cardLink}>
      {category.title}
    </Link>
  );

  return (
    <article className={styles.card}>
      <div className={styles.cardImage}>
        <img
          src={category.coverImage}
          alt={category.title}
          onError={(e) => { e.target.src = '/img/commandblock.png'; }}
        />
      </div>
      <div className={styles.cardContent}>
        <h3 className={styles.cardTitle}>{titleLink}</h3>
        <p className={styles.cardDescription}>{category.description}</p>
        {collaborators.length > 0 && (
          <p className={styles.cardCollab}>
            Co-developed with{' '}
            {collaborators.map((person, index) => (
              <React.Fragment key={person.name}>
                {index > 0 && (index === collaborators.length - 1 ? ' and ' : ', ')}
                {person.href ? (
                  <a
                    href={person.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.collabLink}
                  >
                    {person.name}
                  </a>
                ) : (
                  person.name
                )}
              </React.Fragment>
            ))}
          </p>
        )}
        <span className={styles.cardCta} aria-hidden="true">
          Explore
          <svg className={styles.arrowIcon} viewBox="0 0 24 24" fill="currentColor">
            <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z" />
          </svg>
        </span>
      </div>
    </article>
  );
}

export default function PortfolioHub() {
  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>Portfolio</h2>
        <p className={styles.subtitle}>Discover my projects by category.</p>
      </div>
      <div className={styles.list}>
        {PORTFOLIO_CATEGORIES.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </section>
  );
}
