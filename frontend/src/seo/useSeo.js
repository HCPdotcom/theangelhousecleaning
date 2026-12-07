import { useEffect } from 'react';
import seo from './pages.json';

const setMeta = (attr, key, value) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
};

export const useSeo = (path) => {
  useEffect(() => {
    const p = seo.pages[path];
    if (!p) return;
    const url = `${seo.siteUrl}${path === '/' ? '/' : path}`;
    const image = `${seo.siteUrl}${p.image}`;
    document.title = p.title;
    setMeta('name', 'description', p.description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:title', p.ogTitle);
    setMeta('property', 'og:description', p.description);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:image:secure_url', image);
    setMeta('property', 'og:image:type', p.imageType);
    setMeta('property', 'og:image:alt', p.imageAlt);
    setMeta('name', 'twitter:title', p.ogTitle);
    setMeta('name', 'twitter:description', p.description);
    setMeta('name', 'twitter:image', image);
    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', url);
  }, [path]);
};
