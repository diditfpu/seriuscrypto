import { isHeadingText } from '../../shared/articleHtml';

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

function isBoldOnlyElement(element: HTMLElement) {
  const children = [...element.childNodes].filter(
    (node) => node.nodeType !== Node.TEXT_NODE || (node.textContent || '').trim(),
  );
  return (
    children.length === 1 &&
    children[0].nodeType === Node.ELEMENT_NODE &&
    ['B', 'STRONG'].includes((children[0] as HTMLElement).tagName)
  );
}

export function promoteArticleHeadings(html: string) {
  if (typeof DOMParser === 'undefined' || !html) return html;

  const document = new DOMParser().parseFromString(`<div id="article-root">${html}</div>`, 'text/html');
  const root = document.getElementById('article-root');
  if (!root) return html;

  [...root.children].forEach((child) => {
    const element = child as HTMLElement;
    if (element.tagName === 'H2' || element.tagName === 'H3') return;
    if (element.tagName !== 'P' && element.tagName !== 'DIV') return;

    const text = (element.textContent || '').replace(/\s+/g, ' ').trim();
    if (!isBoldOnlyElement(element) && !isHeadingText(text)) return;

    const heading = document.createElement('h2');
    heading.innerHTML = element.innerHTML;
    element.replaceWith(heading);
  });

  return root.innerHTML;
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
  return promoteArticleHeadings(clean.innerHTML);
}
