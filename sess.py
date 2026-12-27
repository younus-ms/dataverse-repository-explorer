import json, re, urllib.request, urllib.parse, http.cookiejar

UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

def mk():
    cj = http.cookiejar.CookieJar()
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
    op.addheaders = [('User-Agent', UA),
                     ('Accept', 'application/json, text/csv, */*'),
                     ('Accept-Language', 'en-US,en;q=0.9')]
    return op

def get(op, url, t=15):
    with op.open(url, timeout=t) as r:
        return r.read().decode('utf-8', 'replace')

def fetch(base, path, t=15):
    """Fetch base+path, following the Dataverse JS cookie-redirect page once."""
    op = mk()
    url = base + path
    try:
        b = get(op, url, t)
    except Exception as e:
        return None, type(e).__name__ + ':' + str(e)[:60]
    if 'redirect_' in b and '<script>' in b:
        m = re.search(r"window\.location\.href='([^']+)'", b)
        if m:
            try:
                get(op, urllib.parse.urljoin(base + '/', m.group(1)), t)
            except Exception as e:
                return None, 'redir:' + type(e).__name__
            try:
                b = get(op, url, t)
            except Exception as e:
                return None, 'retry:' + type(e).__name__ + ':' + str(e)[:40]
    return b, None

if __name__ == '__main__':
    b, e = fetch('https://dataverse.cirad.fr', '/api/info/metrics/datasets')
    print(e, (b or '')[:200])
