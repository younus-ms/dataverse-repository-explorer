import json, os, urllib.parse
from sess import fetch

REG = json.load(open('data/registry.json'))
CACHE = 'data/probe_cache'
OUT = 'data/egypt_detail.json'

def j(b):
    try:
        return json.loads(b) if b else None
    except Exception:
        return None

rows = []
detail = {}
for i, inst in enumerate(REG):
    r = json.load(open(os.path.join(CACHE, '%03d.json' % i)))
    n = r.get('by_country', {}).get('Egypt') or 0
    if not n:
        continue
    base = r['url'].rstrip('/')
    got, start, pages = [], 0, 0
    while len(got) < n and pages < 30:
        path = '/api/search?q=*&type=dataset&per_page=100&start=%d&fq=%s' % (start, urllib.parse.quote('country:Egypt'))
        b, e = fetch(base, path, 25)
        d = j(b)
        if not d or not d.get('data') or 'items' not in d['data']:
            print('  fail', inst['name'], e, (b or '')[:80]); break
        items = d['data']['items']
        if not items:
            break
        for it in items:
            gc = it.get('geographicCoverage') or []
            countries = []
            for g in gc:
                if isinstance(g, dict) and g.get('country'):
                    countries.append(g['country'])
            rows.append(dict(
                inst=inst['name'], country=inst['country'], url=inst['url'],
                name=it.get('name'), doi=it.get('global_id'), published=it.get('published_at'),
                subjects=it.get('subjects') or [], files=it.get('fileCount'),
                n_countries=len(countries), countries=countries[:60],
                dataverse=it.get('name_of_dataverse'), link=it.get('url'),
                desc=(it.get('description') or '')[:400]))
        got.extend(items)
        start += 100
        pages += 1
    detail[inst['name']] = dict(facet=n, fetched=len(got), pages=pages)
    print(inst['name'], n, 'fetched', len(got), flush=True)

json.dump(dict(detail=detail, rows=rows), open(OUT, 'w'), ensure_ascii=False, indent=1)
print('rows', len(rows))
