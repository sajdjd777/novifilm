#!/usr/bin/env python3
"""VODU MovieBox local backend. Run with Python 3.10+."""
import html, json, os, re, time, ssl, socket, ipaddress, http.client, urllib.parse, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import threading, queue
from concurrent.futures import ThreadPoolExecutor

HOST="127.0.0.1"
PORT=int(os.environ.get("PORT","8788"))
BASE="https://movie.vodu.me"
RESOLVE="https://pulsar-moviebox-api.onrender.com/api/moviebox/resolve"
UA="Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/122.0.0.0 Mobile Safari/537.36"
CACHE={}
PIPE_CHUNKS=192   # ~48 MB read-ahead per video connection
TTL=180
RCACHE={}
POOL=ThreadPoolExecutor(max_workers=10)

def checked_url(url, hosts):
    p=urllib.parse.urlparse(url)
    if p.scheme!="https" or not p.hostname or p.hostname.lower() not in hosts:
        raise ValueError("رابط غير مسموح")
    return url

DOH=("https://1.1.1.1/dns-query","https://1.0.0.1/dns-query","https://8.8.8.8/resolve","https://8.8.4.4/resolve","https://9.9.9.9:5053/dns-query","https://149.112.112.112:5053/dns-query")
BAD={}   # hosts whose normal DNS/route failed recently -> go straight through DoH
IPCACHE={}
IMG={}

class _IPConn(http.client.HTTPSConnection):
    """HTTPS to a fixed IP while keeping the real hostname for SNI/Host/cert."""
    def __init__(self, host, ip, **kw):
        super().__init__(host, **kw)
        self._ip=ip
    def connect(self):
        sock=socket.create_connection((self._ip,self.port),self.timeout)
        self.sock=self._context.wrap_socket(sock,server_hostname=self.host)

def doh(host):
    """Resolve via DNS-over-HTTPS (IPv4 + IPv6) when the network's own DNS blocks or breaks the domain."""
    hit=IPCACHE.get(host)
    if hit and hit[0]>time.time():return hit[1]
    last=None
    for ep in DOH:
        ips=[]
        for typ in ("A","AAAA"):
            try:
                req=urllib.request.Request(ep+"?name="+urllib.parse.quote(host)+"&type="+typ,headers={"accept":"application/dns-json"})
                with urllib.request.urlopen(req,timeout=6) as r:d=json.loads(r.read().decode())
                ips+=[a["data"] for a in d.get("Answer",[]) if a.get("type")==(1 if typ=="A" else 28)]
            except Exception as e:last=e
        if ips:
            IPCACHE[host]=(time.time()+300,ips);return ips
    raise last or OSError("DNS lookup failed")

def _open_ip(url,h,data,timeout):
    for _ in range(5):
        p=urllib.parse.urlparse(url)
        if p.scheme!="https" or not p.hostname:raise ValueError("https only")
        path=(p.path or "/")+("?"+p.query if p.query else "")
        last=None;redirect=None
        for ip in doh(p.hostname):
            try:
                c=_IPConn(p.hostname,ip,port=p.port or 443,timeout=timeout,context=ssl.create_default_context())
                c.request("POST" if data is not None else "GET",path,body=data,headers=h)
                r=c.getresponse()
                if r.status in (301,302,303,307,308) and r.getheader("Location"):
                    redirect=urllib.parse.urljoin(url,r.getheader("Location"));r.read();c.close();break
                if r.status>=400:raise urllib.error.HTTPError(url,r.status,r.reason,r.headers,r)
                return r
            except urllib.error.HTTPError:raise
            except Exception as e:last=e
        if redirect:url=redirect;data=None;continue
        raise last or OSError("no reachable IP")
    raise OSError("too many redirects")

def open_url(url, headers=None, data=None, timeout=20):
    """Normal request first; if the network blocks it (any wifi / mobile data), retry through DoH + direct IP."""
    h={"User-Agent":UA,**(headers or {})}
    host=urllib.parse.urlparse(url).hostname or ""
    if BAD.get(host,0)>time.time():
        try:return _open_ip(url,h,data,timeout)
        except urllib.error.HTTPError:raise
        except Exception:pass
    try:
        return urllib.request.urlopen(urllib.request.Request(url,data=data,headers=h),timeout=min(timeout,15))
    except urllib.error.HTTPError:raise
    except Exception as first:
        try:
            r=_open_ip(url,h,data,timeout);BAD[host]=time.time()+600;return r
        except urllib.error.HTTPError:raise
        except Exception:raise first

def _private(host):
    host=host.lower()
    if host in ("localhost",) or host.endswith(".local"):return True
    try:
        ip=ipaddress.ip_address(host)
        return ip.is_private or ip.is_loopback or ip.is_link_local
    except ValueError:return False

def safe_host(host):
    """Block loopback/private targets, including names that resolve to private IPs."""
    if _private(host):return False
    try:
        for fam,_,_,_,sa in socket.getaddrinfo(host,None):
            ip=ipaddress.ip_address(sa[0])
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:return False
    except Exception:pass
    return True

def get(url, headers=None, limit=8_000_000):
    with open_url(url,{"Referer":BASE+"/",**(headers or {})},timeout=20) as r:
        data=r.read(limit+1)
    if len(data)>limit: raise ValueError("الاستجابة أكبر من الحد المسموح")
    return data

def text(url, cache=True):
    now=time.time()
    if cache and url in CACHE and CACHE[url][0]>now:return CACHE[url][1]
    val=get(url).decode("utf-8","replace")
    if cache:
        if len(CACHE)>150:
            for k in [k for k,v in CACHE.items() if v[0]<=now]:CACHE.pop(k,None)
            while len(CACHE)>150:CACHE.pop(next(iter(CACHE)))
        CACHE[url]=(now+TTL,val)
    return val

def clean(s):
    return html.unescape(re.sub(r"\s+"," ",re.sub(r"<[^>]+>"," ",s))).strip()

def _poster(inside):
    for pat in (r"data-src=[\"']([^\"']+)",r"data-original=[\"']([^\"']+)",r"data-lazy-src=[\"']([^\"']+)",r"<img[^>]+\bsrc=[\"']([^\"']+)"):
        m=re.search(pat,inside,re.I)
        if m and not m.group(1).startswith("data:"):return html.unescape(m.group(1))
    m=re.search(r"url\([\"']?([^\"')]+)",inside,re.I)
    return html.unescape(m.group(1)) if m else ""

