import type { Sizes, Dimension } from '../types/common';
import { getRootTag } from './getRootTag';

export function extractElementSizes(element: string): Sizes {
  const rootTag = getRootTag(element);

  return {
    width: extractElementDimension(rootTag, 'width'),
    height: extractElementDimension(rootTag, 'height'),
  };
}

function extractElementDimension(rootTag: string, dimension: Dimension): number {
  // Anchor on a tag/whitespace boundary so attributes like `stroke-width` are
  // not mistaken for `width`.
  const regex = new RegExp(`(?:^|\\s)${dimension}="(\\d+)"`);
  const match = rootTag.match(regex);
  return match ? parseInt(match[1], 10) : 0;
}
