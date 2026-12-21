/* Shared public presentation helpers. */
export function resourceName(site: { displayName?: string; nameZh: string }) {
  return site.displayName || site.nameZh;
}

export function secondaryName(site: { displayName?: string; nameZh: string; nameOriginal: string | null }) {
  return site.nameOriginal === resourceName(site) ? null : site.nameOriginal;
}

export function resourcePageTitle(site: Parameters<typeof resourceName>[0] & { nameOriginal: string | null }, brand: string) {
  const name = resourceName(site);
  const original = secondaryName(site);
  const normalize = (value: string) => value.normalize("NFKC").toLowerCase();
  const label = original && !normalize(name).includes(normalize(original)) ? `${name} (${original})` : name;
  return `${label}｜${brand}`;
}