def cards(raw):
    """Collect every /item/<id> link (absolute or relative) with its poster and title."""
    out=[];seen=set()
    for m in re.finditer(r"<a\b([^>]*)>(.*?)</a>",raw,re.S|re.I):
        attrs,inside=m.groups()
        hm=re.search(r"href=[\"']([^\"']+)",attrs,re.I)
        if not hm:continue
        im_=re.search(r"(?:^|movie\.vodu\.me)/item/(\d+)",html.unescape(hm.group(1)))
        if not im_:continue
        i=im_.group(1)
        if i in seen:continue
        poster=_poster(inside)
        title=""
        for pat in (r"<p[^>]*>(.*?)</p>",r"<h[2-5][^>]*>(.*?)</h[2-5]>",r"<span[^>]*class=[\"'][^\"']*(?:title|name)[^\"']*[\"'][^>]*>(.*?)</span>"):
            t=re.search(pat,inside,re.S|re.I)
            if t and clean(t.group(1)):title=clean(t.group(1));break
        if not title:
            t=re.search(r"title=[\"']([^\"']+)",attrs,re.I) or re.search(r"alt=[\"']([^\"']+)",inside,re.I)
            if t:title=html.unescape(t.group(1)).strip()
        if not title:title=clean(inside)[:80]
        if not poster and not title:continue
        out.append({"id":i,"title":title or "عنوان","url":BASE+"/item/"+i,"poster":poster});seen.add(i)
    return out

_MAP=str.maketrans({"أ":"ا","إ":"ا","آ":"ا","ة":"ه","ى":"ي","ێ":"ي","ی":"ي","ۆ":"و","ؤ":"و","ڵ":"ل","ڕ":"ر","ە":"ه","ک":"ك","گ":"ك","ئ":"ي"})
def _norm(t):
    return re.sub(r"[\u064b-\u065f\u0640]","",str(t).translate(_MAP))

def search_items(term,page=1):
    def one(t):
        return cards(text(BASE+"/search?q="+urllib.parse.quote_plus(t)+(f"&page={page}" if page>1 else "")))
    items=one(term)
    if not items:
        n=_norm(term)
        if n!=term:
            try:items=one(n)
            except Exception:pass
    return items



def all_search(term,page=1,_retry=True):
    """search BOTH sites at once (A = VODU, B = WeCima); results interleaved so each site shows up early"""
    def fa():
        try:return search_items(term,page)
        except Exception as e:return e
    def fb():
        try:
            r=wc_search(term,page)
            if not r and page==1:
                n=_norm(term)
                if n!=term:r=wc_search(n,page)
            return r
        except Exception as e:return e
    ra,rb=list(POOL.map(lambda f:f(),[fa,fb]))
    if isinstance(ra,Exception) and isinstance(rb,Exception):raise ra
    ra=[] if isinstance(ra,Exception) else ra
    rb=[] if isinstance(rb,Exception) else rb
    out=[];seen=set()
    for k in range(max(len(ra),len(rb))):
        for l in (ra,rb):
            if k<len(l):
                key=_norm(l[k]["title"]).lower()
                if key in seen:continue
                seen.add(key);out.append(l[k])
    if not out and page==1 and _retry:
        # nothing found: retry with the longest words of the query (partial / misspelled names)
        words=sorted({w for w in re.split(r"\s+",term) if len(w)>=3},key=len,reverse=True)[:2]
        if len(words)>1 or (words and words[0]!=term):
            for w in words:
                try:out+=[c for c in all_search(w,1,False) if c["id"] not in {x["id"] for x in out}]
                except Exception:pass
    return out

# ---------- category paging: learn how the site really numbers its pages ----------
PAGEFMT={"f":None}
_CANDS=["?page={n}","?p={n}","/page/{n}","?pg={n}","?paged={n}","?offset={o}","?start={o}","?skip={o}"]
def _page_candidates(path,raw):
    out=[]
    for m in re.finditer(r"""(?:href|data-[\w-]+|action)=["']([^"']+)""",raw,re.I):
        u=html.unescape(m.group(1))
        if path not in u and not u.startswith(("?","&")):continue
        for k in re.finditer(r"([?&/])(page|p|pg|paged|offset|start|skip)([=/])(\d+)",u):
            key,sep=k.group(2),k.group(3)
            f=("?%s={o}"%key) if key in ("offset","start","skip") else (("/%s/{n}"%key) if sep=="/" else ("?%s={n}"%key))
            if f not in out:out.append(f)
    return out+[c for c in _CANDS if c not in out]
def _pagefmt(path):
    if PAGEFMT["f"]:return PAGEFMT["f"]
    raw=text(BASE+path);ids1=[c["id"] for c in cards(raw)]
    step=max(1,len(ids1))
    for f in _page_candidates(path,raw):
        try:ids2=[c["id"] for c in cards(text(BASE+path+f.format(n=2,o=step)))]
        except Exception:continue
        if ids2 and len(set(ids2)&set(ids1))<max(2,int(0.6*min(len(ids1),len(ids2)))):
            PAGEFMT["f"]=(f,step);return PAGEFMT["f"]
    return ("?page={n}",step)          # nothing worked: old behaviour, and try again next time
def page_url(path,page):
    if page<=1:return BASE+path
    f,step=_pagefmt(path)
    return BASE+path+f.format(n=page,o=(page-1)*step)

