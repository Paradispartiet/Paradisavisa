import hashlib, html, io, json, sys, urllib.request
from pathlib import Path
from urllib.parse import quote, urlsplit
from PIL import Image, ImageOps
ROOT=Path(__file__).resolve().parents[1]
P=ROOT/"redaksjon/utkast/2026-12-12-desemberpulje-6-bildeplan.json"
N=ROOT/"redaksjon/utkast/2026-12-12-desemberpulje-6-valgte-notiser.json"
BASE=ROOT/"utkast/2026-12-12"
HOSTS={"upload.wikimedia.org","thumb.wikimedia.org"}
Image.MAX_IMAGE_PIXELS=100_000_000
LIMIT=24*1024*1024
def require(ok,msg):
    if not ok: raise ValueError(msg)
def sha(data): return hashlib.sha256(data).hexdigest()
def allowed(url):
    p=urlsplit(url)
    return p.scheme=="https" and p.hostname in HOSTS and not p.username and not p.password and p.port in (None,443)
def source_url(a):
    if a.get("commonsFilename"):
        name=a["commonsFilename"].replace(" ","_")
        require("/" not in name and name.lower().endswith((".jpg",".png")),"Invalid Commons filename")
        h=hashlib.md5(name.encode("utf-8")).hexdigest()
        return "https://upload.wikimedia.org/wikipedia/commons/"+h[0]+"/"+h[:2]+"/"+quote(name,safe="")
    return a["src"]
class SafeRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        require(allowed(newurl),"Unapproved redirect")
        return super().redirect_request(req,fp,code,msg,headers,newurl)
def download(url):
    require(allowed(url),"Unapproved source")
    req=urllib.request.Request(url,headers={"User-Agent":"Paradisavisa-EditorialImageImport/1.0 (https://github.com/Paradispartiet/Paradisavisa)","Accept":"image/*"})
    with urllib.request.build_opener(SafeRedirect()).open(req,timeout=40) as f:
        require(allowed(f.geturl()),"Unexpected host")
        require(f.headers.get_content_type().startswith("image/"),"Non-image response")
        raw=f.read(LIMIT+1)
        require(0<len(raw)<=LIMIT,"File size")
        return raw
def convert(raw):
    with Image.open(io.BytesIO(raw)) as im: im.verify()
    with Image.open(io.BytesIO(raw)) as im:
        im=ImageOps.exif_transpose(im)
        require(im.width>=320 and im.height>=320,"Too small")
        im.thumbnail((1600,1600),Image.Resampling.LANCZOS)
        if im.mode in ("RGBA","LA") or "transparency" in im.info:
            rgba=im.convert("RGBA")
            bg=Image.new("RGBA",rgba.size,"white")
            bg.alpha_composite(rgba)
            im=bg.convert("RGB")
        else: im=im.convert("RGB")
        w,h=im.size
        out=io.BytesIO()
        im.save(out,"WEBP",quality=88,method=6)
    data=out.getvalue()
    with Image.open(io.BytesIO(data)) as im:
        require(im.format=="WEBP" and im.size==(w,h),"WebP validation")
        im.verify()
    return data,w,h
def read(p): return json.loads(p.read_text(encoding="utf-8"))
def write(p,x): p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def figure(a):
    esc=lambda v:html.escape(str(v),quote=True)
    src="bilder/"+Path(a["localPath"]).name
    return ('<figure class="av-figur av-hovedbilde" data-image-id="'+str(a["id"])+'"><img src="'+esc(src)+'" alt="'+esc(a["caption"])+'" width="'+str(a["width"])+'" height="'+str(a["height"])+'" loading="eager" style="width:100%;max-height:640px;height:auto;object-fit:contain"><figcaption>'+esc(a["caption"])+' Bilde: '+esc(a["credit"])+'. <a href="'+esc(a["licenseUrl"])+'">'+esc(a["license"])+'</a>. <a href="'+esc(a["source"])+'">Originalkilde</a>. Konvertert til WebP, eventuelt nedskalert, uten ytterligere beskjæring.</figcaption></figure>')


