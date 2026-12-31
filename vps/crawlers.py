"""Produce an aggregate report; never export raw paths or IPs."""
import gzip
import ipaddress
import json
import re
import time
import urllib.request
import xml.etree.ElementTree as ET
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit

GROUPS = {
    "国际搜索": "Googlebot Bingbot YandexBot DuckDuckBot Applebot Bravebot",
    "AI 搜索": "OAI-SearchBot Claude-SearchBot PerplexityBot",
    "AI 用户请求": "ChatGPT-User Claude-User Perplexity-User",
    "模型训练": "GPTBot ClaudeBot",
    "国内搜索": "Baiduspider 360Spider SogouWebSpider SogouWapSpider YisouSpider",
    "其他爬虫": "Bytespider",
}
SEARCH_GROUPS = {"国内搜索", "国际搜索", "AI 搜索"}
FEEDS = {
    "oai-searchbot": "https://openai.com/searchbot.json",
    "chatgpt-user": "https://openai.com/chatgpt-user.json",
    "gptbot": "https://openai.com/gptbot.json",
    "bingbot": "https://www.bing.com/toolbox/bingbot.json",
    "googlebot": "https://developers.google.com/static/search/apis/ipranges/googlebot.json",
    "perplexitybot": "https://www.perplexity.com/perplexitybot.json",
    "perplexity-user": "https://www.perplexity.com/perplexity-user.json",
}


def networks(key, folder):
    cache = folder / (key + ".json")
    if not cache.exists() or time.time() - cache.stat().st_mtime > 86400:
        try:
            with urllib.request.urlopen(FEEDS[key], timeout=5) as response:
                prefixes = json.load(response)["prefixes"]
            ranges = [str(ipaddress.ip_network(p[k])) for p in prefixes
                      for k in ("ipv4Prefix", "ipv6Prefix") if k in p]
            if ranges:
                cache.write_text(json.dumps(ranges))
        except (OSError, ValueError, KeyError, TypeError):
            print("IP list unavailable:", key)
    if not cache.exists() or time.time() - cache.stat().st_mtime > 604800:
        return []
    return [ipaddress.ip_network(n) for n in json.loads(cache.read_text())]


def report(now, paths, logs, nets):
    start = now.date() - timedelta(days=6)
    trend = [dict(date=str(start + timedelta(days=i)), counts=[0]*len(GROUPS)) for i in range(7)]
    bots = {name.lower(): dict(name=name, group=group, hits=0, ok=0, errors=0, last="—",
                               verified=0 if nets.get(name.lower()) else None, pages=set())
            for group, names in GROUPS.items() for name in names.split()}
    seen = set()
    since = str(now.date())
    for log in logs:
        with (gzip.open if log.suffix == ".gz" else open)(log, "rt", errors="replace") as stream:
            for line in stream:
                parts = line.split()
                if len(parts) not in (9, 10) or parts[1] != "gracemap.link":
                    continue
                stamp, _, method, path, _, status, _, _, agent = parts[:9]
                if not str(start) <= stamp[:10] <= str(now.date()):
                    continue
                since = min(since, stamp[:10])
                key = agent.strip('"').lower()
                if key not in bots:
                    continue
                bot = bots[key]
                group = list(GROUPS).index(bot["group"])
                day = (date.fromisoformat(stamp[:10]) - start).days
                trend[day]["counts"][group] += 1
                bot["hits"] += 1
                bot["ok"] += status.startswith("2")
                bot["errors"] += status.startswith(("4", "5"))
                when = stamp[:16]
                if bot["last"] == "—" or when > bot["last"]:
                    bot["last"] = when
                if method == '"GET' and status == "200" and path in paths:
                    bot["pages"].add(path)
                    if bot["group"] in SEARCH_GROUPS:
                        seen.add(path)
                if bot["verified"] is not None and len(parts) == 10:
                    address = ipaddress.ip_address(parts[9])
                    bot["verified"] += any(address in net for net in nets[key])
    for bot in bots.values():
        bot["pages"] = len(bot["pages"])
        if bot["last"] != "—":
            bot["last"] = bot["last"][5:].replace("T", " ")
    coverage = []
    for label, pattern in [("首页", r"/(?:en|zh-hant)?"), ("分类页", r".*/categories/.+"),
                           ("详情页", r".*/sites/.+"), ("专题页", r".*/(?:topics(?:/.+)?|reports/mainland-access)")]:
        urls = {p for p in paths if re.fullmatch(pattern, p)}
        coverage.append(dict(label=label, seen=len(urls & seen), total=len(urls)))
    return dict(updated=now.strftime("%m-%d %H:%M"), start=(start-date(1970, 1, 1)).days,
                since=since, groups=list(GROUPS), trend=trend, bots=list(bots.values()), coverage=coverage)


if __name__ == "__main__":
    folder = Path("/var/lib/gracemap/crawlers")
    with urllib.request.urlopen("https://gracemap.link/sitemap.xml", timeout=12) as response:
        paths = {urlsplit(node.text).path for node in ET.parse(response).iterfind(".//{*}loc")}
    logs = list(Path("/var/log/nginx").glob("gracemap-access.log*"))
    if not paths or not logs:
        raise RuntimeError("Missing sitemap or logs")
    nets = {key: networks(key, folder) for key in FEEDS}
    data = report(datetime.now(timezone(timedelta(hours=8))), paths, logs, nets)
    temp = folder / "report.tmp"
    temp.write_text(json.dumps(data, ensure_ascii=False))
    temp.replace(folder / "report.json")