def detail(url):
    checked_url(url,{"movie.vodu.me"})
    raw=text(url)
    def meta(key):
        m=re.search(r"<meta[^>]+property=[\"']"+re.escape(key)+r"[\"'][^>]+content=[\"']([^\"']*)",raw,re.I)
        return html.unescape(m.group(1)) if m else ""
    h=re.search(r"<h1[^>]*>(.*?)</h1>",raw,re.S|re.I)
    iid=re.search(r"/item/(\d+)",url);iid=iid.group(1) if iid else ""
    cands=[(m.group(0) if m.group(0).startswith("http") else BASE+m.group(0),m.group(1)) for m in re.finditer(r"(?:https?://movie\.vodu\.me)?/play/(?:movie/)?(\d+)",raw)]
    own=[u for u,i in cands if i==iid]
    play_url=own[0] if own else (cands[0][0] if cands else "")
    seasons=[]
    tabs=re.findall(r"<button[^>]+data-season-tab=[\"'](\d+)[\"'][^>]*>(.*?)</button>",raw,re.S|re.I)
    for idx,(sid,label) in enumerate(tabs):
        panel=re.search(r"id=[\"']seasonPanel_"+sid+r"[\"'][^>]*>(.*?)(?=id=[\"']seasonPanel_|<footer|</main>)",raw,re.S|re.I)
        eps=[]
        if panel:
            for ep in re.finditer(r"<a[^>]+href=[\"']((?:https?://movie\.vodu\.me)?/play/episode/\d+)[\"'][^>]*>(.*?)</a>",panel.group(1),re.S|re.I):
                eps.append({"url":urllib.parse.urljoin(BASE+"/",ep.group(1)),"title":clean(ep.group(2)) or "حلقة"})
        if eps:seasons.append({"id":sid,"name":clean(label) or f"الموسم {idx+1}","episodes":eps})
    if not seasons:
        eps=[]
        for ep in re.finditer(r"<a[^>]+href=[\"']((?:https?://movie\.vodu\.me)?/play/episode/\d+)[\"'][^>]*>(.*?)</a>",raw,re.S|re.I):
            eps.append({"url":urllib.parse.urljoin(BASE+"/",ep.group(1)),"title":clean(ep.group(2)) or "حلقة"})
        if eps:seasons=[{"id":"1","name":"الحلقات","episodes":eps}]
    return {"title":clean(h.group(1)) if h else meta("og:title"),"url":url,"poster":meta("og:image"),"story":meta("og:description"),"movie_play_url":play_url,"seasons":seasons}

def _tok(t):
    return {w for w in re.findall(r"[a-z0-9]+",re.sub(r"\(\d{4}\)","",str(t).lower())) if len(w)>1}

def _title_ok(title,mb):
    """Reject a resolver hit whose (latin) title clearly differs from the requested one."""
    t=mb.get("title") or mb.get("name") or ""
    a,b=_tok(title),_tok(t)
    if not a or not b:return False   # cannot verify (e.g. Arabic title) -> never trust the resolver
    return len(a&b)/min(len(a),len(b))>=0.6

def resolve(title,typ,season,episode,quality):
    key=(title,typ,season,episode,quality);now=time.time()
    hit=RCACHE.get(key)
    if hit and hit[0]>now:return hit[1]
    payload=json.dumps({"title":re.sub(r"\(\d{4}\)","",title).strip(),"query":title,"type":typ,"season":season,"episode":episode,"quality":quality}).encode()
    mb={}
    try:
        with open_url(RESOLVE,{"Content-Type":"application/json","Accept":"application/json"},data=payload,timeout=25) as r:mb=json.loads(r.read().decode("utf-8","replace"))
    except Exception as e:mb={"message":str(e)}
    if mb.get("success") and mb.get("url"):
        if not _title_ok(title,mb):mb={"message":"النتيجة لا تطابق العنوان المطلوب"}
        else:
            if len(RCACHE)>100:RCACHE.clear()
            RCACHE[key]=(now+120,mb)
    return mb

def _num(label):
    return int(re.sub(r"\D","",str(label)) or 0)

def play(url,title,typ,season,episode,quality,force=False):
    checked_url(url,{"movie.vodu.me"})
    raw=text(url,False); qualities=[];subs=[]
    m=re.search(r"const\s+qualitiesRaw\s*=\s*(\{.*?\});",raw,re.S)
    if m:
        try:
            obj=json.loads(m.group(1))
            for k,v in obj.items():
                u=v.get("url","") if isinstance(v,dict) else ""
                if u and urllib.parse.urlparse(u).scheme=="https":
                    k=str(k);qualities.append({"label":k if k.lower().endswith("p") else k+"p","url":u})
        except Exception:pass
    qualities.sort(key=lambda x:_num(x["label"]))
    for tm in re.finditer(r"<track[^>]+src=[\"']([^\"']+)[\"'][^>]*>",raw,re.I):
        tag=tm.group(0);src=html.unescape(tm.group(1))
        try:checked_url(src,{"movie.vodu.me"})
        except Exception:continue
        lm=re.search(r"label=[\"']([^\"']+)",tag,re.I);sm=re.search(r"srclang=[\"']([^\"']+)",tag,re.I)
        subs.append({"src":src,"label":lm.group(1) if lm else "Arabic","srclang":sm.group(1) if sm else "ar"})
    if force:qualities=[]
    out={"source":"vodu" if qualities else "","moviebox_url":"","moviebox_referer":"https://movieboxapp.in/","moviebox_ua":UA,"moviebox_quality":quality,"moviebox_error":"","vodu_qualities":qualities,"subtitles":subs}
    if force or not qualities:   # the site's own stream is always the right title; the resolver is only a fallback
        mb=resolve(title,typ,season,episode,quality)
        if mb.get("success") and mb.get("url"):
            out.update({"source":"moviebox","moviebox_url":mb["url"],"moviebox_referer":(mb.get("headers") or {}).get("Referer","https://movieboxapp.in/"),"moviebox_ua":(mb.get("headers") or {}).get("User-Agent",UA),"moviebox_quality":mb.get("quality",quality)})
        else:out["moviebox_error"]=mb.get("message","")
    return out

# ---------- WeCima.bar API (movies + series + Ramadan) ----------
WC_API="https://wecima.bar/api.php"
WC_REF="https://wecima.bar/"
WC_HEADERS={
    "User-Agent":"okhttp/4.12.0",
    "X-App-Key":"sv_x9k2m7p4q8n3r6t1w5y0z",
    "X-App-Sig":"0de08ec6cd0526dcc699041ed8e6dfb3",
    "X-App-Chk":"cebe2159",
    "X-Device-ID":"3b29c9ef4e872d8a",
    "X-Device-Name":"Samsung SM-S901B",
}
WCC={}            # url -> (expires, data)
WC_DL={}          # realid -> download_links_list (filled by detail, used by play)
WC_CATS={"t":0,"v":[]}
WC_PER=24
_DUB_RE=re.compile(r"مدبلج|دبلج|dubbed",re.I)
_RAM_RE=re.compile(r"رمضان|ramadan|ramadhan",re.I)

