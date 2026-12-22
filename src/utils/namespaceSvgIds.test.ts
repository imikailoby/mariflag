import { namespaceSvgIds } from './namespaceSvgIds';

describe('namespaceSvgIds()', () => {
  it('suffixes ids and their url(#) references with the index', () => {
    const svg = '<svg><mask id="a"/><path mask="url(#a)"/></svg>';
    expect(namespaceSvgIds(svg, 0)).toBe('<svg><mask id="a-0"/><path mask="url(#a-0)"/></svg>');
    expect(namespaceSvgIds(svg, 3)).toBe('<svg><mask id="a-3"/><path mask="url(#a-3)"/></svg>');
  });

  it('suffixes href and xlink:href references', () => {
    const svg = '<svg><path id="p"/><use href="#p"/><use xlink:href="#p"/></svg>';
    expect(namespaceSvgIds(svg, 1)).toBe('<svg><path id="p-1"/><use href="#p-1"/><use xlink:href="#p-1"/></svg>');
  });

  it('namespaces multiple distinct ids independently', () => {
    const svg = '<svg><clipPath id="a"/><mask id="b"/><path clip-path="url(#a)" mask="url(#b)"/></svg>';
    expect(namespaceSvgIds(svg, 2)).toBe(
      '<svg><clipPath id="a-2"/><mask id="b-2"/><path clip-path="url(#a-2)" mask="url(#b-2)"/></svg>',
    );
  });

  it('leaves elements without ids unchanged', () => {
    const svg = '<svg width="10" height="10"><path/></svg>';
    expect(namespaceSvgIds(svg, 5)).toBe(svg);
  });

  it('does not touch references to ids that are not defined in the element', () => {
    const svg = '<svg><use href="#external"/></svg>';
    expect(namespaceSvgIds(svg, 0)).toBe(svg);

    const mixed = '<svg><path id="a"/><use href="#external"/></svg>';
    expect(namespaceSvgIds(mixed, 0)).toBe('<svg><path id="a-0"/><use href="#external"/></svg>');
  });

  it.each([
    [
      'single-quoted url()',
      `<svg><mask id="a"/><path mask="url('#a')"/></svg>`,
      `<svg><mask id="a-1"/><path mask="url('#a-1')"/></svg>`,
    ],
    [
      'double-quoted url()',
      `<svg><mask id="a"/><path style='mask:url("#a")'/></svg>`,
      `<svg><mask id="a-1"/><path style='mask:url("#a-1")'/></svg>`,
    ],
    [
      'entity-quoted url()',
      '<svg><mask id="a"/><path style="mask:url(&quot;#a&quot;)"/></svg>',
      '<svg><mask id="a-1"/><path style="mask:url(&quot;#a-1&quot;)"/></svg>',
    ],
    [
      'aria references',
      '<svg aria-labelledby="t d"><title id="t"/><desc id="d"/></svg>',
      '<svg aria-labelledby="t-1 d-1"><title id="t-1"/><desc id="d-1"/></svg>',
    ],
    ['single-quoted ids', `<svg><path id='a'/><use href='#a'/></svg>`, `<svg><path id='a-1'/><use href='#a-1'/></svg>`],
  ])('suffixes %s', (_, svg, expected) => {
    expect(namespaceSvgIds(svg, 1)).toBe(expected);
  });

  it('suffixes CSS id selectors but not colors', () => {
    const svg = '<svg><style>@media print{#fff,#b:hover{fill:#fff}}</style><path id="fff"/><path id="b"/></svg>';
    expect(namespaceSvgIds(svg, 1)).toBe(
      '<svg><style>@media print{#fff-1,#b-1:hover{fill:#fff}}</style><path id="fff-1"/><path id="b-1"/></svg>',
    );
  });

  it('keeps ids distinct when one id equals another id plus the index', () => {
    const svg = '<svg><path id="a"/><path id="a-1"/><use href="#a"/></svg>';
    expect(namespaceSvgIds(svg, 1)).toBe('<svg><path id="a-1"/><path id="a-1-1"/><use href="#a-1"/></svg>');
  });

  it('handles ids that contain replacement patterns', () => {
    expect(namespaceSvgIds('<svg><path id="a$&b"/></svg>', 0)).toBe('<svg><path id="a$&b-0"/></svg>');
  });
});
