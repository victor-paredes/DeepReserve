#!/usr/bin/env python3
"""Build the static, full-text search index for Deep Reserve (Python stdlib only)."""
import json
import re
from html.parser import HTMLParser
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
NAV=(ROOT/"assets"/"navigation.js").read_text(encoding="utf-8")
CATALOGUE=json.loads(re.search(r"const catalogue = (\[.*?\]);\s*const current=",NAV,re.S).group(1))
EXCLUDED={"script","style","noscript","svg","canvas","nav","aside","header","footer","button","dialog","select","textarea"}
VOID={"area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"}
BLOCK={"p","div","section","article","main","h1","h2","h3","h4","h5","h6","li","td","th","tr","figure","figcaption","br","hr","dt","dd","blockquote","pre","details","summary"}
def clean(value): return " ".join(value.split())

class ContentParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack=[]; self.text=[]; self.heading=[]; self.page_title=[]; self.sections=[]; self.capture_heading=None
    def in_main(self): return any(t=="main" for t,_,_ in self.stack)
    def excluded(self): return any(skip for _,skip,_ in self.stack)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs); cls=set(a.get("class","").split())
        skip=tag in EXCLUDED or bool(cls&{"crumb","nav-breadcrumb"})
        if tag not in VOID:self.stack.append((tag,skip,a))
        if tag in BLOCK and self.in_main() and not self.excluded():self.text.append(" ")
        if self.in_main() and not self.excluded() and re.fullmatch(r"h[1-6]",tag):
            self.capture_heading=(tag,a,[])
    def handle_endtag(self,tag):
        if self.capture_heading and tag==self.capture_heading[0]:
            _,a,parts=self.capture_heading; title=clean("".join(parts))
            if tag=="h1":self.page_title.append(title)
            if "data-nav-section" in a and a.get("id"):self.sections.append({"id":a["id"],"title":title})
            elif tag!="h1":
                for parent,_,pa in reversed(self.stack[:-1]):
                    if parent=="section":
                        if "data-nav-section" in pa and pa.get("id") and not any(x["id"]==pa["id"] for x in self.sections):
                            self.sections.append({"id":pa["id"],"title":title})
                        break
            self.capture_heading=None
        if tag in BLOCK and self.in_main() and not self.excluded():self.text.append(" ")
        for i in range(len(self.stack)-1,-1,-1):
            if self.stack[i][0]==tag:
                del self.stack[i:];break
    def handle_data(self,data):
        if not self.in_main() or self.excluded():return
        self.text.append(data)
        if self.capture_heading:self.capture_heading[2].append(data)
    def handle_startendtag(self,tag,attrs):
        self.handle_starttag(tag,attrs)
        if tag not in VOID:self.handle_endtag(tag)

records={}
anchors={}
def walk(items,parents=()):
    for e in items:
        if "items" in e:walk(e["items"],parents+(e["title"],))
        elif "path" in e:
            path,sep,fragment=e["path"].partition("#")
            if sep:
                anchors.setdefault(path,[]).append({"id":fragment,"title":e["title"],"aliases":e.get("aliases","")})
            else:
                if path in records:raise ValueError("Duplicate primary path: "+path)
                records[path]={**e,"group":" / ".join(parents)}
walk(CATALOGUE)
actual={"index.html",*(str(p.relative_to(ROOT)) for p in (ROOT/"pages").glob("*.html"))}
if set(records)!=actual:
    raise SystemExit("Search catalogue mismatch. Missing: "+str(actual-set(records))+" Unexpected: "+str(set(records)-actual))
pages=[]
for path,r in records.items():
    parser=ContentParser();parser.feed((ROOT/path).read_text(encoding="utf-8"))
    sections=parser.sections
    for anchor in anchors.get(path,[]):
        sections=[s for s in sections if s["id"]!=anchor["id"]]+[anchor]
    aliases=clean(r.get("aliases","")+" "+" ".join(s.get("title","")+" "+s.get("aliases","") for s in sections))
    pages.append({"path":path,"title":r["title"],"pageTitle":" ".join(parser.page_title),"group":r["group"],"number":r.get("number",""),"aliases":aliases,"text":clean("".join(parser.text)),"sections":sections})
out=ROOT/"assets"/"search-index.json"
out.write_text(json.dumps({"version":1,"pages":pages},ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
print(f"Indexed {len(pages)} pages, {sum(len(p['text'].split()) for p in pages):,} content words, {out.stat().st_size:,} bytes.")