def wc_get(params,cache=True,timeout=20):
    url=WC_API+"?"+urllib.parse.urlencode(params);now=time.time()
    hit=WCC.get(url)
    if cache and hit and hit[0]>now:return hit[1]
    with open_url(url,WC_HEADERS,timeout=timeout) as r:
        data=json.loads(r.read().decode("utf-8","replace"))
    if cache:
        if len(WCC)>200:WCC.clear()
        WCC[url]=(now+120,data)
    return data

def _wc_abs(u):
    u=(u or "").strip()
    return urllib.parse.urljoin(WC_REF,u) if u else ""

def wc_card(p,dub=False):
    pid=str(p.get("id") or p.get("realid") or "")
    title=str(p.get("title") or "").strip()
    return {"id":"wc"+pid,"title":title or "عنوان","url":"wc:"+pid,"poster":_wc_abs(p.get("thumbnail")),
            "src":"wecima","series":bool(p.get("series_slug") or p.get("season_slug")),
            "year":str(p.get("release-year") or ""),"dub":bool(dub or _DUB_RE.search(title))}

def wc_cats():
    now=time.time()
    if WC_CATS["t"]>now:return WC_CATS["v"]
    d=wc_get({"action":"categories"})
    if isinstance(d,dict):d=d.get("categories") or d.get("data") or []
    out=[]
    for c in d if isinstance(d,list) else []:
        if not isinstance(c,dict):continue
        slug=urllib.parse.unquote(str(c.get("slug") or "")).strip()
        name=str(c.get("name") or slug).strip()
        if slug:out.append({"name":name,"slug":slug})
    WC_CATS["v"]=out;WC_CATS["t"]=now+600
    return out

def _wc_posts(params,page):
    d=wc_get({"action":"posts","page":str(page),"per_page":str(WC_PER),**params})
    if not isinstance(d,dict):return [],1
    return d.get("posts") or [],int(d.get("total_pages") or 1)

def wc_search(term,page=1):
    posts,tp=_wc_posts({"search":term},page)
    return [wc_card(p) for p in posts if isinstance(p,dict)]

def wc_list(spec,page=1):
    """spec: wc:all | wc:movies | wc:series | wc:ramadan | wc:cat:<slug> | wc:q:<text>  ->  (cards, total_pages)"""
    kind=spec[3:]
    if kind in ("all","movies","series"):
        posts,tp=_wc_posts({"type":"all"},page)
        items=[wc_card(p) for p in posts if isinstance(p,dict)]
        if kind=="movies":items=[c for c in items if not c["series"]]
        elif kind=="series":items=[c for c in items if c["series"]]
        return items,tp
    if kind.startswith("cat:"):
        slug=kind[4:]
        posts,tp=_wc_posts({"category":slug},page)
        name=next((c["name"] for c in wc_cats() if c["slug"]==slug),"")
        return [wc_card(p,dub=bool(_DUB_RE.search(name))) for p in posts if isinstance(p,dict)],tp
    if kind.startswith("q:"):
        posts,tp=_wc_posts({"search":kind[2:]},page)
        return [wc_card(p) for p in posts if isinstance(p,dict)],tp
    if kind=="ramadan":
        cats=[c for c in wc_cats() if _RAM_RE.search(c["name"]+" "+c["slug"])]
        items=[];seen=set();tp=1
        def one(c):
            try:return ("cat",)+_wc_posts({"category":c["slug"]},page)
            except Exception:return ("cat",[],1)
        def srch(term):
            try:return ("q",)+_wc_posts({"search":term},page)
            except Exception:return ("q",[],1)
        jobs=[(one,c) for c in cats]+[(srch,t) for t in ("رمضان","رمضان 2026","رمضان 2025","مسلسلات رمضان")]
        results=list(POOL.map(lambda j:j[0](j[1]),jobs))
        for kind_,posts,t in results:
            tp=max(tp,t)
            for p in posts:
                if not isinstance(p,dict):continue
                c=wc_card(p)
                if c["id"] in seen:continue
                if kind_=="q" and not c["series"]:continue   # search results: series only
                seen.add(c["id"]);items.append(c)
        return items,tp
    raise ValueError("قسم B غير صالح")

def _num_of(p):
    try:return int(re.sub(r"\D","",str((p.get("meta") or {}).get("number") or "0")) or 0)
    except Exception:return 0

def wc_detail(url):
    pid=url[3:]
    d=wc_get({"action":"posts","id":pid})
    arr=(d.get("posts") if isinstance(d,dict) else None) or []
    if not arr:raise ValueError("لم يتم العثور على العمل")
    p=arr[0];c=wc_card(p);meta=p.get("meta") or {}
    out={"title":c["title"],"url":url,"poster":c["poster"],"story":str(meta.get("story") or ""),"movie_play_url":"","seasons":[],"src":"wecima","dub":c["dub"]}
    seasons=[]
    if p.get("series_slug"):
        s=wc_get({"action":"seasons","series_slug":p["series_slug"]})
        if isinstance(s,dict):s=s.get("seasons") or []
        seasons=[x for x in (s or []) if isinstance(x,dict) and x.get("slug")]
    elif p.get("season_slug"):
        seasons=[{"slug":p["season_slug"],"name":"الحلقات"}]
    def eps_of(s):
        eps=[];pg=1
        while pg<=5:
            try:d2=wc_get({"action":"posts","season_slug":s["slug"],"page":str(pg),"per_page":"100"})
            except Exception:break
            eps+=[e for e in (d2.get("posts") or []) if isinstance(e,dict)]
            if pg>=int(d2.get("total_pages") or 1):break
            pg+=1
        eps.sort(key=_num_of)
        res=[]
        for j,e in enumerate(eps):
            rid=str(e.get("realid") or e.get("id") or "")
            if not rid:continue
            em=e.get("meta") or {}
            if em.get("download_links_list"):WC_DL[rid]=em["download_links_list"]
            n=_num_of(e)
            res.append({"url":"wc:r:"+rid,"title":"الحلقة %d"%(n or j+1)})
        return {"id":str(s["slug"]),"name":str(s.get("name") or "الموسم"),"episodes":res}
    for s in POOL.map(eps_of,seasons):
        if s["episodes"]:out["seasons"].append(s)
    if not out["seasons"]:
        rid=str(p.get("realid") or p.get("id") or "")
        if meta.get("download_links_list"):WC_DL[rid]=meta["download_links_list"]
        out["movie_play_url"]="wc:r:"+rid
    return out

