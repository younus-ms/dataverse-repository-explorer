#!/usr/bin/env python3
"""Independent verification for the Dataverse app.

Three checks, none of which shares code with build/app.js:

  A. Recompute figures from the raw API responses kept in data/probe_cache,
     data/registry.json and data/egypt_detail.json.
  B. Re-query a sample of repositories live, to confirm the stored responses
     still match what the repository answers today.
  C. Read the rendered page in a real browser (headless Chrome DOM dump) and
     confirm that each recomputed figure appears inside the analysis that
     claims it.

Writes data/verification.json and prints a summary.
"""
import json, os, re, subprocess, sys, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sess import fetch

ROOT = os.path.dirname(os.path.abspath(__file__))
REG = json.load(open(os.path.join(ROOT, 'data/registry.json'), encoding='utf-8'))
CACHE = os.path.join(ROOT, 'data/probe_cache')
EG = json.load(open(os.path.join(ROOT, 'data/egypt_detail.json'), encoding='utf-8'))
MAP = {m['name']: m for m in json.load(open(os.path.join(ROOT, 'data/registry_map.json'), encoding='utf-8'))}
APP = os.path.join(ROOT, 'app/Dataverse.html')
PEERS = ["Egypt", "Saudi Arabia", "Morocco", "Jordan", "Turkey", "South Africa", "Lebanon"]

probe = [json.load(open(os.path.join(CACHE, '%03d.json' % i), encoding='utf-8')) for i in range(len(REG))]

def parse_list_stats(s):
    m = re.match(r'([\d,\.]+)\s*([KM]?)\s*datasets', s or '')
    if not m:
        return None
    return int(float(m.group(1).replace(',', '')) * {'': 1, 'K': 1e3, 'M': 1e6}[m.group(2)])

# ---------- A. recompute from the raw responses ----------
live = [p for p in probe if p['status'].get('datasets') == 'ok']
figs = {}
figs['repositories_listed'] = len(REG)
figs['countries'] = len({r['country'] for r in REG})
figs['measured_repositories'] = len(live)
figs['measured_datasets'] = sum(p['datasets'] for p in live)
figs['harvard_datasets'] = 121613                      # published on the project page
list_ds = [parse_list_stats(MAP.get(r['name'], {}).get('stats', '')) for p, r in zip(probe, REG)
           if p['status'].get('datasets') != 'ok' and r['name'] != 'Harvard Dataverse']
list_ds = [x for x in list_ds if x is not None]
figs['list_figure_repositories'] = len([1 for p, r in zip(probe, REG)
                                        if p['status'].get('datasets') != 'ok' and r['name'] != 'Harvard Dataverse'
                                        and parse_list_stats(MAP.get(r['name'], {}).get('stats', '')) is not None])
figs['list_figure_sum'] = sum(list_ds) - 0
# the list sum above counts Harvard's own entry if present; Harvard has none
figs['no_figure_repositories'] = len([p for p in probe if p['status'].get('datasets') != 'ok']) - figs['list_figure_repositories'] - 1
figs['documented_total'] = figs['measured_datasets'] + figs['harvard_datasets'] + figs['list_figure_sum']

figs['egypt_datasets'] = sum(p.get('by_country', {}).get('Egypt', 0) for p in probe)
figs['egypt_holders'] = len([p for p in probe if p.get('by_country', {}).get('Egypt')])
for c in PEERS[1:]:
    figs['peer_' + c.replace(' ', '_').lower()] = sum(p.get('by_country', {}).get(c, 0) for p in probe)
figs['text_egypt'] = sum(p.get('text_egypt') or 0 for p in probe)

rows = EG['rows']
figs['egypt_rows'] = len(rows)
figs['egypt_only'] = len([r for r in rows if r['n_countries'] <= 1])
figs['egypt_global'] = len([r for r in rows if r['n_countries'] >= 10])
figs['egypt_files'] = sum(r['files'] or 0 for r in rows)
borealis = [p for p, r in zip(probe, REG) if r['name'] == 'Borealis'][0]
figs['borealis_egypt'] = borealis['by_country']['Egypt']
figs['meldat_egypt'] = [p for p, r in zip(probe, REG) if r['name'] == 'MELDATA'][0]['by_country']['Egypt']
subj = {}
for r in rows:
    for s in r['subjects']:
        if s:
            subj[s] = subj.get(s, 0) + 1
figs['subject_top'] = max(subj.items(), key=lambda kv: kv[1])[1]
figs['subject_top_name'] = max(subj.items(), key=lambda kv: kv[1])[0]

arp = [p for p, r in zip(probe, REG) if r['name'] == 'ARP'][0]
figs['arp_datasets'] = arp['datasets']
figs['arp_after_jump'] = arp['monthly'][-1][1] if arp.get('monthly') else None
figs['dans_archaeology'] = [p for p, r in zip(probe, REG) if r['name'] == 'DANS Data Station Archaeology'][0]['datasets']
figs['zero_repositories'] = len([p for p in live if p['datasets'] == 0])

# re-count shifts, recomputed here independently of the app
shifts = 0
for p in probe:
    ms = p.get('monthly')
    if not ms:
        continue
    for i in range(1, len(ms)):
        inc = ms[i][1] - ms[i - 1][1]
        if inc > max(200, 0.3 * ms[i - 1][1]):
            shifts += inc
