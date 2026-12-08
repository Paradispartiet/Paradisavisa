"""Import only explicitly cleared portraits; use the publisher-linked public JPEG variant when the original fails."""
import hashlib, html, io, json, sys, urllib.request
from pathlib import Path
from urllib.parse import quote, urlsplit
from PIL import Image, ImageOps
ROOT=Path(__file__).resolve().parents[1]
P=ROOT/"redaksjon/utkast/2026-12-08-desemberpulje-2-bildeplan.json"
C=ROOT/"redaksjon/utkast/2026-12-08-desemberpulje-2-kontroll.json"
N=ROOT/"redaksjon/utkast/2026-12-08-desemberpulje-2-notiser.json"
BASE=ROOT/"utkast/2026-12-08"
HOSTS={"upload.wikimedia.org","thumb.wikimedia.org","kommunikasjon.ntb.no"}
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
        name=a["commonsFilename"]
        require("/" not in name and name.endswith(".jpg"),"Invalid Commons filename")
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
    return ('<figure class="av-figur av-hovedbilde" data-image-id="'+str(a["id"])+'"><img src="'+esc(src)+'" alt="'+esc("Arkivfoto av "+a["person"])+'" width="'+str(a["width"])+'" height="'+str(a["height"])+'" loading="eager" style="width:100%;max-height:640px;height:auto;object-fit:contain"><figcaption>'+esc(a["caption"])+' Foto: '+esc(a["credit"])+'. <a href="'+esc(a["licenseUrl"])+'">'+esc(a["license"])+'</a>. <a href="'+esc(a["source"])+'">Originalkilde</a>. Nedskalert og konvertert til WebP uten beskjæring.</figcaption></figure>')
def main():
    p,c,n=read(P),read(C),read(N)
    require({a["id"] for a in p["assets"]}=={1,2,3,6,7,10},"Invalid manifest")
    errors=[]; confirmed=[]
    for a in p["assets"]:
        i=a["id"]
        if not a.get("importAllowed"):
            require(not a.get("localFileVerified"),"Blocked image must not be marked verified")
            continue
        try:
            require(a.get("credit") and a.get("licenseUrl") and a.get("source"),"Incomplete rights metadata")
            dest=BASE/"bilder"/f"desemberpulje-2-{i:02d}.webp"
            if a.get("localFileVerified"):
                require(dest.is_file() and sha(dest.read_bytes())==a["sha256"],"Existing file mismatch")
            else:
                url=source_url(a);raw=download(url);data,w,h=convert(raw)
                require(not dest.exists() or dest.read_bytes()==data,"Refusing overwrite")
                a.update({"src":url,"localPath":dest.relative_to(ROOT).as_posix(),"sha256":sha(data),"sourceSha256":sha(raw),"bytes":len(data),"width":w,"height":h,"localFileVerified":True,"status":"lokalt-lagret-ikke-visuelt-godkjent","imageReady":False})
                dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
            x=next(x for x in c["articles"]+c["notices"] if x["id"]==i)
            if "path" in x:
                article=ROOT/x["path"];require(article.parent==BASE,"Invalid article path")
                h=article.read_text(encoding="utf-8")
                marker='<figure class="av-figur av-hovedbilde" data-image-id="'+str(i)+'">'
                if marker not in h:
                    require(h.count('<div class="av-prosa">')==1,"Article insertion point")
                    h=h.replace('<div class="av-prosa">',figure(a)+'<div class="av-prosa">',1)
                    article.write_text(h,encoding="utf-8")
            else:
                note=next(y for y in n if y["selectionId"]==i)
                note["imageCandidate"]={**a,"motif":x["imageMotif"]}
            x["imagePlan"]=a;x["imageReady"]=bool(a.get("localVisualChecked"))
            confirmed.append(i)
        except Exception as e:
            a["localFileVerified"]=False
            errors.append({"id":i,"error":str(e)})
    p["importErrors"]=errors;p["confirmedIds"]=confirmed
    p["status"]="lokal-import-kontrollert" if len(confirmed)==6 else "delvis-lokal-import"
    c["limitations"]=f"{len(confirmed)}/6 lokale filer verifisert; {sum(bool(a.get('localVisualChecked')) for a in p['assets'])}/6 visuelt kontrollert. Redaktørgodkjenning og nettleserkontroll gjenstår. Ingen publisering."
    write(P,p);write(C,c);write(N,n)
    print("LOCAL",confirmed,"ERRORS",errors)
    # 2026-12-08: retry the exact public press-image URL after the download endpoint returned HTML.
def selftest():
    b=io.BytesIO();Image.new("RGB",(1200,1800)).save(b,"PNG")
    d,w,h=convert(b.getvalue())
    require((w,h)==(1067,1600) and d[:4]==b"RIFF","Portrait resize")
    require(not allowed("https://upload.wikimedia.org.example.org/a"),"Host allowlist")
    require(source_url({"commonsFilename":"Marit_Kristine_Vea.jpg"}).endswith("Marit_Kristine_Vea.jpg"),"Commons filename")
    print("3 isolated checks passed")
if __name__=="__main__": selftest() if "--self-test" in sys.argv else main()