def _wc_px(u,ua):
    return "/api/mp4-proxy?url="+urllib.parse.quote(u,safe="")+"&ref="+urllib.parse.quote(WC_REF,safe="")+"&ua="+urllib.parse.quote(ua,safe="")

def wc_play(url,title,typ,season,episode,quality,force=False):
    rid=url[5:] if url.startswith("wc:r:") else url[3:]
    out={"source":"","moviebox_url":"","moviebox_referer":"https://movieboxapp.in/","moviebox_ua":UA,"moviebox_quality":quality,"moviebox_error":"","vodu_qualities":[],"subtitles":[]}
    if not force:
        ua=WC_HEADERS["User-Agent"];quals=[]
        try:
            st=wc_get({"action":"stream","realid":rid},cache=False)
            if isinstance(st,dict):
                ua=st.get("user_agent") or ua
                u=st.get("url")
                if u and urllib.parse.urlparse(u).scheme=="https":
                    hls=".m3u8" in u.lower()
                    quals.append({"label":"تلقائي HLS" if hls else "تلقائي","url":_wc_px(u,ua),"hls":hls,"pref":True})
        except Exception as e:out["moviebox_error"]=str(e)
        for dl in WC_DL.get(rid) or []:
            if not isinstance(dl,dict):continue
            u=dl.get("link") or dl.get("url") or ""
            if not u or urllib.parse.urlparse(u).scheme!="https":continue
            q=str(dl.get("quality") or dl.get("resolution") or "").strip()
            lab=(q+"p" if q.isdigit() else q) or "MP4"
            if any(x["label"]==lab for x in quals):lab+=" #%d"%(len(quals)+1)
            quals.append({"label":lab,"url":_wc_px(u,ua),"hls":".m3u8" in u.lower()})
        if quals:
            out["vodu_qualities"]=quals;out["source"]="wecima"
    if force or not out["vodu_qualities"]:
        mb=resolve(title,typ,season,episode,quality)
        if mb.get("success") and mb.get("url"):
            out.update({"source":"moviebox","moviebox_url":mb["url"],"moviebox_referer":(mb.get("headers") or {}).get("Referer","https://movieboxapp.in/"),"moviebox_ua":(mb.get("headers") or {}).get("User-Agent",UA),"moviebox_quality":mb.get("quality",quality)})
        elif not out["moviebox_error"]:out["moviebox_error"]=mb.get("message","لم يتم العثور على رابط تشغيل")
    return out

def rewrite_m3u8(body,base,ref,ua):
    """Send every playlist line / URI="..." through our proxy so segments get the right headers."""
    def px(u):
        return "/api/mp4-proxy?url="+urllib.parse.quote(urllib.parse.urljoin(base,u),safe="")+"&ref="+urllib.parse.quote(ref,safe="")+"&ua="+urllib.parse.quote(ua,safe="")
    out=[]
    for line in body.splitlines():
        s=line.strip()
        if not s:out.append(line)
        elif s.startswith("#"):out.append(re.sub(r'URI="([^"]+)"',lambda m:'URI="'+px(m.group(1))+'"',line))
        else:out.append(px(s))
    return "\n".join(out)

_DUBP={"t":0,"v":{"/category/21"}}
def is_dub_path(path):
    """True for the dubbed category (21) and any site category whose name says dubbed."""
    now=time.time()
    if _DUBP["t"]<now:
        v={"/category/21"}
        try:
            raw=text(BASE+"/")
            for m in re.finditer(r"<a[^>]+href=[\"'](?:https?://movie\.vodu\.me)?(/category/\d+)[\"'][^>]*>(.*?)</a>",raw,re.S|re.I):
                if _DUB_RE.search(clean(m.group(2))):v.add(m.group(1))
        except Exception:pass
        _DUBP["v"]=v;_DUBP["t"]=now+600
    return path in _DUBP["v"]

