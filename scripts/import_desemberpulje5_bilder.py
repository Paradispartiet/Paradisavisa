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

ALLOWED=json.loads("{\"3\":\"REMA 1000 Supermarket interior grocery store Tønsberg, Norway 2017-11-03 cashier checkout a.jpg\",\"6\":\"Participation of Stéphane Séjourné, in the Implementation Dialogue on the EU Delivery Act (P-070046-00-01).jpg\",\"8\":\"BST smestad oslo IMG 6361 all operators.JPG\",\"9\":\"Sánchez Scholz Costa October 2022.jpg\",\"11\":\"001 Car factory assembly line - Opel factory in Gliwice, Poland.jpg\",\"12\":\"German rail now being used to help deliver Army Preposition Stocks-2 from Mannheim to Grafenwoehr (7091152).jpg\",\"13\":\"Navanethem PILLAY and Luisa MORGANTINI.jpg\",\"14\":\"Warburg's effect.png\",\"15\":\"Plongeur évoluant au-dessus d'algues laminaires à Molène (Ifremer 00753-86499 - 44335).jpg\"}")
ARTICLES={3:"prisveksten-november",6:"eu-produktsikkerhet-netthandel",11:"europeiske-bildeleprodusenter"}
MARKER="<p>Hovedbilde avventer lisens- og filkontroll.</p>"
def main():
    p,n=read(P),read(N)
    require(len(p)==9 and {str(a["id"]) for a in p}==set(ALLOWED),"Invalid selection")
    require(len(n)==6 and {x["selectionId"] for x in n}=={8,9,12,13,14,15},"Invalid notes")
    errors=[]
    for a in p:
        i=a["id"]
        try:
            require(a["commonsFilename"]==ALLOWED[str(i)] and a["importAllowed"] is True,"Unapproved source")
            require(a["credit"] and a["licenseUrl"] and a["caption"],"Missing rights")
            dest=BASE/"bilder"/f"desemberpulje-5-{i:02d}.webp"
            url=source_url(a)
            if a.get("localFileVerified"):
                require(dest.is_file() and sha(dest.read_bytes())==a["sha256"],"Existing file mismatch")
            else:
                raw=download(url)
                data,w,h=convert(raw)
                require(not dest.exists() or dest.read_bytes()==data,"Refusing overwrite")
                dest.parent.mkdir(parents=True,exist_ok=True)
                dest.write_bytes(data)
                a.update(src=url,localPath=dest.relative_to(ROOT).as_posix(),sha256=sha(data),sourceSha256=sha(raw),bytes=len(data),width=w,height=h,localFileVerified=True,imageReady=False,approved=False,status="lokalt-lagret-avventer-visuell-kontroll")
            if i in ARTICLES:
                page=BASE/(ARTICLES[i]+".html")
                h=page.read_text(encoding="utf-8")
                if MARKER in h:
                    require(h.count(MARKER)==1,"Duplicate placeholder")
                    fig=figure(a)
                    page.write_text(h.replace(MARKER,fig),encoding="utf-8")
                else:
                    require(f'data-image-id="{i}"' in h,"Missing figure")
            else:
                next(x for x in n if x["selectionId"]==i)["imageCandidate"]=dict(a)
        except Exception as e:
            errors.append({"id":i,"error":str(e)})
    write(P,p);write(N,n)
    write(ROOT/"redaksjon/utkast/2026-12-10-desemberpulje-5-bildeimport.json",{"verified":[a["id"] for a in p if a.get("localFileVerified")],"errors":errors,"visualApproval":False,"published":False})
    print("Import errors:",errors)
def selftest():
    b=io.BytesIO()
    Image.new("RGB",(1200,1800)).save(b,"PNG")
    data,w,h=convert(b.getvalue())
    require((w,h)==(1067,1600),"Portrait resize")
    require(not allowed("https://upload.wikimedia.org.example.org/a"),"Host allowlist")
    require(source_url({"commonsFilename":"Warburg's effect.png"}).endswith("Warburg%27s_effect.png"),"PNG filename")
    require(not allowed("http://upload.wikimedia.org/a"),"HTTPS required")
    print("4 isolated checks passed")
if __name__=="__main__":
    if "--self-test" in sys.argv: selftest()
    else: main()
