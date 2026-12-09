import hashlib, html, io, json, sys, urllib.request
from pathlib import Path
from urllib.parse import quote, urlsplit
from PIL import Image, ImageOps
ROOT=Path(__file__).resolve().parents[1]
P=ROOT/"redaksjon/utkast/2026-12-09-desemberpulje-4-bildeplan.json"
N=ROOT/"redaksjon/utkast/2026-12-09-desemberpulje-4-notiser.json"
BASE=ROOT/"utkast/2026-12-09/desemberpulje-4"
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
    return ('<figure class="av-figur av-hovedbilde" data-image-id="'+str(a["id"])+'"><img src="'+esc(src)+'" alt="'+esc(a["caption"])+'" width="'+str(a["width"])+'" height="'+str(a["height"])+'" loading="eager" style="width:100%;max-height:640px;height:auto;object-fit:contain"><figcaption>'+esc(a["caption"])+' Foto: '+esc(a["credit"])+'. <a href="'+esc(a["licenseUrl"])+'">'+esc(a["license"])+'</a>. <a href="'+esc(a["source"])+'">Originalkilde</a>. Konvertert til WebP, eventuelt nedskalert, uten ytterligere beskjæring.</figcaption></figure>')
def main():
    p,n=read(P),read(N)
    require({a["id"] for a in p["assets"]}=={1,2,3,4,7,8},"Invalid manifest")
    allowed_names={"1":"Cecilie Myrseth, 2025 (cropped).jpg","2":"Thibaut Bruttin at IJF 2026 01.jpg","3":"Spotify HK Stockholm.jpg","4":"Emirates A330's at Dubai International Airport.JPG","7":"Biodynamisk kulturlandskap på Ramme Gård.JPG","8":"Hong Kong Rainstorm - Flickr - tallkev.jpg"}
    confirmed=[]
    errors=[]
    for a in p["assets"]:
        i=a["id"]
        try:
            require(a.get("importAllowed") is True and a["commonsFilename"]==allowed_names[str(i)],"Unexpected source")
            require(a.get("credit") and a.get("licenseUrl") and a.get("source"),"Missing rights")
            dest=BASE/"bilder"/f"desemberpulje-4-{i:02d}.webp"
            if a.get("localFileVerified"):
                require(dest.is_file() and sha(dest.read_bytes())==a["sha256"],"Existing file mismatch")
            else:
                url=source_url(a)
                raw=download(url)
                data,w,h=convert(raw)
                require(not dest.exists() or dest.read_bytes()==data,"Refusing overwrite")
                dest.parent.mkdir(parents=True,exist_ok=True)
                dest.write_bytes(data)
                a.update(src=url,localPath=dest.relative_to(ROOT).as_posix(),sha256=sha(data),sourceSha256=sha(raw),bytes=len(data),width=w,height=h,localFileVerified=True,imageReady=False,status="lokalt-lagret-ikke-visuelt-godkjent")
            pages=[BASE/"index.html"]
            if i in (1,2,3,4):
                pages.append(BASE/({1:"norske-kritiske-raavarer.html",2:"pressefrihet-rsf.html",3:"spotify-nedbemanning.html",4:"flyruter-midtosten.html"}[i]))
            for page in pages:
                h=page.read_text(encoding="utf-8")
                marker=f"<!-- IMAGE-{i} -->"
                if marker in h:
                    require(h.count(marker)==1,"Duplicate placeholder")
                    page.write_text(h.replace(marker,figure(a)),encoding="utf-8")
                else:
                    require(f'data-image-id="{i}"' in h,"Missing figure")
            if i in (7,8):
                next(x for x in n if x["selectionId"]==i)["imageCandidate"]=dict(a)
            confirmed.append(i)
        except Exception as e:
            errors.append({"id":i,"error":str(e)})
    p["confirmedIds"]=confirmed
    p["importErrors"]=errors
    p["status"]="lokal-import-kontrollert" if len(confirmed)==6 else "delvis-lokal-import"
    write(P,p);write(N,n)
    print("LOCAL",confirmed,"ERRORS",errors)
    return len(confirmed)==6

def selftest():
    b=io.BytesIO()
    Image.new("RGB",(1200,1800)).save(b,"PNG")
    d,w,h=convert(b.getvalue())
    require((w,h)==(1067,1600),"Portrait resize")
    require(not allowed("https://upload.wikimedia.org.example.org/a"),"Host allowlist")
    require(source_url({"commonsFilename":"Official portrait of Lisa Nandy MP.jpg"}).endswith("Official_portrait_of_Lisa_Nandy_MP.jpg"),"Commons URL")
    print("3 isolated checks passed")
if __name__=="__main__":
    if "--self-test" in sys.argv: selftest()
    else: main()
