#!/usr/bin/python3
import json
import sys

import maxminddb


PROVINCE_NAMES = {
    "anhui": "AH", "beijing": "BJ", "chongqing": "CQ", "fujian": "FJ", "gansu": "GS",
    "guangdong": "GD", "guangxi": "GX", "guizhou": "GZ", "hainan": "HI", "hebei": "HE",
    "heilongjiang": "HL", "henan": "HA", "hubei": "HB", "hunan": "HN", "inner mongolia": "NM",
    "jiangsu": "JS", "jiangxi": "JX", "jilin": "JL", "liaoning": "LN", "nei mongol": "NM",
    "ningxia": "NX", "qinghai": "QH", "shaanxi": "SN", "shandong": "SD", "shanghai": "SH",
    "shanxi": "SX", "sichuan": "SC", "tianjin": "TJ", "tibet": "XZ", "xinjiang": "XJ",
    "xizang": "XZ", "yunnan": "YN", "zhejiang": "ZJ",
}


def province_code(record):
    subdivisions = record.get("subdivisions") or []
    if not subdivisions:
        return ""
    first = subdivisions[0]
    name = first.get("names", {}).get("en", "").casefold()
    return first.get("iso_code") or next(
        (code for label, code in PROVINCE_NAMES.items() if name == label or name.startswith(label + " ")), ""
    )


with maxminddb.open_database(sys.argv[1], mode=maxminddb.MODE_MMAP_EXT) as database:
    result = []
    for ip in sys.stdin:
        record = database.get(ip.strip()) or {}
        country = record.get("country", {}).get("iso_code", "")
        province = province_code(record) if country == "CN" else ""
        result.append([country, province])
    print(json.dumps(result, separators=(",", ":")))
