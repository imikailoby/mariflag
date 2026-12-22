import type { Orientation } from '../types/config';
import { extractElementSizes } from './extractElementSizes';
import { getRootTag } from './getRootTag';

const INITIAL_OFFSET = 0;

export function prepareSvgChildren(elements: string[], orientation: Orientation, offset: number): string[] {
  let cursor = INITIAL_OFFSET;

  return elements.map((element) => {
    const { width, height } = extractElementSizes(element);
    const positioned =
      orientation === 'horizontal'
        ? applyCoordinates(element, cursor, INITIAL_OFFSET)
        : applyCoordinates(element, INITIAL_OFFSET, cursor);

    cursor += (orientation === 'horizontal' ? width : height) + offset;
    return positioned;
  });
}

function applyCoordinates(element: string, x: number, y: number): string {
  const rootTag = getRootTag(element);
  return updateCoordinate(updateCoordinate(rootTag, 'y', y), 'x', x) + element.slice(rootTag.length);
}

function updateCoordinate(rootTag: string, coordinate: 'x' | 'y', value: number): string {
  const regex = new RegExp(`(\\s)${coordinate}="[^"]*"`);

  if (regex.test(rootTag)) {
    return rootTag.replace(regex, `$1${coordinate}="${value}"`);
  }

  return rootTag.replace(/^<svg/, `<svg ${coordinate}="${value}"`);
}
