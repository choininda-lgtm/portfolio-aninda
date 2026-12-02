import { useEffect } from 'react';

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

interface MetaInput {
  title?: string | null;
  description?: string | null;
  keywords?: string | null;
  image?: string | null;
  noindex?: boolean;
}

/** Perbarui title & meta SEO / Open Graph sesuai data dari database. */
export function useDocumentMeta({ title, description, keywords, image, noindex }: MetaInput) {
  useEffect(() => {
    if (title) {
      document.title = title;
      setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    }
    if (description) {
      setMeta('meta[name="description"]', 'name', 'description', description);
      setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    }
    if (keywords) setMeta('meta[name="keywords"]', 'name', 'keywords', keywords);
    if (image) setMeta('meta[property="og:image"]', 'property', 'og:image', image);
    setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
  }, [title, description, keywords, image, noindex]);
}

/** JSON-LD Person untuk mesin pencari. */
export function useStructuredData(data: Record<string, unknown> | null) {
  useEffect(() => {
    if (!data) return undefined;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify({ '@context': 'https://schema.org', ...data });
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
    };
  }, [data]);
}
