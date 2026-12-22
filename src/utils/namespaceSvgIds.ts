const ID_REGEX = /(\sid=(["']))(.+?)(?=\2)/g;
const URL_REGEX = /(url\(\s*(?:["']|&quot;|&apos;|&#39;)?#)([^"'()\s]+?)(?=(?:["']|&quot;|&apos;|&#39;)?\s*\))/g;
const HREF_REGEX = /(href=["']#)([^"']+)/g;
const ARIA_REGEX = /(\saria-(?:labelledby|describedby)=["'])([^"']+)/g;
const STYLE_REGEX = /(<style[^>]*>)([^]*?)(?=<\/style>)/g;

/**
 * Suffixes every `id` defined in an SVG string, and its internal references, with
 * the element's index. References are `url(#id)`, `href="#id"`, `aria-labelledby`,
 * `aria-describedby` and CSS id selectors. When multiple icons are embedded in a
 * single output SVG this prevents duplicate ids from colliding: per the SVG spec a
 * reference like `url(#a)` resolves to the first matching id in document order, so
 * without this two icons sharing `id="a"` would render against the wrong definition.
 */
export function namespaceSvgIds(element: string, index: number): string {
  const ids = new Set([...element.matchAll(ID_REGEX)].map((match) => match[3]));
  if (ids.size === 0) return element;

  const rename = (id: string) => (ids.has(id) ? `${id}-${index}` : id);

  return element
    .replace(ID_REGEX, (_, prefix: string, _quote, id: string) => prefix + rename(id))
    .replace(URL_REGEX, (_, prefix: string, id: string) => prefix + rename(id))
    .replace(HREF_REGEX, (_, prefix: string, id: string) => prefix + rename(id))
    .replace(ARIA_REGEX, (_, prefix: string, list: string) => prefix + list.replace(/\S+/g, rename))
    .replace(STYLE_REGEX, (_, openTag: string, css: string) => openTag + renameSelectors(css, rename));
}

/** Only text before `{` is a selector. Inside a block `#fff` is a color, even when an id has the same name. */
function renameSelectors(css: string, rename: (id: string) => string): string {
  return css.replace(/([^{}]*)([{}]|$)/g, (_, text: string, end: string) => {
    return (end === '{' ? text.replace(/#([\w-]+)/g, (_match, id: string) => `#${rename(id)}`) : text) + end;
  });
}
