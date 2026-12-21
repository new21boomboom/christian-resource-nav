#!/usr/bin/python3
"""Prepare new credentials for the final import only. Never change the running site."""
import base64
import getpass
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import sys
import tempfile
import urllib.request

def encoded(raw):
    return base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")

def main():
    if os.geteuid() or not sys.stdin.isatty():
        sys.exit("Run as root in a private interactive SSH terminal.")
    os.umask(0o077)
    path = Path("/root/gracemap-pending")
    if path.exists():
        sys.exit("Already staged; nothing was changed.")
    print("GraceMap HK setup. Inputs are hidden. The live site will not change.")
    password = getpass.getpass("New GraceMap admin password (12-100 characters): ")
    if not 12 <= len(password) <= 100 or password != getpass.getpass("Repeat password: "):
        sys.exit("Invalid length or passwords do not match.")
    token = getpass.getpass("Globalping API token (without Bearer): ").strip()
    if not re.fullmatch(r"[a-zA-Z0-9._~-]{12,1024}", token):
        sys.exit("Invalid token format.")
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *args, **kwargs):
            return None
    req = urllib.request.Request("https://api.globalping.io/v1/limits", headers={"Authorization": "Bearer "+token})
    try:
        with urllib.request.build_opener(NoRedirect).open(req,timeout=12) as resp:
            info = json.load(resp)["rateLimit"]["measurements"]["create"]
            if not info.get("type") or info["type"]=="ip":
                sys.exit("Globalping did not recognize an authenticated account.")
    except Exception:
        sys.exit("Unable to verify Globalping account; no changes made.")
    salt=secrets.token_bytes(16)
    key=hashlib.scrypt(password.encode(),salt=salt,n=16384,r=8,p=1,dklen=64)
    tmp=Path(tempfile.mkdtemp(prefix="gracemap-setup-",dir="/root"))
    (tmp/"admin.hash").write_text("scrypt$"+encoded(salt)+"$"+encoded(key))
    (tmp/"production.env").write_text(
        "PUBLIC_ORIGIN=https://nav.example.com\nENABLE_PROBES=yes\n"
        "SESSION_SECRET="+secrets.token_urlsafe(48)+"\n"
        "COMMENT_SIGNING_SECRET="+secrets.token_urlsafe(48)+"\n"
        "ADMIN_PASSWORD_PEPPER="+secrets.token_urlsafe(32)+"\n"
        "GLOBALPING_TOKEN="+token+"\n")
    tmp.rename(path)
    print("Ready. No changes were made to the live site.")

if __name__ == "__main__":
    main()
