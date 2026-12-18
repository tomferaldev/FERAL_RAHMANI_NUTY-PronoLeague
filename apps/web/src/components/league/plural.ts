/** « 0 pt », « 1 pt », « 2 pts » : l'accord français met au singulier jusqu'à 1 inclus. */
const MAX_SINGULAR_COUNT = 1;

export function formatPlural(
  count: number,
  singular: string,
  plural: string,
): string {
  return `${count} ${count <= MAX_SINGULAR_COUNT ? singular : plural}`;
}
