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
        ]))
    r = report(datetime(2026, 12, 28), {"/", "/sites/a"}, [log],
               {"oai-searchbot": [ip_network("192.0.2.0/24")]})
    assert r["trend"][-1]["counts"] == [0, 3, 1, 1]
    assert sum(sum(d["counts"]) for d in r["trend"]) == 5
    assert [c["seen"] for c in r["coverage"]] == [1, 0, 0]
    bot = next(b for b in r["bots"] if b["name"] == "OAI-SearchBot")
    assert (bot["verified"], bot["pages"], bot["errors"]) == (3, 1, 1)
    assert "192.0.2.1" not in json.dumps(r)
