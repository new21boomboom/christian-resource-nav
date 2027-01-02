import assert from "node:assert/strict";
import locale from "../vps/grace-locale.js";

const home = (language, cookie, agent = "Mozilla/5.0") => locale.home({
  method: "GET", variables: {
    http_accept_language: language, cookie_gm_locale: cookie, http_user_agent: agent,
  },
});
for (const tag of ["zh-TW", "zh-HK", "zh-MO", "zh-Hant-HK"]) assert.equal(home(tag), "/zh-hant");
for (const tag of ["zh", "zh-CN", "zh-SG", "zh-Hans", "", "*", "fr,en;q=0"]) assert.equal(home(tag), "");
for (const tag of ["en", "en-GB", "en-US", "fr"]) assert.equal(home(tag), "/en");
assert.equal(home("fr,zh-CN;q=0.4,en;q=0.8"), "/en");
assert.equal(home("zh-TW;q=0,zh-CN;q=0.9"), "");
assert.equal(home("en-US", "zh-Hans"), "");
assert.equal(home("zh-HK", "en"), "/en");
assert.equal(home("en", "zh-Hant"), "/zh-hant");
assert.equal(home("en", "unknown"), "/en");
for (const ua of ["Googlebot", "GPTBot", "OAI-SearchBot", "Claude-User", "Bingbot"]) {
  assert.equal(home("en", "zh-Hant", ua), "");
}
console.log("Home language negotiation OK");
