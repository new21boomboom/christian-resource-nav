from datetime import datetime
from ipaddress import ip_network
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import runpy

report = runpy.run_path("vps/crawlers.py")["report"]
with TemporaryDirectory() as root:
    log = Path(root) / "access.log"
    log.write_text("\n".join(
        f'2026-12-{day}T13:00:00+08:00 gracemap.link "GET {path} HTTP/2.0" {status} 512 0.01 "{name}" 192.0.2.1'
        for day, path, status, name in [
            (20, "/", 200, "GPTBot"), (28, "/", 200, "OAI-SearchBot"),
            (28, "/", 200, "OAI-SearchBot"), (28, "/missing", 404, "OAI-SearchBot"),
            (28, "/sites/a", 200, "ClaudeBot"), (28, "/sites/a", 200, "ChatGPT-User"),
            (28, "/topics/a", 200, "Baiduspider"), (28, "/topics/a", 200, "360Spider"),
            (28, "/categories/a", 200, "SogouWebSpider"), (28, "/", 301, "SogouWapSpider"),
            (28, "/sites/a", 403, "YisouSpider"), (28, "/sites/a", 200, "Bytespider"),
        ]))
    r = report(datetime(2026, 12, 28), {"/", "/sites/a", "/topics/a", "/categories/a"}, [log],
               {"oai-searchbot": [ip_network("192.0.2.0/24")]})
    assert r["trend"][-1]["counts"] == [0, 3, 1, 1, 5, 1]
    assert sum(sum(d["counts"]) for d in r["trend"]) == 11
    assert [c["seen"] for c in r["coverage"]] == [1, 1, 0, 1]
    domestic = [b for b in r["bots"] if b["group"] == "国内搜索"]
    assert len(domestic) == 5 and all(b["hits"] == 1 and b["verified"] is None for b in domestic)
    assert sum(b["errors"] for b in domestic) == 1
    bot = next(b for b in r["bots"] if b["name"] == "OAI-SearchBot")
    assert (bot["verified"], bot["pages"], bot["errors"]) == (3, 1, 1)
    assert "192.0.2.1" not in json.dumps(r)
    log.write_text(log.read_text().replace("2026-12-28", "2026-12-31") +
                   '\n2027-01-01T00:01:00+08:00 gracemap.link "GET / HTTP/2.0" 200 512 0.01 "baiduspider"')
    new_year = report(datetime(2027, 1, 1), {"/"}, [log], {})
    assert next(b for b in new_year["bots"] if b["name"] == "Baiduspider")["last"] == "01-01 00:01"
