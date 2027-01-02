export function usesRequestBindings() {
  return process.env.AIFAMILY_RUNTIME === "vps" || process.env.AIFAMILY_RUNTIME === "workers";
}
