
interface PageMetadata {
  title: string;
  description: string;
  imageUrl?: string;
  jsonLd?: object;
}

/**
 * Updates the document's head with new metadata for SEO and social sharing.
 * @param {PageMetadata} metadata - The metadata to apply to the page.
 */
export function updatePageMetadata({ title, description, imageUrl, jsonLd }: PageMetadata): void {
  // Update page title
  document.title = title;

  // Helper to find and update or create a meta tag
  const setMetaTag = (selector: string, content: string) => {
    let element = document.querySelector<HTMLMetaElement>(selector);
    if (!element) {
      const property = selector.includes('name=') ? 'name' : 'property';
      const key = selector.match(/['"](.*?)['"]/)?.[1];
      if (!key) return;

      element = document.createElement('meta');
      element.setAttribute(property, key);
      document.head.appendChild(element);
    }
    element.setAttribute('content', content);
  };

  // Update standard description
  setMetaTag('meta[name="description"]', description);

  // Update Open Graph tags for social sharing
  setMetaTag('meta[property="og:title"]', title);
  setMetaTag('meta[property="og:description"]', description);
  
  // Update Twitter Card tags
  setMetaTag('meta[name="twitter:title"]', title);
  setMetaTag('meta[name="twitter:description"]', description);

  if (imageUrl) {
    setMetaTag('meta[property="og:image"]', imageUrl);
    setMetaTag('meta[name="twitter:image"]', imageUrl);
  }

  // Handle JSON-LD structured data
  // Remove existing structured data script to avoid duplicates
  const existingJsonLdScript = document.getElementById('json-ld-structured-data');
  if (existingJsonLdScript) {
    existingJsonLdScript.remove();
  }

  // Add new structured data script if provided
  if (jsonLd) {
    const script = document.createElement('script');
    script.id = 'json-ld-structured-data';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);
  }
}
