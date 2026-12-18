const allowedTags = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'H2', 'H3', 'UL', 'OL', 'LI', 'A']);
const dropWithChildrenTags = new Set([
  'SCRIPT',
  'STYLE',
  'IFRAME',
  'OBJECT',
  'EMBED',
  'NOSCRIPT',
  'TEMPLATE',
  'SVG',
  'MATH',
]);

export function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  return /^https?:\/\//i.test(url.trim());
}

export function sanitizeRichText(value: string) {
  if (typeof DOMParser === 'undefined') return '';

  const document = new DOMParser().parseFromString(value, 'text/html');
  const clean = document.createElement('div');

  const visit = (node: Node, parent: HTMLElement) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const parts = (node.textContent || '').split('\n');
      parts.forEach((part, index) => {
        if (part) parent.appendChild(document.createTextNode(part));
        if (index < parts.length - 1) parent.appendChild(document.createElement('br'));
      });
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const element = node as HTMLElement;
    if (dropWithChildrenTags.has(element.tagName)) {
      return;
    }
    if (element.tagName === 'DIV') {
      const paragraph = document.createElement('p');
      element.childNodes.forEach((child) => visit(child, paragraph));
      parent.appendChild(paragraph);
      return;
    }
    if (!allowedTags.has(element.tagName)) {
      element.childNodes.forEach((child) => visit(child, parent));
      return;
    }

    const safeElement = document.createElement(element.tagName.toLowerCase());
    if (element.tagName === 'A') {
      const href = element.getAttribute('href') || '';
      if (isSafeHttpUrl(href)) {
        safeElement.setAttribute('href', href.trim());
        safeElement.setAttribute('target', '_blank');
        safeElement.setAttribute('rel', 'noopener noreferrer');
      }
    }
    element.childNodes.forEach((child) => visit(child, safeElement));
    parent.appendChild(safeElement);
  };

  document.body.childNodes.forEach((node) => visit(node, clean));
  return clean.innerHTML;
}
