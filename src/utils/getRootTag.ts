// Quoted values are matched as a unit because they may contain ">".
const ROOT_TAG_REGEX = /^<svg(?=[\s/>])(?:"[^"]*"|'[^']*'|[^"'>])*>/;

/** Returns the opening tag of the root `<svg>`, or an empty string when the markup does not start with one. */
export function getRootTag(element: string): string {
  return element.match(ROOT_TAG_REGEX)?.[0] ?? '';
}
