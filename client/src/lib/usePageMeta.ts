import { useEffect } from 'react';

const SITE_ORIGIN = 'https://www.tissincubefoundation.com';

interface PageMeta {
  title: string;
  description: string;
  /** Site path, e.g. "/call-for-incubation". */
  path: string;
  /** Image path or absolute URL for link previews. */
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
}

const abs = (url: string) => (/^https?:\/\//.test(url) ? url : `${SITE_ORIGIN}${url}`);

/**
 * Sets the document title, description, canonical link and Open Graph / Twitter
 * tags for one page, and puts the previous values back when the page unmounts.
 */
export function usePageMeta({ title, description, path, image, imageAlt, type = 'website' }: PageMeta) {
  useEffect(() => {
    const head = document.head;
    const undo: (() => void)[] = [];

    const prevTitle = document.title;
    document.title = title;
    undo.push(() => { document.title = prevTitle; });

    const setTag = (selector: string, create: () => HTMLElement, attr: string, value: string) => {
      let el = head.querySelector<HTMLElement>(selector);
      if (el) {
        const prev = el.getAttribute(attr);
        el.setAttribute(attr, value);
        undo.push(() => { if (prev === null) el!.removeAttribute(attr); else el!.setAttribute(attr, prev); });
      } else {
        el = create();
        el.setAttribute(attr, value);
        head.appendChild(el);
        undo.push(() => el!.remove());
      }
    };
    const meta = (key: 'name' | 'property', name: string, content: string) =>
      setTag(`meta[${key}="${name}"]`, () => {
        const m = document.createElement('meta');
        m.setAttribute(key, name);
        return m;
      }, 'content', content);

    const url = abs(path);
    meta('name', 'description', description);
    meta('property', 'og:title', title);
    meta('property', 'og:description', description);
    meta('property', 'og:type', type);
    meta('property', 'og:url', url);
    meta('name', 'twitter:title', title);
    meta('name', 'twitter:description', description);
    if (image) {
      meta('property', 'og:image', abs(image));
      meta('name', 'twitter:image', abs(image));
      meta('name', 'twitter:card', 'summary_large_image');
      if (imageAlt) meta('property', 'og:image:alt', imageAlt);
    }
    setTag('link[rel="canonical"]', () => {
      const l = document.createElement('link');
      l.setAttribute('rel', 'canonical');
      return l;
    }, 'href', url);

    return () => { for (let i = undo.length - 1; i >= 0; i--) undo[i](); };
  }, [title, description, path, image, imageAlt, type]);
}
