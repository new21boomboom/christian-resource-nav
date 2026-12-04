import argparse
import hashlib
import json
import sqlite3
import time
from pathlib import Path


CATALOG = (
    "site_settings", "categories", "tag_groups", "tags", "sites", "site_tags",
    "site_extra_categories", "resource_comments", "admins",
)
EPHEMERAL = {
    "comment_submissions": "submitted_at > ?",
    "comment_challenge_requests": "requested_at > ?",
    "comment_challenges_used": "expires_at > ?",
}


def quote(value):
    if value is None:
        return "NULL"
    if isinstance(value, str):
        if "\x00" in value:
            return f"CAST(X'{value.encode().hex()}' AS TEXT)"
        return "'" + value.replace("'", "''") + "'"
    if isinstance(value, bytes):
        return f"X'{value.hex()}'"
    return str(value)


def read_snapshot(db, staging, now):
    tables = {}
    for table in CATALOG:
        if staging and table in {"admins", "resource_comments"}:
            continue
        cursor = db.execute(f"SELECT * FROM {table}")
        columns = [item[0] for item in cursor.description]
        rows = cursor.fetchall()
        if table == "sites" and "health_last_auto_round" in columns:
            index = columns.index("health_last_auto_round")
            columns.pop(index)
            rows = [row[:index] + row[index + 1:] for row in rows]
        if table == "admins" and (len(rows) != 1 or not rows[0][columns.index("password_hash")].startswith("pbkdf2-sha256-peppered-v1$")):
            raise ValueError("Prepare the existing administrator hash in a migration copy first.")
        tables[table] = (columns, rows)
    for table, where in EPHEMERAL.items():
        if staging:
            break
        windows = {"comment_submissions": 3_600_000, "comment_challenge_requests": 300_000, "comment_challenges_used": 0}
        cursor = db.execute(f"SELECT * FROM {table} WHERE {where}", (now - windows[table],))
        tables[table] = ([item[0] for item in cursor.description], cursor.fetchall())
    return tables


def sql_dump(tables):
    # Wrangler D1 import wraps the file in a transaction. Explicit BEGIN/COMMIT
    # and SQLite PRAGMAs are not accepted by the D1 ingestion endpoint.
    out = ["-- Apply to a newly migrated, empty deployment database.", "DELETE FROM site_settings WHERE id = 1;"]
    for table, (columns, rows) in tables.items():
        names = ", ".join('"' + col + '"' for col in columns)
        for row in rows:
            values = ", ".join(map(quote, row))
            out.append(f'INSERT INTO "{table}" ({names}) VALUES ({values});')
    return "\n".join(out) + "\n"


def manifest(tables):
    result = {}
    for table, (columns, rows) in tables.items():
        normalized = sorted(json.dumps(dict(zip(columns, row)), ensure_ascii=False, sort_keys=True) for row in rows)
        result[table] = {"count": len(rows), "sha256": hashlib.sha256("\n".join(normalized).encode()).hexdigest()}
    return result


def main():
    parser = argparse.ArgumentParser(description="Create a D1 data import from a consistent SQLite snapshot.")
    parser.add_argument("snapshot", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--staging", action="store_true", help="Omit production administrator, comments and active limits.")
    args = parser.parse_args()
    now = time.time_ns() // 1_000_000
    with sqlite3.connect(f"{args.snapshot.resolve().as_uri()}?mode=ro", uri=True) as db:
        db.execute("BEGIN")
        if db.execute("PRAGMA quick_check").fetchone() != ("ok",) or db.execute("PRAGMA foreign_key_check").fetchone():
            raise ValueError("Source snapshot integrity check failed")
        tables = read_snapshot(db, args.staging, now)
    with args.output.open("x", encoding="utf-8", newline="\n") as output:
        output.write(sql_dump(tables))
    with args.output.with_suffix(".manifest.json").open("x", encoding="utf-8") as output:
        json.dump(manifest(tables), output, indent=2)
    print(json.dumps({table: len(rows) for table, (_, rows) in tables.items()}))


if __name__ == "__main__":
    main()
