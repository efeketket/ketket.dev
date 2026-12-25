import React from 'react';
import Link from '@docusaurus/Link';

export function formatDate(date, lang, month = 'short') {
  return new Date(date).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', {
    year: 'numeric', month, day: 'numeric', timeZone: 'UTC',
  });
}

export function readTime(minutes, lang) {
  return Math.max(1, Math.ceil(minutes)) + (lang === 'tr' ? ' dk okuma' : ' min read');
}

export function Tags({tags, styles}) {
  return tags.length > 0 && (
    <ul className={styles.tagList}>
      {tags.map(tag => (
        <li key={tag.permalink}>
          <Link to={tag.permalink} className={styles.tag}>
            {tag.label}{tag.count != null && <span className={styles.tagCount}>{tag.count}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

const icons = {
  back: 'M20 12H4m7-7-7 7 7 7',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  copy: 'M9 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM16 5V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2',
  share: 'M12 15V3m-5 5 5-5 5 5M5 12H3v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7h-2',
  list: 'M3 6h1m4 0h13M3 12h1m4 0h13M3 18h1m4 0h13',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  check: 'M4 12l5 5L20 6',
};
export function Icon({name, size = 17}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={icons[name]} />
  </svg>;
}
