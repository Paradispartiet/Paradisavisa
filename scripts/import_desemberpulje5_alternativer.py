import hashlib, html, io, json, sys, urllib.request
from pathlib import Path
from urllib.parse import quote, urlsplit
from PIL import Image, ImageOps
ROOT=Path(__file__).resolve().parents[1]
P=ROOT/"redaksjon/utkast/2026-12-10-desemberpulje-5-bildeplan.json"
N=ROOT/"redaksjon/utkast/2026-12-10-desemberpulje-5-notiser.json"
BASE=ROOT/"utkast/2026-12-10"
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
    return a["downloadCandidate"]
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
        im=im.convert("RGB")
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


ALT=ROOT/"redaksjon/utkast/2026-12-10-desemberpulje-5-bildealternativer.json"
EXPECTED=json.loads("{\"3\":\"Shopping in a store aisle with a cart during the day undefined.jpg\",\"8\":\"Mobile Antenna Mast in Hurdal.JPG\",\"14\":\"Metastatic Melanoma Cells Nci-vol-9872-300.jpg\"}")
def alternatives():
    candidates=read(ALT)
    require(len(candidates)==3 and {str(a["id"]) for a in candidates}==set(EXPECTED),"Wrong selection")
    errors=[]
    for a in candidates:
        try:
            i=a["id"]
            require(a["commonsFilename"]==EXPECTED[str(i)] and a["importAllowed"] is True,"Unapproved image")
            require(a["credit"] and a["licenseUrl"] and a["caption"],"Missing rights")
            dest=BASE/"bilder"/f"desemberpulje-5-{i:02d}-alternativ.webp"
            url=source_url(a)
            raw=download(url)
            data,w,h=convert(raw)
            require(not dest.exists() or dest.read_bytes()==data,"Refusing overwrite")
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_bytes(data)
            a.update(src=url,localPath=dest.relative_to(ROOT).as_posix(),sha256=sha(data),sourceSha256=sha(raw),bytes=len(data),width=w,height=h,localFileVerified=True,imageReady=False,approved=False,status="alternativ-importert-avventer-visuell-kontroll")
        except Exception as e:
            errors.append({"id":a["id"],"error":str(e)})
    write(ALT,candidates)
    write(ROOT/"redaksjon/utkast/2026-12-10-desemberpulje-5-alternativimport.json",{"verified":[a["id"] for a in candidates if a.get("localFileVerified")],"errors":errors,"published":False})
    print("Errors:",errors)
if __name__=="__main__":
    alternatives()