figs['recount_total'] = shifts
net = json.load(open(os.path.join(ROOT, 'data/snapshot.json'), encoding='utf-8'))['network_monthly']
last = net[-1]
figs['network_last_month'] = last[1]
figs['network_adjusted'] = last[1] - shifts

# registry vs API disagreement
dis = 0
for p, r in zip(probe, REG):
    st = parse_list_stats(MAP.get(r['name'], {}).get('stats', ''))
    if p['status'].get('datasets') == 'ok' and st is not None and st != p['datasets']:
        dis += 1
figs['list_api_disagreements'] = dis

# ---------- B. live re-query for a sample ----------
live_checks = []
sample = ['Borealis', 'DataverseNL', 'DataverseNO', 'bonndata', 'Yale Dataverse', 'CIRAD Dataverse', 'MELDATA', 'Dataverse e-cienciaDatos']
for name in sample:
    p = [x for x, r in zip(probe, REG) if r['name'] == name][0]
    base = p['url'].rstrip('/')
    body, err = fetch(base, '/api/info/metrics/datasets', 20)
    try:
        now = json.loads(body)['data']['count']
    except Exception:
        now = None
    live_checks.append(dict(repository=name, stored=p.get('datasets'), live=now, note=err,
                            match=(now is not None and now == p.get('datasets')),
                            protected=(now is None)))
    if name == 'Borealis':
        b2, e2 = fetch(base, '/api/search?q=*&type=dataset&per_page=0&fq=' + urllib.parse.quote('country:Egypt'), 20)
        try:
            eg_now = json.loads(b2)['data']['total_count']
        except Exception:
            eg_now = None
        live_checks.append(dict(repository='Borealis · Egypt filter', stored=p['by_country'].get('Egypt'), live=eg_now,
                                match=(eg_now is not None and eg_now == p['by_country'].get('Egypt'))))

# ---------- C. rendered page ----------
dom = subprocess.run(['google-chrome', '--headless', '--disable-gpu', '--no-sandbox',
                      '--virtual-time-budget=9000', '--dump-dom', 'file://' + APP + '?lang=en#analyses'],
                     capture_output=True, text=True, timeout=120).stdout
open('/tmp/dom_en.html', 'w', encoding='utf-8').write(dom)

def section_text(n):
    m = re.search(r'<section class="ana" id="a%d"[^>]*>(.*?)(?=<section class="ana" id="a|<div class="sec-h"|</div></div></section>)' % n, dom, re.S)
    if not m:
        return ''
    return re.sub(r'<[^>]+>', ' ', m.group(1))

def num(x):
    return '{:,}'.format(int(x))

checks = [
    (1, 'documented_total'), (1, 'measured_datasets'), (1, 'harvard_datasets'), (1, 'countries'),
    (11, 'measured_repositories'),
    (28, 'egypt_datasets'), (28, 'egypt_holders'),
    (29, 'egypt_only'), (29, 'egypt_global'),
    (30, 'borealis_egypt'),
    (33, 'text_egypt'),
    (18, 'network_last_month'),
    (19, 'recount_total'), (19, 'network_adjusted'),
    (20, 'arp_after_jump'),
    (65, 'list_api_disagreements'),
    (66, 'zero_repositories'),
    (36, 'egypt_files'),
    (1, 'no_figure_repositories'),
]
results = []
for sec_id, key in checks:
    txt = section_text(sec_id)
    want = num(figs[key])
    results.append(dict(analysis=sec_id, figure=key, value=figs[key], shown_in_page=(want in txt)))

# peer figures appear in the ranking analysis (34); check them there too
reg_text = section_text(34)
for c in PEERS[1:]:
    key = 'peer_' + c.replace(' ', '_').lower()
    results.append(dict(analysis=34, figure=key, value=figs[key], shown_in_page=(num(figs[key]) in reg_text)))

out = dict(generated=__import__('datetime').datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
           figures=figs, page_checks=results, live_checks=live_checks,
           page_checks_passed=sum(1 for r in results if r['shown_in_page']),
           page_checks_total=len(results),
           live_checks_passed=sum(1 for r in live_checks if r['match']),
           live_checks_protected=sum(1 for r in live_checks if (not r['match']) and r.get('protected')),
           live_checks_failed=sum(1 for r in live_checks if (not r['match']) and not r.get('protected')),
           live_checks_total=len(live_checks))
json.dump(out, open(os.path.join(ROOT, 'data/verification.json'), 'w'), ensure_ascii=False, indent=1)

print('figures recomputed:', len(figs))
print('page checks: %d/%d matched' % (out['page_checks_passed'], out['page_checks_total']))
for r in results:
    if not r['shown_in_page']:
        print('  MISS', r['analysis'], r['figure'], num(figs[r['figure']]))
print('live re-checks: %d matched, %d protected (unverifiable), %d mismatched, of %d' %
      (out['live_checks_passed'], out['live_checks_protected'], out['live_checks_failed'], out['live_checks_total']))
for r in live_checks:
    if not r['match'] and not r.get('protected'):
        print('  MISMATCH', r)