EXPECTED={a["id"]:a["src"] for a in json.loads("[{\"id\":7,\"slug\":\"trondheim-spektrum-brann\",\"source\":\"https://commons.wikimedia.org/wiki/File:Trondheim_Spektrum,_2026.jpg\",\"src\":\"https://upload.wikimedia.org/wikipedia/commons/a/a9/Trondheim_Spektrum%2C_2026.jpg\",\"credit\":\"Ssu / Wikimedia Commons\",\"license\":\"CC BY-SA 4.0\",\"licenseUrl\":\"https://creativecommons.org/licenses/by-sa/4.0/\",\"caption\":\"Trondheim Spektrum, 29. mars 2026. Arkivfoto fra før brannen; viser ikke brannskadene.\",\"type\":\"foto\",\"licenseCheckedDate\":\"2026-12-12\",\"sourceVisualChecked\":true,\"importAllowed\":true,\"localFileVerified\":false,\"imageReady\":false,\"approved\":false},{\"id\":8,\"source\":\"https://commons.wikimedia.org/wiki/File:NIH_Clinical_Research_Center_aerial.jpg\",\"src\":\"https://upload.wikimedia.org/wikipedia/commons/archive/0/00/20260214202429%21NIH_Clinical_Research_Center_aerial.jpg\",\"credit\":\"National Institutes of Health (NIH)\",\"license\":\"Public domain (amerikansk føderalt arbeid)\",\"licenseUrl\":\"https://creativecommons.org/publicdomain/mark/1.0/\",\"caption\":\"NIH Clinical Research Center i Bethesda, 2008. Arkivfoto; viser ikke et bestemt prosjekt med forsinket finansiering.\",\"type\":\"foto\",\"revisionNote\":\"2011-opplastingen fra NIH-bildebanken valgt fremfor 2026-versjonen fra en medieserver.\",\"licenseCheckedDate\":\"2026-12-12\",\"sourceVisualChecked\":true,\"importAllowed\":true,\"localFileVerified\":false,\"imageReady\":false,\"approved\":false},{\"id\":10,\"slug\":\"tre-uloste-matematiske-problemer\",\"source\":\"https://commons.wikimedia.org/wiki/File:Ulam_spiral_howto_prime_numbers_with_circles.svg\",\"src\":\"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Ulam_spiral_howto_prime_numbers_with_circles.svg/1280px-Ulam_spiral_howto_prime_numbers_with_circles.svg.png\",\"credit\":\"Wittiko / Wikimedia Commons\",\"license\":\"CC0 1.0\",\"licenseUrl\":\"https://creativecommons.org/publicdomain/zero/1.0/\",\"caption\":\"Primtall fra 1 til 49 markert i en Ulam-spiral. Illustrasjonen viser et mønster, ikke et bevis for primtallstvillingformodningen.\",\"type\":\"illustrasjon\",\"licenseCheckedDate\":\"2026-12-12\",\"sourceVisualChecked\":true,\"importAllowed\":true,\"localFileVerified\":false,\"imageReady\":false,\"approved\":false}]")}
def main():
    p,n=read(P),read(N)
    require(len(p)==3 and {a["id"] for a in p}==set(EXPECTED),"Selection mismatch")
    require(len(n)==1 and n[0]["selectionId"]==8,"Notice mismatch")
    for a in p:
        i=a["id"]
        require(a["src"]==EXPECTED[i] and a["importAllowed"] and a["credit"] and a["licenseUrl"],"Source mismatch")
        dest=BASE/"bilder"/f"desemberpulje-6-{i:02d}.webp"
        if a.get("localFileVerified"):
            require(dest.exists() and sha(dest.read_bytes())==a["sha256"],"Existing image mismatch")
        else:
            raw=download(a["src"])
            data,w,h=convert(raw)
            require(not dest.exists() or dest.read_bytes()==data,"Refusing overwrite")
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_bytes(data)
            a.update(localPath=dest.relative_to(ROOT).as_posix(),sha256=sha(data),sourceSha256=sha(raw),bytes=len(data),width=w,height=h,localFileVerified=True,imageReady=False,approved=False,status="avventer-lokal-visuell-kontroll")
        if i in (7,10):
            page=BASE/(a["slug"]+".html")
            content=page.read_text(encoding="utf-8")
            marker='<div class="av-prosa">'
            require(content.count(marker)==1,"Article structure")
            if f'data-image-id="{i}"' not in content:
                page.write_text(content.replace(marker,figure(a)+marker),encoding="utf-8")
        else:
            n[0]["imageCandidate"]=dict(a)
    write(P,p);write(N,n)
    write(ROOT/"redaksjon/utkast/2026-12-12-desemberpulje-6-bildeimport.json",{"verified":[a["id"] for a in p if a.get("localFileVerified")],"errors":[],"visualApproval":False,"published":False})
    print("3/3 images imported and validated")
def selftest():
    b=io.BytesIO()
    Image.new("RGBA",(1200,1800),(0,0,0,0)).save(b,"PNG")
    data,w,h=convert(b.getvalue())
    require((w,h)==(1067,1600),"Resize")
    with Image.open(io.BytesIO(data)) as im: require(min(im.getpixel((0,0)))>245,"White diagram background")
    require(not allowed("https://upload.wikimedia.org.example.org/a"),"Host allowlist")
    require(not allowed("http://upload.wikimedia.org/a"),"HTTPS")
    print("4 isolated checks passed")
if __name__=="__main__":
    if "--self-test" in sys.argv: selftest()
    else: main()
