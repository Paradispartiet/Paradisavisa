import hashlib, html, io, json, sys, urllib.request
from pathlib import Path
from urllib.parse import quote, urlsplit
from PIL import Image, ImageOps
ROOT=Path(__file__).resolve().parents[1]
P=ROOT/"redaksjon/utkast/2026-12-10-bildeoppgradering-pulje2.json"
BASE=ROOT/"redaksjon/forhandsvisning/bildeoppgradering-2026-12-10"
HOSTS={"upload.wikimedia.org","thumb.wikimedia.org","mnd-assets.mynewsdesk.com"}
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
        require("/" not in name and name.lower().endswith(".jpg"),"Invalid Commons filename")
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
        require(f.headers.get_content_type().startswith("image/") or (f.geturl().startswith("https://mnd-assets.mynewsdesk.com/") and f.headers.get_content_type()=="application/octet-stream"),"Non-image response")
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
    return ('<figure class="av-figur av-hovedbilde" data-image-id="'+str(a["id"])+'"><img src="'+esc(src)+'" alt="'+esc(a["caption"])+'" width="'+str(a["width"])+'" height="'+str(a["height"])+'" loading="eager" style="width:100%;max-height:640px;height:auto;object-fit:contain"><figcaption>'+esc(a["caption"])+' Foto: '+esc(a["credit"])+'. <a href="'+esc(a["licenseUrl"])+'">'+esc(a["license"])+'</a>. <a href="'+esc(a["source"])+'">Originalkilde</a>. Konvertert til WebP, eventuelt nedskalert, uten ytterligere beskjæring.</figcaption></figure>')

def main():
    p=read(P)
    require({a["id"] for a in p["assets"]}=={"juleroser","heroeya","fensfeltet","flyruter"},"Unexpected candidates")
    errors=[]
    for a in p["assets"]:
        try:
            require(a.get("credit") and a.get("licenseUrl") and a.get("source"),"Missing rights")
            raw=download(source_url(a))
            if a.get("preserveBytes"):
                with Image.open(io.BytesIO(raw)) as im:
                    require(im.format=="JPEG" and im.size==(a["expectedWidth"],a["expectedHeight"]),"Original JPEG metadata mismatch")
                    w,h=im.size
                    im.verify()
                data=raw
                dest=BASE/(a["id"]+".jpg")
                require(sha(data)==sha(raw),"Original altered")
            else:
                data,w,h=convert(raw)
                require(w>=1000 and w>h,"Landscape quality gate")
                dest=BASE/(a["id"]+".webp")
            require(not dest.exists() or dest.read_bytes()==data,"Refusing overwrite")
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_bytes(data)
            a.update(localPath=dest.relative_to(ROOT).as_posix(),width=w,height=h,bytes=len(data),sha256=sha(data),sourceSha256=sha(raw),localFileVerified=True,approved=False)
            print(a["id"],w,h,sha(data))
        except Exception as e:
            errors.append({"id":a["id"],"error":str(e)})
    p["importErrors"]=errors
    p["status"]="importert-avventer-visuell-kontroll" if not errors else "delvis-importert"
    write(P,p)
    print("IMPORT",errors)
if __name__=="__main__":
    main()
