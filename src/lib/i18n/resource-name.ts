/* Shared public presentation helpers. */
export function resourceName(site: { displayName?: string; nameZh: string }) {
  return site.displayName || site.nameZh;
}

export function secondaryName(site: { displayName?: string; nameZh: string; nameOriginal: string | null }) {
  return site.nameOriginal === resourceName(site) ? null : site.nameOriginal;
}
