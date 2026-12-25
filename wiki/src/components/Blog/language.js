import {useEffect, useState} from 'react';
import {usePluginData} from '@docusaurus/useGlobalData';

const key = 'ketket.blog.language';
export function rememberLanguage(language) {
  try {
    if (language) localStorage.setItem(key, language);
    else localStorage.removeItem(key);
  } catch {
    // The controls still work with storage disabled.
  }
}

export function useBlogLanguage() {
  const [filter, setFilter] = useState('');
  const [browser, setBrowser] = useState('tr');
  useEffect(() => {
    function restore() {
      const code = (navigator.languages || [navigator.language])
        .map(value => value.split('-')[0]).find(value => value === 'tr' || value === 'en');
      setBrowser(code || 'tr');
      try {
        const stored = localStorage.getItem(key);
        setFilter(['en', 'tr'].includes(stored) ? stored : '');
      } catch {
        // Default to all languages.
      }
    }
    restore();
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);
  function choose(value) {
    setFilter(value);
    rememberLanguage(value);
  }
  return {filter, preferred: filter || browser, choose};
}

export function useTopics(language) {
  const {topics} = usePluginData('blog-directory');
  return topics.map(({labels, ...topic}) => ({
    ...topic, label: labels[language] || labels.tr || labels.en,
  }));
}