def mark_dub(items,path):
    if is_dub_path(path):
        for it in items:it["dub"]=True
    else:
        for it in items:
            if _DUB_RE.search(it.get("title","")):it["dub"]=True
    return items

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def pipe(self,r):
        """Stream upstream -> player through a bounded read-ahead queue (RAM only, no files).
        A background thread keeps pulling from the server while the player is busy, so short
        network stalls are absorbed. Same request/response as a plain pass-through otherwise."""
        qu=queue.Queue(maxsize=PIPE_CHUNKS);stop=threading.Event()
        def feed_q():
            try:
                while not stop.is_set():
                    c=r.read(262144)
                    if not c:break
                    while not stop.is_set():
                        try:qu.put(c,timeout=1.0);break
                        except queue.Full:pass
            except Exception:pass
            finally:
                while not stop.is_set():
                    try:qu.put(None,timeout=1.0);break
                    except queue.Full:pass
        Thread(target=feed_q,daemon=True,name="PIPE-rd").start()
        try:
            while True:
                try:c=qu.get(timeout=60)
                except queue.Empty:break
                if c is None:break
                self.wfile.write(c)
        finally:
            stop.set()
    def send_json(self,obj,code=200):
        b=json.dumps(obj,ensure_ascii=False).encode()
        self.send_response(code);self.send_header("Content-Type","application/json; charset=utf-8");self.send_header("Content-Length",str(len(b)));self.end_headers();self.wfile.write(b)
    def do_GET(self):
        p=urllib.parse.urlparse(self.path);q=urllib.parse.parse_qs(p.query)
        try:
            if p.path=="/":
                b=open(os.path.join(os.path.dirname(__file__),"web","index.html"),"rb").read()
                self.send_response(200);self.send_header("Content-Type","text/html; charset=utf-8");self.send_header("Content-Length",str(len(b)));self.end_headers();self.wfile.write(b);return
            am=re.fullmatch(r"/assets/([\w-]+\.(png|jpg))",p.path)
            if am:
                f=os.path.join(os.path.dirname(__file__),"assets",am.group(1));b=open(f,"rb").read()
                self.send_response(200);self.send_header("Content-Type","image/png" if am.group(2)=="png" else "image/jpeg");self.send_header("Content-Length",str(len(b)));self.send_header("Cache-Control","public, max-age=86400");self.end_headers();self.wfile.write(b);return
            if p.path=="/api/home":
                raw=text(BASE+"/");sections=[]
                headers=list(re.finditer(r"<a[^>]+href=[\"']https?://movie\.vodu\.me/category/(\d+)[\"'][^>]*>(.*?)</a>",raw,re.S|re.I))
                for i,m in enumerate(headers):
                    end=headers[i+1].start() if i+1<len(headers) else len(raw)
                    arr=cards(raw[m.end():end])
                    if arr:sections.append({"title":clean(m.group(2)),"path":"/category/"+m.group(1),"items":arr[:40]})
                return self.send_json({"hero":None,"sections":sections or [{"title":"أحدث الإضافات","path":"/category/0","items":cards(raw)[:30]}]})
            if p.path=="/api/category":
                path=q.get("path",["/category/0"])[0]
                page=max(1,int(q.get("page",["1"])[0]))
                if path.startswith("wc:"):
                    items,tp=wc_list(path,page)
                    return self.send_json({"items":items if page<=tp else [],"page":page,"pages":tp})
                if not re.fullmatch(r"/category/\d+",path):raise ValueError("قسم غير صالح")
                return self.send_json({"items":mark_dub(cards(text(page_url(path,page))),path),"page":page})
            if p.path=="/api/search":
                term=q.get("q",[""])[0][:100];page=max(1,int(q.get("page",["1"])[0]))
                items=all_search(term,page)
                return self.send_json({"items":mark_dub(items,""),"page":page})
            if p.path=="/api/suggest":
                term=q.get("q",[""])[0].strip()[:60];titles=[];seen=set()
                if term:
                    try:src=all_search(term)
                    except Exception:src=[]
                    for it in src:
                        k=_norm(it["title"]).lower()
                        if k in seen:continue
                        seen.add(k);titles.append(it["title"])
                        if len(titles)>=20:break
                return self.send_json({"titles":titles})
            if p.path=="/api/similar" and q.get("url",[""])[0].startswith("wc:"):
                me=q.get("url",[""])[0];words=" ".join(re.sub(r"[\(\)\-:،,]"," ",q.get("title",[""])[0]).split()[:2]).strip()
                items=[c for c in (wc_search(words) if words else []) if c["url"]!=me]
                return self.send_json({"items":items[:30]})
            if p.path=="/api/similar":
                u=checked_url(q.get("url",[""])[0],{"movie.vodu.me"})
                iid=(re.search(r"/item/(\d+)",u) or [None,""])[1]
                items=[c for c in cards(text(u)) if c["id"]!=iid]
                if len(items)<8:
                    try:
                        t=re.sub(r"[\(\)\-:،,]"," ",q.get("title",[""])[0]).split()
                        words=" ".join(t[:2]).strip()
                        seen={c["id"] for c in items}
                        if words:
                            for c in search_items(words):
                                if c["id"]!=iid and c["id"] not in seen:items.append(c);seen.add(c["id"])
                    except Exception:pass
                return self.send_json({"items":items[:30]})
            if p.path=="/api/cats":
                raw=text(BASE+"/");seen=set();out=[]
                for m in re.finditer(r"<a[^>]+href=[\"'](?:https?://movie\.vodu\.me)?(/category/(\d+))[\"'][^>]*>(.*?)</a>",raw,re.S|re.I):
                    path,i,inner=m.groups();t=clean(inner)
                    if i in seen or not t or len(t)>40:continue
                    seen.add(i);out.append({"title":t,"path":path})
                return self.send_json({"cats":out})
            if p.path=="/api/multi":
                terms=[t.strip()[:60] for t in q.get("qs",[""])[0].split("|") if t.strip()][:6]
                page=max(1,int(q.get("page",["1"])[0]))
                def one(t):
                    try:return cards(text(BASE+"/search?q="+urllib.parse.quote_plus(t)+(f"&page={page}" if page>1 else "")))
                    except Exception:return []
                lists=list(POOL.map(one,terms));items=[];seen=set()
                for k in range(max([len(l) for l in lists] or [0])):
                    for l in lists:
                        if k<len(l) and l[k]["id"] not in seen:
                            seen.add(l[k]["id"]);items.append(l[k])
                return self.send_json({"items":items,"page":page})
            if p.path=="/api/multicat":
                paths=[x for x in q.get("paths",[""])[0].split(",") if re.fullmatch(r"/category/\d+",x)]
                page=max(1,int(q.get("page",["1"])[0]))
                def onecat(pa):
                    try:return mark_dub(cards(text(page_url(pa,page))),pa)
                    except Exception:return []
                lists=list(POOL.map(onecat,paths));items=[];seen=set()
                for k in range(max([len(l) for l in lists] or [0])):
                    for l in lists:
                        if k<len(l) and l[k]["id"] not in seen:
                            seen.add(l[k]["id"]);items.append(l[k])
                return self.send_json({"items":items,"page":page})
            if p.path=="/api/pagehint":
                path=q.get("path",["/category/0"])[0]
                if not re.fullmatch(r"/category/\d+",path):raise ValueError("قسم غير صالح")
                raw=text(BASE+path,cache=False);PAGEFMT["f"]=None
                snip=[clean(raw[max(0,m.start()-150):m.end()+250]) for m in re.finditer(r"pagination|next|load.?more|page=|/page/|data-page|المزيد|التالي",raw,re.I)][:8]
                return self.send_json({"format":_pagefmt(path),"cards_p1":len(cards(raw)),"snippets":snip})
            if p.path=="/api/audit":
                return self.send_json(audit())
            if p.path=="/api/wc/cats":
                return self.send_json({"cats":wc_cats()})
            if p.path=="/api/wc/ping":
                d=wc_get({"action":"posts","page":"1","per_page":"3","type":"all"},cache=False)
                return self.send_json({"ok":True,"sample":[c["title"] for c in map(wc_card,(d.get("posts") or [])[:3])],"total":d.get("total"),"cats":len(wc_cats())})
            if p.path=="/api/detail":
                u=q.get("url",[""])[0]
                if u.startswith("wc:"):return self.send_json(wc_detail(u))
                d=detail(u);d["dub"]=bool(_DUB_RE.search(d.get("title","")));return self.send_json(d)
            if p.path=="/api/play" and q.get("url",[""])[0].startswith("wc:"):
                return self.send_json(wc_play(q.get("url",[""])[0],q.get("title",[""])[0][:180],q.get("type",["movie"])[0],max(1,int(q.get("season",["1"])[0])),max(1,int(q.get("episode",["1"])[0])),q.get("quality",["720p"])[0],q.get("force",["0"])[0]=="1"))
            if p.path=="/api/play":
                return self.send_json(play(q.get("url",[""])[0],q.get("title",[""])[0][:180],q.get("type",["movie"])[0],max(1,int(q.get("season",["1"])[0])),max(1,int(q.get("episode",["1"])[0])),q.get("quality",["720p"])[0],q.get("force",["0"])[0]=="1"))
            if p.path=="/api/vtt":
                u=checked_url(q.get("url",[""])[0],{"movie.vodu.me"})
                b=get(u,limit=1_000_000);self.send_response(200);self.send_header("Content-Type","text/vtt; charset=utf-8");self.send_header("Content-Length",str(len(b)));self.end_headers();self.wfile.write(b);return
            if p.path=="/api/vtt-ar":
                u=checked_url(q.get("url",[""])[0],{"movie.vodu.me"});force=q.get("force",["0"])[0]=="1"
                key=(u,force)
                if key not in TRV:
                    txt=get(u,limit=1_000_000).decode("utf-8","replace")
                    if len(TRV)>=6:TRV.pop(next(iter(TRV)))
                    TRV[key]=vtt_to_arabic(txt,force)
                b=TRV[key].encode("utf-8");self.send_response(200);self.send_header("Content-Type","text/vtt; charset=utf-8");self.send_header("Content-Length",str(len(b)));self.end_headers();self.wfile.write(b);return
            if p.path=="/api/img":
                u=urllib.parse.urljoin(BASE+"/",q.get("url",[""])[0]);pu=urllib.parse.urlparse(u)
                if pu.scheme!="https" or not pu.hostname or _private(pu.hostname):raise ValueError("رابط صورة غير صالح")
                if u not in IMG:
                    with open_url(u,{"Referer":(WC_REF if pu.hostname.endswith("wecima.bar") else BASE+"/"),"Accept":"image/*"},timeout=15) as r:
                        b=r.read(4_000_000);ct=r.headers.get("Content-Type","image/jpeg")
                    if len(IMG)>=150:IMG.pop(next(iter(IMG)))
                    IMG[u]=(b,ct)
                b,ct=IMG[u]
                self.send_response(200);self.send_header("Content-Type",ct);self.send_header("Content-Length",str(len(b)));self.send_header("Cache-Control","public, max-age=86400");self.end_headers();self.wfile.write(b);return
            if p.path=="/api/mp4-proxy":
                target=q.get("url",[""])[0]
                # Only allow HTTPS media hosts returned by the resolver; reject local/private destinations.
                parsed=urllib.parse.urlparse(target)
                if parsed.scheme!="https" or not parsed.hostname or not safe_host(parsed.hostname):raise ValueError("رابط بث غير صالح")
                headers={"User-Agent":(q.get("ua",[""])[0] or UA)[:300],"Referer":q.get("ref",["https://movieboxapp.in/"])[0][:500],"Accept":"*/*"}
                if self.headers.get("Range"):headers["Range"]=self.headers["Range"]
                with open_url(target,headers,timeout=30) as r:
                    if ".m3u8" in parsed.path.lower() or "mpegurl" in (r.headers.get("Content-Type") or "").lower():
                        b=rewrite_m3u8(r.read(4_000_000).decode("utf-8","replace"),target,headers["Referer"],headers["User-Agent"]).encode("utf-8")
                        self.send_response(200);self.send_header("Content-Type","application/vnd.apple.mpegurl");self.send_header("Content-Length",str(len(b)));self.end_headers();self.wfile.write(b);return
                    self.send_response(r.status)
                    for h in ("Content-Type","Content-Length","Content-Range","Accept-Ranges"):
                        if r.headers.get(h):self.send_header(h,r.headers[h])
                    self.end_headers()
                    self.pipe(r)
                return
            self.send_error(404)
        except (BrokenPipeError,ConnectionResetError):pass
        except Exception as e:self.send_json({"error":str(e)},400)

