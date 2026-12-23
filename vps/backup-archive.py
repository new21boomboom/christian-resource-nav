import json
import re
import shutil
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

LIMIT = 128 * 1024 * 1024
IMAGE = re.compile(r'uploads/[A-Za-z0-9_-][A-Za-z0-9_.-]{0,199}[.](?:png|jpe?g|webp|ico)', re.I)
STATIC = re.compile(r'(?:site-images|site-logos)/[A-Za-z0-9_-][A-Za-z0-9_.-]{0,199}[.](?:png|jpe?g|webp|ico)', re.I)


def validate(entries, data_name):
    names = set()
    total = 0
    for name, size in entries:
        if name in names or not (name == data_name or IMAGE.fullmatch(name) or STATIC.fullmatch(name)):
            raise ValueError('Unexpected archive member')
        if not 0 < size <= (4 if name == data_name else 2) * 1024 * 1024:
            raise ValueError('Invalid member size')
        names.add(name)
        total += size
    if data_name not in names or len(names) > 1025 or total > LIMIT:
        raise ValueError('Invalid archive size or contents')


def image_refs(data):
    payload = json.loads(data.read_text(encoding='utf-8'))
    refs = {}
    for row in payload.get('tables', {}).get('sites', []):
        if not isinstance(row, dict):
            continue
        published = row.get('published', 1) != 0
        values = [row.get('logo_path'), row.get('image_path')]
        for column in ('image_paths', 'image_paths_en'):
            try:
                images = json.loads(row.get(column) or '[]')
                if isinstance(images, list):
                    values.extend(images)
            except (TypeError, json.JSONDecodeError):
                pass
        for value in values:
            if not isinstance(value, str):
                continue
            if value.startswith('/api/uploads/'):
                rel = 'uploads/' + value[len('/api/uploads/'):]
            elif value.startswith(('/site-images/', '/site-logos/')):
                rel = value[1:]
            else:
                continue
            if not (IMAGE.fullmatch(rel) or STATIC.fullmatch(rel)):
                raise ValueError('Invalid image path')
            refs[rel] = refs.get(rel, False) or published
    return refs


mode, archive, *paths = sys.argv[1:]
if mode == 'pack':
    data, uploads, web = map(Path, paths)
    files = [(data.name, data)]
    if uploads.is_dir():
        files.extend((f'uploads/{p.name}', p) for p in uploads.iterdir() if p.is_file() and not p.is_symlink())
    refs = image_refs(data)
    for rel, published in sorted(refs.items()):
        if rel.startswith('uploads/'):
            continue
        path = web / rel
        if path.is_file() and not path.is_symlink():
            files.append((rel, path))
        elif published:
            raise ValueError('Referenced image missing: ' + rel)
    upload_names = {name for name, _ in files if name.startswith('uploads/')}
    missing = sorted(rel for rel, published in refs.items() if published and rel.startswith('uploads/') and rel not in upload_names)
    if missing:
        raise ValueError('Referenced image missing: ' + missing[0])
    validate(((name, path.stat().st_size) for name, path in files), data.name)
    with ZipFile(archive, 'x', compression=ZIP_DEFLATED, compresslevel=6) as z:
        for name, path in files:
            z.write(path, name)
    if Path(archive).stat().st_size > LIMIT:
        raise ValueError('Archive exceeds size limit')
elif mode == 'unpack':
    stage = Path(paths[0])
    with ZipFile(archive) as z:
        entries = z.infolist()
        validate(((item.filename, item.file_size) for item in entries), 'backup.json')
        (stage / 'uploads').mkdir()
        for item in entries:
            target = stage / item.filename
            target.parent.mkdir(parents=True, exist_ok=True)
            with z.open(item) as source, target.open('xb') as dest:
                shutil.copyfileobj(source, dest, 64 * 1024)
else:
    raise ValueError('Unknown archive operation')
