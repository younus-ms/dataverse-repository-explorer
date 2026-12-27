#!/usr/bin/env python3
"""Probe every Dataverse installation in the registry with its own public API.

For each installation we ask, from that installation's own host:
  /api/info/version                     software version string
  /api/info/metrics/datasets            published dataset count
  /api/info/metrics/files               file count
  /api/info/metrics/downloads           download count
  /api/info/metrics/datasets/monthly    cumulative dataset count by month (CSV)
  /api/search?type=dataset&per_page=0&fq=country:<C>   datasets whose geographic
                                        coverage lists country C (C in PEERS)
  /api/search?q=Egypt&type=dataset&per_page=0          datasets whose indexed text
                                        mentions Egypt (second, looser measure)

Every request goes to one host only, so no single installation is hammered.
Failures are recorded with the HTTP status, never silently dropped.
"""
import json, os, re, sys, time, urllib.parse, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.abspath(__file__))
REG = json.load(open(os.path.join(ROOT, "data", "registry.json"), encoding="utf-8"))
PEERS = ["Egypt", "Saudi Arabia", "Morocco", "Jordan", "Turkey", "South Africa", "Lebanon"]
UA = "Mozilla/5.0 (compatible; OpenDataSnapshot/1.0; +https://dataverse.org/)"

def get(url, timeout=12, tries=1):
    last = None
    for a in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json, text/csv, */*"})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read().decode("utf-8", "replace"), None
        except urllib.error.HTTPError as e:
            last = "HTTP %s" % e.code
            if e.code in (401, 403, 404, 400):
                break
        except Exception as e:
            last = type(e).__name__ + ": " + str(e)[:80]
        time.sleep(1.0 + a)
    return None, last

def jget(url, timeout=12):
    body, err = get(url, timeout)
    if body is None:
        return None, err
    try:
        return json.loads(body), None
    except Exception:
        return None, "not-json"

def one(inst):
    base = inst["url"].rstrip("/")
    out = {"url": inst["url"], "name": inst["name"], "country": inst["country"],
           "continent": inst["continent"], "since": inst["since"], "status": {}, "err": {}}
    v, e = jget(base + "/api/info/version")
    if v and v.get("data"):
        out["version"] = v["data"].get("version")
        out["status"]["version"] = "ok"
    else:
        out["status"]["version"] = "fail"; out["err"]["version"] = e
    for key, path in (("datasets", "/api/info/metrics/datasets"),
                      ("files", "/api/info/metrics/files"),
                      ("downloads", "/api/info/metrics/downloads")):
        d, e = jget(base + path)
        if d and isinstance(d.get("data"), dict) and "count" in d["data"]:
            out[key] = d["data"]["count"]; out["status"][key] = "ok"
        else:
            out["status"][key] = "fail"; out["err"][key] = e
    # monthly cumulative dataset series (CSV)
    body, e = get(base + "/api/info/metrics/datasets/monthly")
    if body and body.lstrip().startswith("date,count"):
        rows = []
        for line in body.strip().splitlines()[1:]:
            p = line.strip().strip('"').split('","')
            if len(p) == 2:
                try: rows.append([p[0].strip('"'), int(p[1])])
                except ValueError: pass
        out["monthly"] = rows; out["status"]["monthly"] = "ok"
    else:
        out["status"]["monthly"] = "fail"; out["err"]["monthly"] = e or "unexpected-body"
    # country facets
    out["by_country"] = {}
    for c in PEERS:
        q = "/api/search?q=*&type=dataset&per_page=0&fq=" + urllib.parse.quote("country:" + c)
        d, e = jget(base + q)
        if d and d.get("data") and "total_count" in d["data"]:
            out["by_country"][c] = d["data"]["total_count"]
        else:
            out["err"]["fq:" + c] = e
    # loose text measure
    d, e = jget(base + "/api/search?q=Egypt&type=dataset&per_page=0")
    if d and d.get("data") and "total_count" in d["data"]:
        out["text_egypt"] = d["data"]["total_count"]
    else:
        out["err"]["text_egypt"] = e
    return out

CACHE = os.path.join(ROOT, "data", "probe_cache")

def cached(i):
    p = os.path.join(CACHE, "%03d.json" % i)
    if os.path.exists(p):
        return json.load(open(p, encoding="utf-8"))
    r = one(REG[i])
    json.dump(r, open(p, "w"), ensure_ascii=False)
    return r

def main():
    os.makedirs(CACHE, exist_ok=True)
    if len(sys.argv) > 1 and sys.argv[1] == "--collect":
        results = [cached(i) for i in range(len(REG))]
        json.dump(results, open(os.path.join(ROOT, "data", "probe_raw.json"), "w"), ensure_ascii=False, indent=1)
        print("collected", len(results)); return
    todo = REG
    if len(sys.argv) > 1 and sys.argv[1] == "--one":
        print(json.dumps(one(REG[int(sys.argv[2])]), ensure_ascii=False, indent=1)); return
    todo = [i for i in range(len(REG)) if not os.path.exists(os.path.join(CACHE, "%03d.json" % i))]
    print("remaining", len(todo), flush=True)
    t0 = time.time()
    with ThreadPoolExecutor(max_workers=16) as ex:
        for i, r in enumerate(ex.map(cached, todo), 1):
            if i % 10 == 0:
                print("%d/%d  %.0fs" % (i, len(todo), time.time() - t0), flush=True)
            if time.time() - t0 > 100:
                print("chunk stop at", i, flush=True)
                break
    left = [i for i in range(len(REG)) if not os.path.exists(os.path.join(CACHE, "%03d.json" % i))]
    print("done chunk; still remaining:", len(left))

if __name__ == "__main__":
    main()