# ---------- coverage check: how deep does each category really go on the site ----------
def audit():
    raw=text(BASE+"/");cats={}
    for m in re.finditer(r"<a[^>]+href=[\"'](?:https?://movie\.vodu\.me)?(/category/(\d+))[\"'][^>]*>(.*?)</a>",raw,re.S|re.I):
        t=clean(m.group(3))
        if t and len(t)<=40 and m.group(1) not in cats:cats[m.group(1)]=t
    for i,t in ((0,"أفلام أجنبية"),(1,"مسلسلات أجنبية"),(7,"أفلام عربية"),(4,"مسلسلات عربية"),(21,"أفلام مدبلجة"),(9,"أنمي"),(16,"كرتون"),(14,"أفلام تركية"),(6,"أفلام آسيوية"),(3,"أفلام هندية")):
        cats.setdefault("/category/%d"%i,t)
    probes=(1,4,16,64,256,1024,4096,16384,65536,262144,1048576)
    def one(item):
        path,title=item;seen={};err=0
        def ids_of(pg):
            nonlocal err
            if pg in seen:return seen[pg]
            v=None
            for _try in range(2):     # one retry: a single network hiccup must not be read as "end of category"
                try:v=[c["id"] for c in cards(text(page_url(path,pg),cache=False))];break
                except Exception:v=None
            if v is None:err+=1
            seen[pg]=v;return v
        def same(a,b):            # same page again: compare whole id sets, not just the first card (a pinned/banner card repeats on every page)
            if not a or not b:return False
            sa,sb=set(a),set(b)
            return len(sa&sb)>=max(2,int(0.6*min(len(sa),len(sb)))) if min(len(sa),len(sb))>=2 else sa==sb
        def empty(pg):            # no items, or the site wraps back to page 1 past the end
            v=ids_of(pg)
            return not v or (pg>1 and same(v,ids_of(1)))
        def ended(pg):            # at/after the end: empty, or the next page is a copy of this one (site clamps to its last page)
            if empty(pg):return True
            w=ids_of(pg+1)
            return bool(w) and same(w,ids_of(pg))
        if empty(1):return {"path":path,"title":title,"p1":0,"depth":0,"errors":err,"exact":True}
        good=1;first=None
        for pg in probes[1:]:
            if ended(pg):first=pg;break
            good=pg
        exact=first is not None
        if exact:
            while first-good>1:
                mid=(good+first)//2
                if ended(mid):first=mid
                else:good=mid
            depth=first-1 if empty(first) else first
        else:depth=good
        return {"path":path,"title":title,"p1":len(seen.get(1) or []),"depth":depth,"errors":err,"exact":exact}
    rows=list(POOL.map(one,list(cats.items())))
    return {"rows":rows}

