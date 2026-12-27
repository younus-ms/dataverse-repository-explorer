"""Assemble data/snapshot.json from the registry, the live probe and the Egypt detail pass."""
import json, os, re, datetime
from collections import defaultdict

ROOT = os.path.dirname(os.path.abspath(__file__))
REG = json.load(open(os.path.join(ROOT, 'data/registry.json'), encoding='utf-8'))
MAP = {m['name']: m for m in json.load(open(os.path.join(ROOT, 'data/registry_map.json'), encoding='utf-8'))}
PROBE = json.load(open(os.path.join(ROOT, 'data/probe_raw.json'), encoding='utf-8'))
EG = json.load(open(os.path.join(ROOT, 'data/egypt_detail.json'), encoding='utf-8'))

def parse_stats(s):
    """'69 datasets · 30,338 files · 939.9K downloads' -> (69, 30338, 939900)"""
    if not s:
        return None
    out = {}
    for part in s.split('·'):
        p = part.strip()
        m = re.match(r'([\d,\.]+)\s*([KM]?)\s*(datasets|files|downloads)', p)
        if not m:
            continue
        num = float(m.group(1).replace(',', ''))
        mult = {'': 1, 'K': 1000, 'M': 1000000}[m.group(2)]
        out[m.group(3)] = int(round(num * mult))
    return out or None

HARVARD = dict(datasets=121613, citations=2935397, views=16923047)

inst = []
for i, r in enumerate(REG):
    p = PROBE[i]
    assert p['url'] == r['url'], (p['url'], r['url'])
    stats = parse_stats(MAP.get(r['name'], {}).get('stats', ''))
    ds, src = None, None
    if p['status'].get('datasets') == 'ok':
        ds, src = p['datasets'], 'api'
    elif r['name'] == 'Harvard Dataverse':
        ds, src = HARVARD['datasets'], 'page'
    elif stats and 'datasets' in stats:
        ds, src = stats['datasets'], 'registry'
    inst.append(dict(
        i=i, name=r['name'], country=r['country'], continent=r['continent'], since=r['since'],
        url=r['url'], desc=r['desc'], ds=ds, ds_src=src, list_ds=(stats or {}).get('datasets'),
        files=p.get('files') if p['status'].get('files') == 'ok' else None,
        downloads=p.get('downloads') if p['status'].get('downloads') == 'ok' else None,
        version=p.get('version'),
        monthly=p.get('monthly') if p['status'].get('monthly') == 'ok' else None,
        by_country=p.get('by_country') or {},
        text_egypt=p.get('text_egypt'),
        probe=p['status'].get('datasets'),
        err=(p.get('err') or {}).get('datasets') if p['status'].get('datasets') != 'ok' else None))

# network monthly: sum of the installations that publish a monthly series, carrying the last value forward
series = defaultdict(int)
per_inst = {x['name']: dict(x['monthly']) for x in inst if x['monthly']}
months = sorted({m for x in inst if x['monthly'] for m, _ in x['monthly']})
for m in months:
    tot = 0
    for name, s in per_inst.items():
        vals = [v for mm, v in s.items() if mm <= m]
        if vals:
            tot += max(vals)
    series[m] = tot
network_monthly = [[m, series[m]] for m in months]

def agg(key):
    d = defaultdict(lambda: dict(n=0, ds=0, measured=0))
    for x in inst:
        d[x[key]]['n'] += 1
        if x['ds'] is not None:
            d[x[key]]['ds'] += x['ds']
            d[x[key]]['measured'] += 1
    return d

PEERS = ["Egypt", "Saudi Arabia", "Morocco", "Jordan", "Turkey", "South Africa", "Lebanon"]
peer_tot = {}
for c in PEERS:
    tot = sum(x['by_country'].get(c, 0) for x in inst)
    hold = [x['name'] for x in inst if x['by_country'].get(c)]
    peer_tot[c] = dict(total=tot, holders=len(hold), top=sorted([(x['name'], x['by_country'][c]) for x in inst if x['by_country'].get(c)], key=lambda t: -t[1])[:6])

snap = dict(
    meta=dict(
        app_ar="مستكشف داتافيرس", app_en="Dataverse repository explorer",
        publisher_ar="مشروع داتافيرس (Dataverse Project) — معهد IQSS، جامعة هارفارد",
        publisher_en="The Dataverse Project, IQSS, Harvard University",
        source_page="https://dataverse.org/explore/",
        api_doc="https://guides.dataverse.org/en/latest/api/",
        retrieved_utc=datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
        registry_note_ar="قائمة التركيبات (152) قرئت من صفحة Explore the Dataverse نفسها، وهي قائمة يحتفظ بها المجتمع وتُقرأ عند كل تحميل للصفحة.",
        registry_note_en="The list of 152 installations was read from the Explore the Dataverse page itself, a community-maintained registry the page reads on every load.",
        harvard=HARVARD,
        peers=PEERS,
        licence="Software: Apache (as dataverse.org states). Website content and the repository list: no licence stated on the page. Each dataset: its own licence as the repository states.",
        licence_url="https://dataverse.org/",
    ),
    installations=inst,
    by_country={k: v for k, v in agg('country').items()},
    by_continent={k: v for k, v in agg('continent').items()},
    network_monthly=network_monthly,
    peers=peer_tot,
    egypt=dict(facet_total=sum(x['by_country'].get('Egypt', 0) for x in inst),
               fetched=len(EG['rows']), detail=EG['detail'], rows=EG['rows']),
)

json.dump(snap, open(os.path.join(ROOT, 'data/snapshot.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

# ---- summary ----
live = [x for x in inst if x['ds_src'] == 'api']
reg = [x for x in inst if x['ds_src'] == 'registry']
none = [x for x in inst if x['ds'] is None]
print('installations', len(inst))
print('ds from api', len(live), 'sum', sum(x['ds'] for x in live))
print('ds from registry stats', len(reg), 'sum', sum(x['ds'] for x in reg))
print('no number', len(none))
print('with number total', sum(x['ds'] for x in inst if x['ds'] is not None))
print('monthly series', len(per_inst), 'months', len(months), months[0], months[-1])
print('network monthly last', network_monthly[-1], 'first', network_monthly[0])
print('egypt facet', snap['egypt']['facet_total'], 'rows', len(EG['rows']))
print('peers', {k: (v['total'], v['holders']) for k, v in peer_tot.items()})
print('size', os.path.getsize(os.path.join(ROOT, 'data/snapshot.json')))
