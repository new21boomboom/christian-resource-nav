// Nginx njs. Only constant prefixes may become redirect destinations.
function home(r) {
  const v = r.variables;
  if (r.method !== "GET" && r.method !== "HEAD") return "";
  if (v.grace_crawler || /bot|spider|crawler|slurp|bingpreview|googleother|facebookexternalhit|yandex|chatgpt|perplexity|claude|anthropic|oai-search|gemini|gpt-user|preview|whatsapp/i.test(v.http_user_agent || "")) return "";
  if (v.arg_lang === "zh-Hans" || v.cookie_gm_locale === "zh-Hans") return "";
  if (v.cookie_gm_locale === "zh-Hant") return "/zh-hant";
  if (v.cookie_gm_locale === "en") return "/en";

  let best = 0;
  let target = "";
  let other = false;
  let excludeEnglish = false;
  const items = (v.http_accept_language || "").toLowerCase().split(",");
  for (let i = 0; i < items.length; i++) {
    const m = /^\s*([a-z]{2,8}(?:-[a-z0-9]{1,8})*)\s*(?:;\s*q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?\s*$/.exec(items[i]);
    if (!m) continue;
    const weight = m[2] === undefined ? 1 : Number(m[2]);
    const tag = m[1];
    if (tag === "en" && !weight) excludeEnglish = true;
    if (weight <= best) continue;
    if (/^en(-|$)/.test(tag)) target = "/en";
    else if (/^zh(-|$)/.test(tag)) {
      target = /^zh-(hant|tw|hk|mo)(-|$)/.test(tag) ? "/zh-hant" : "";
    } else {
      other = true;
      continue;
    }
    best = weight;
  }
  return !best && other && !excludeEnglish ? "/en" : target;
}

export default { home };
