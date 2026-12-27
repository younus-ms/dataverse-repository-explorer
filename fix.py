import json,os,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
REG=json.load(open('data/registry.json'))
CACHE='data/probe_cache'
PEERS=["Egypt","Saudi Arabia","Morocco","Jordan","Turkey","South Africa","Lebanon"]
RETRY=("503","500","timed out","Timeout","not-json","RemoteDisconnected","reset by peer","unexpected-body")
def get(url,t=15):
    try:
        req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0 OpenDataSnapshot/1.0","Accept":"application/json"})
        with urllib.request.urlopen(req,timeout=t) as r: return r.read().decode('utf-8','replace'),None
    except Exception as e: return None,type(e).__name__+':'+str(e)[:70]
def j(u):
    b,e=get(u)
    if b is None: return None,e
    try: return json.loads(b),None
    except: return None,'not-json'
def monthly(base):
    d,e=j(base+'/api/info/metrics/datasets/monthly')
    if isinstance(d,dict) and isinstance(d.get('data'),list) and d['data'] and isinstance(d['data'][0],dict):
        return [[x['date'],x['count']] for x in d['data']],None
    return None,e or 'bad'
def fix(i):
    p=os.path.join(CACHE,'%03d.json'%i); r=json.load(open(p))
    base=r['url'].rstrip('/')
    if r['status'].get('datasets')=='ok' and r['status'].get('monthly')!='ok':
        m,e=monthly(base)
        if m: r['monthly']=m; r['status']['monthly']='ok'; r['err'].pop('monthly',None)
        else: r['err']['monthly']=e
        json.dump(r,open(p,'w'),ensure_ascii=False); return (r['name'],'monthly',len(m) if m else 0)
    err=str(r['err'].get('datasets',''))
    if r['status'].get('datasets')!='ok' and any(t in err for t in RETRY):
        v,e=j(base+'/api/info/version')
        if v and v.get('data'): r['version']=v['data'].get('version'); r['status']['version']='ok'
        for k,path in (('datasets','/api/info/metrics/datasets'),('files','/api/info/metrics/files'),('downloads','/api/info/metrics/downloads')):
            d,e=j(base+path)
            if d and isinstance(d.get('data'),dict) and 'count' in d['data']: r[k]=d['data']['count']; r['status'][k]='ok'
            else: r['status'][k]='fail'; r['err'][k]=e
        m,e=monthly(base)
        if m: r['monthly']=m; r['status']['monthly']='ok'
        if r['status'].get('datasets')=='ok':
            for c in PEERS:
                d,e=j(base+'/api/search?q=*&type=dataset&per_page=0&fq='+urllib.parse.quote('country:'+c))
                if d and d.get('data') and 'total_count' in d['data']: r['by_country'][c]=d['data']['total_count']
            d,e=j(base+'/api/search?q=Egypt&type=dataset&per_page=0')
            if d and d.get('data') and 'total_count' in d['data']: r['text_egypt']=d['data']['total_count']
        json.dump(r,open(p,'w'),ensure_ascii=False); return (r['name'],'reprobe',r.get('datasets'))
    return None
with ThreadPoolExecutor(max_workers=12) as ex:
    for res in ex.map(fix, range(len(REG))):
        if res: print(res,flush=True)
