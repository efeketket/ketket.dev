import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import SocialIcon, { SOCIAL_LABELS } from '@site/src/components/SocialIcon';
import authors from '@site/blog/authors.json';
import styles from './styles.module.css';

const FALLBACK_AVATAR = '/img/aboutme/avatar1.png';

export function Avatar({src, alt = '', className}) {
  return (
    <img
      src={src || FALLBACK_AVATAR}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={event => {
        const image = event.currentTarget;
        if (!image.src.endsWith(FALLBACK_AVATAR)) image.src = FALLBACK_AVATAR;
      }}
    />
  );
}

/**
 * Yazar kartı — veri tek kaynaktan: blog/authors.json (ana sayfa profili de aynı dosyayı okur).
 * variant="full": blog liste sayfasının yan sütunu; variant="compact": yazı sonu.
 */
export default function AuthorCard({ authorKey = 'ketket', variant = 'full', lang = 'en' }) {
  const author = authors[authorKey];
  if (!author) return null;
  const tr = lang === 'tr';
  const profile = tr && authorKey === 'ketket' ? {
    title: 'Yazılım Geliştirici • Girişimci',
    description: "İstanbul’da Matematik ve Bilgisayar Bilimleri okuyorum. CepteSoft çatısı altında ürünler geliştiriyorum. Minecraft projelerim bir milyondan fazla indirildi.",
  } : author;
  const socials = Object.entries(author.socials || {}).filter(([name]) => SOCIAL_LABELS[name]);

  return (
    <aside className={clsx(styles.card, styles[variant])}>
      <Avatar src={author.image_url} alt={author.name} className={styles.avatar} />
      <div className={styles.body}>
        {variant === 'compact' && <span className={styles.eyebrow}>{tr ? 'Yazar' : 'Written by'}</span>}
        <Link to={author.url || '/'} className={styles.name}>
          {author.name}
        </Link>
        <span className={styles.title}>{profile.title}</span>
        {profile.description && <p className={styles.description}>{profile.description}</p>}
        {socials.length > 0 && (
          <div className={styles.socials}>
            {socials.map(([name, href]) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialLink}
                title={SOCIAL_LABELS[name]}
                aria-label={SOCIAL_LABELS[name]}>
                <SocialIcon name={name} className={styles.socialIcon} />
              </a>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
