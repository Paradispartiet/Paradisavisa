"""One-branch, fail-closed editorial image import. No publication."""
import hashlib
import html
import io
import json
import re
import sys
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit
from PIL import Image, ImageOps
ROOT=Path(__file__).resolve().parents[1]
REG=ROOT/"redaksjon/utkast/2026-12-07-desemberpulje-1-bilder.json"
CTL=ROOT/"redaksjon/utkast/2026-12-07-desemberpulje-1-kontroll.json"
NOTES=ROOT/"redaksjon/utkast/2026-12-07-desemberpulje-1-notiser.json"
BASE=ROOT/"utkast/2026-12-07"
HOSTS={"thumb.wikimedia.org","upload.wikimedia.org","assets.science.nasa.gov"}
MAX_BYTES=24*1024*1024
Image.MAX_IMAGE_PIXELS=100_000_000
def require(ok,msg):
    if not ok: raise ValueError(msg)
def allowed(url):
    p=urlsplit(url)
    return p.scheme=="https" and p.hostname in HOSTS and not p.username and not p.password
class SafeRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        require(allowed(newurl),"Redirect outside approved image hosts")
        return super().redirect_request(req,fp,code,msg,headers,newurl)
def download(url):
    require(allowed(url),"Unapproved host")
    req=urllib.request.Request(url,headers={"User-Agent":"Paradisavisa-EditorialImageImport/1.0 (https://github.com/Paradispartiet/Paradisavisa)","Accept":"image/*"})
    with urllib.request.build_opener(SafeRedirect()).open(req,timeout=35) as f:
        require(allowed(f.geturl()),"Unexpected response host")
        require(f.headers.get_content_type().startswith("image/"),"Not image MIME")
        b=f.read(MAX_BYTES+1)
        require(0<len(b)<=MAX_BYTES,"Image size outside limit")
        return b
def convert(b):
    with Image.open(io.BytesIO(b)) as im: im.verify()
    with Image.open(io.BytesIO(b)) as im:
        im=ImageOps.exif_transpose(im)
        require(im.width>=320 and im.height>=200,"Image too small")
        im.thumbnail((1600,1600),Image.Resampling.LANCZOS)
        im=im.convert("RGB")
        size=im.size
        out=io.BytesIO()
        im.save(out,"WEBP",quality=88,method=6)
    data=out.getvalue()
    with Image.open(io.BytesIO(data)) as im:
        require(im.format=="WEBP" and im.size==size,"WebP check failed")
        im.verify()
    return data,size
def sha(b): return hashlib.sha256(b).hexdigest()
def read(p): return json.loads(p.read_text(encoding="utf-8"))
def dump(x): return json.dumps(x,ensure_ascii=False,indent=2)+"\n"
def patch(src,old,new):
    marker='src="'+html.escape(old,quote=True)+'"'
    require(src.count(marker)==1,"Expected exactly one image link")
    return src.replace(marker,'src="'+html.escape(new,quote=True)+'"',1)
def selftest():
    buf=io.BytesIO()
    Image.new("RGB",(1800,900),(90,100,110)).save(buf,"PNG")
    b,size=convert(buf.getvalue())
    require(size==(1600,800) and b[:4]==b"RIFF","Resize failed")
    require(patch('<img src="https://example.org/a?x=1&amp;y=2">',"https://example.org/a?x=1&y=2","bilder/test.webp")=='<img src="bilder/test.webp">',"Escaped URL failed")
    require(not allowed("https://upload.wikimedia.org.evil.example/a"),"Host check failed")
    print("3 isolated checks passed")
def main():
    reg,ctl,notes=read(REG),read(CTL),read(NOTES)
    assets=reg["assets"]
    require(len(assets)==15 and len({a["id"] for a in assets})==15,"Unexpected manifest")
    require(not reg["pendingIds"],"Unresolved image sources")
    files={}
    index=BASE/"index.html"
    index_html=index.read_text(encoding="utf-8")
    note_ids={17:"oslofjorden",19:"haandball-sveits",22:"porsche-airbag"}
    errors=[]
    for a in assets:
        i=a["id"]
        try:
            entry=next(x for x in ctl["articles"]+ctl["notices"] if x["id"]==i)
            if a.get("localFileVerified"):
                p=ROOT/a["localPath"]
                require(p.is_file() and sha(p.read_bytes())==a["sha256"],"Existing image checksum mismatch")
                continue
            raw=download(a["src"])
            data,(w,h)=convert(raw)
            name=f"desemberpulje-1-{i:02d}.webp"
            dest=BASE/"bilder"/name
            require(not dest.exists() or dest.read_bytes()==data,"Refusing to overwrite existing image")
            rel="bilder/"+name
            if i in note_ids:
                n=next(x for x in notes if note_ids[i] in x["id"])
                updated=patch(index_html,a["src"],rel)
            else:
                article=ROOT/entry["path"]
                require(article.parent==BASE,"Unexpected article directory")
                updated=patch(article.read_text(encoding="utf-8"),a["src"],rel)
            meta={"storage":"local","localFileVerified":True,"localPath":dest.relative_to(ROOT).as_posix(),"sha256":sha(data),"sourceSha256":sha(raw),"bytes":len(data),"width":w,"height":h,"modifications":"Nedskalert og konvertert til WebP; ingen beskjæring."}
            a.update(meta)
            entry["imageSource"].update(meta)
            entry["imageReady"]=False
            if i in note_ids:
                index_html=updated
                n["imageCandidate"].update(meta)
                n["imageCandidate"]["status"]="lokalt-lagret-ikke-godkjent"
            else:
                files[article]=updated.replace("Lokal bildekopi, nettleserkontroll og endelig redaksjonell godkjenning gjenstår.","Lokal bildekopi er kontrollert. Nettleserkontroll og endelig redaksjonell godkjenning gjenstår.").replace("Nedskalert forhåndsvisning uten redaksjonell beskjæring.","Nedskalert og konvertert til WebP, uten redaksjonell beskjæring.")
            files[dest]=data
            print(f"OK {i}: {w}x{h}, {len(data)} bytes, {sha(data)}")
        except Exception as e:
            errors.append({"id":i,"error":str(e)})
            print(f"BLOCKED {i}: {e}")
    count=sum(bool(a.get("localFileVerified")) for a in assets)
    reg["status"]="lokale-filer-kontrollert" if count==15 else "delvis-lokal-import"
    reg["importErrors"]=errors
    ctl["limitations"]=f"{count}/15 lokale bildefiler kontrollert. Visuell sluttkontroll, full rettighetskontroll og publiseringsgodkjenning gjenstår. Ingen publiseringsregistre endret."
    files.update({REG:dump(reg),CTL:dump(ctl),NOTES:dump(notes),index:index_html})
    for p,b in files.items():
        p.parent.mkdir(parents=True,exist_ok=True)
        if isinstance(b,bytes): p.write_bytes(b)
        else: p.write_text(b,encoding="utf-8")
    print(f"LOCAL {count}/15; publication unchanged")
if __name__=="__main__":
    selftest() if "--self-test" in sys.argv else main()