# ---------- Kurdish subtitles -> Arabic ----------
TRV={}
_KUS=re.compile("[\u0695\u06B5\u06C6\u06CE\u06D5\u06A4]")
def _gt(texts,sl):
    """Translate a list of single-line strings to Arabic (one Google call, newline separated)."""
    body=urllib.parse.urlencode({"client":"gtx","sl":sl,"tl":"ar","dt":"t","q":"\n".join(texts)}).encode()
    with open_url("https://translate.googleapis.com/translate_a/single",{"Content-Type":"application/x-www-form-urlencoded"},data=body,timeout=20) as r:
        d=json.loads(r.read().decode("utf-8","replace"))
    out="".join(x[0] for x in d[0] if x and x[0]).split("\n")
    return out if len(out)==len(texts) else None
MS_TOK={"v":"","t":0}
def _ms_token():
    if MS_TOK["v"] and time.time()-MS_TOK["t"]<480:return MS_TOK["v"]
    with open_url("https://edge.microsoft.com/translate/auth",{"Accept":"*/*"},timeout=15) as r:
        MS_TOK["v"]=r.read().decode("utf-8","replace").strip();MS_TOK["t"]=time.time()
    return MS_TOK["v"]
def _ms(texts,sl):
    """Second provider: Microsoft Translator (Edge endpoint, free, no key). Takes a JSON list, so line counts always match."""
    url="https://api-edge.cognitive.microsofttranslator.com/translate?"+(("from="+sl+"&") if sl and sl!="auto" else "")+"to=ar&api-version=3.0&includeSentenceLength=true"
    body=json.dumps([{"Text":t} for t in texts]).encode()
    with open_url(url,{"Content-Type":"application/json","Authorization":"Bearer "+_ms_token()},data=body,timeout=20) as r:
        d=json.loads(r.read().decode("utf-8","replace"))
    out=[x["translations"][0]["text"] for x in d]
    return out if len(out)==len(texts) else None
def _tr(texts,sl):
    """Google first (2 tries); if it fails, Microsoft. None only when both fail."""
    for fn,tries in ((_gt,2),(_ms,2)):
        for _ in range(tries):
            try:
                o=fn(texts,sl)
                if o:return o
            except Exception:
                if fn is _ms:MS_TOK["t"]=0      # token may have expired -> fetch a fresh one
    return None
def _gt_safe(texts,sl):
    o=_tr(texts,sl)
    if o:return o
    if len(texts)==1:return texts
    res=[]
    for t in texts:
        o=_tr([t],sl);res.append(o[0] if o else t)
    return res
def vtt_to_arabic(raw,force=False):
    """If the subtitle text is Kurdish, return an Arabic WebVTT; otherwise return it unchanged."""
    raw=raw.replace("\r","")
    blocks=re.findall(r"((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3}\s*-->\s*(?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})[^\n]*\n([\s\S]*?)(?=\n\n|\n*$)",raw)
    if not blocks:return raw
    cues=[(t,re.sub(r"\s+"," ",re.sub(r"\{\\[^}]*\}","",re.sub(r"<[^>]+>","",x))).strip()) for t,x in blocks]
    alltext=" ".join(x for _,x in cues)
    ku=len(_KUS.findall(alltext))
    if ku<15 and not force:return raw
    sl="ckb" if ku>=15 else "auto"
    idx=[i for i,(_,x) in enumerate(cues) if x]
    batches=[];cur=[];n=0
    for i in idx:
        cur.append(i);n+=len(cues[i][1])+1
        if len(cur)>=40 or n>2500:batches.append(cur);cur=[];n=0
    if cur:batches.append(cur)
    def one(b):return _gt_safe([cues[i][1] for i in b],sl)
    tr={}
    for b,o in zip(batches,POOL.map(one,batches)):
        for i,t in zip(b,o):tr[i]=t.strip()
    out=["WEBVTT",""]
    for i,(t,x) in enumerate(cues):
        if x:out+=[t.replace(",","."),tr.get(i,x),""]
    return "\n".join(out)

_SERVER = None

def feed():
    """Latest titles across the home + category pages (fresh, uncached) as JSON; used by the background checker."""
    import json
    raw=text(BASE+"/",cache=False);paths=["/category/0"];seen=set()
    for m in re.finditer(r"<a[^>]+href=[\"'](?:https?://movie\.vodu\.me)?(/category/(\d+))[\"']",raw,re.I):
        if m.group(2) not in seen and m.group(1) not in paths:seen.add(m.group(2));paths.append(m.group(1))
    paths=paths[:14]
    def one(pa):
        try:return cards(text(BASE+pa,cache=False))
        except Exception:return []
    lists=list(POOL.map(one,paths));items=[];ids=set()
    for k in range(max([len(l) for l in lists] or [0])):
        for l in lists:
            if k<len(l) and l[k]["id"] not in ids:ids.add(l[k]["id"]);items.append(l[k])
    return json.dumps(items,ensure_ascii=False)

def _warm():
    """Wake the resolver (free hosts sleep) and pre-fill the home page cache."""
    try:
        with open_url(RESOLVE.split("/api/")[0]+"/",timeout=60) as r:r.read(1)
    except Exception:pass
    try:text(BASE+"/")
    except Exception:pass

def start_server():
    """Start the local API once; returns the selected loopback port."""
    global _SERVER, PORT
    if _SERVER is not None:
        return PORT
    last_error = None
    for candidate in range(PORT, PORT + 20):
        try:
            server = ThreadingHTTPServer((HOST, candidate), Handler)
            PORT = candidate
            _SERVER = server
            Thread(target=server.serve_forever, daemon=True, name="VODU-HTTP").start()
            Thread(target=_warm, daemon=True, name="VODU-WARM").start()
            return PORT
        except OSError as exc:
            last_error = exc
    raise RuntimeError(f"تعذر تشغيل خادم VODU: {last_error}")

if __name__=="__main__":
    selected = start_server()
    print(f"VODU server: http://{HOST}:{selected}/",flush=True)
    _SERVER.serve_forever()
