import hashlib, html, io, json
from pathlib import Path
from urllib.request import Request, urlopen
from PIL import Image, ImageOps
ROOT=Path(__file__).resolve().parents[1]
P=ROOT/"redaksjon/utkast/2026-12-12-desemberpulje-7-reservebilder.json"
N=ROOT/"redaksjon/utkast/2026-12-12-desemberpulje-7-valgte-notiser.json"
A=ROOT/"utkast/2026-12-12/ungdomsoppror-dyrtid.html"
R=ROOT/"redaksjon/utkast/2026-12-12-desemberpulje-7-reserveimport.json"
EXPECTED=json.loads("[{\"id\":2,\"src\":\"https://upload.wikimedia.org/wikipedia/commons/9/91/Greta_Thunberg_in_School_strike_for_the_climate.jpg\",\"sourceSha1\":\"3ba656992775a1198200cf8252df64f4d16bf158\",\"localPath\":\"utkast/2026-12-12/bilder/desemberpulje-7-02-arkiv.webp\"},{\"id\":7,\"src\":\"https://upload.wikimedia.org/wikipedia/commons/1/1a/CSIRO_ASKAP_2010.jpg\",\"sourceSha1\":\"3d60b542ba7b57b316077f296c2eff45d47c4041\",\"localPath\":\"utkast/2026-12-12/bilder/desemberpulje-7-07-arkiv.webp\"}]")
def require(ok,msg):
    if not ok: raise ValueError(msg)
def read(p): return json.loads(p.read_text(encoding="utf-8"))
def write(p,x): p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def main():
    plan,notes=read(P),read(N)
    require(len(plan)==2 and len(notes)==1 and notes[0]["selectionId"]==7,"Selection")
    for x,e in zip(plan,EXPECTED):
        require(all(x[k]==v for k,v in e.items()),"Source or path mismatch")
    outputs=[]
    for x in plan:
        with urlopen(Request(x["src"],headers={"User-Agent":"Paradisavisa/1.0 editorial image importer (Wikimedia Commons)"}),timeout=60) as f:
            require(f.geturl().startswith("https://upload.wikimedia.org/"),"Redirect")
            raw=f.read(10_000_001)
        require(len(raw)<=10_000_000 and hashlib.sha1(raw).hexdigest()==x["sourceSha1"],"Source SHA1 mismatch")
        with Image.open(io.BytesIO(raw)) as im:
            im=ImageOps.exif_transpose(im).convert("RGB")
            im.thumbnail((1600,1600),Image.Resampling.LANCZOS)
            b=io.BytesIO();im.save(b,"WEBP",quality=88,method=6)
            data=b.getvalue();w,h=im.size
        with Image.open(io.BytesIO(data)) as im: im.load();require(im.size==(w,h),"Decode")
        dest=ROOT/x["localPath"]
        require(not dest.exists() or dest.read_bytes()==data,"Refusing overwrite")
        outputs.append((dest,data))
        x.update(width=w,height=h,bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),repositoryFileVerified=True,imageReady=False,approved=False,status="importert-avventer-lokal-visuell-kontroll")
    img=plan[0];esc=lambda s:html.escape(str(s),quote=True)
    article=A.read_text(encoding="utf-8")
    marker="<p>Individuell KI-illustrasjon produsert; filoverføring til GitHub gjenstår.</p>"
    figure='<figure class="av-figur av-hovedbilde" data-image-id="2"><img src="bilder/'+esc(Path(img["localPath"]).name)+'" alt="'+esc(img["caption"])+'" width="'+str(img["width"])+'" height="'+str(img["height"])+'"><figcaption>'+esc(img["caption"])+' Bilde: '+esc(img["credit"])+' · <a href="'+esc(img["licenseUrl"])+'">'+esc(img["license"])+'</a> · <a href="'+esc(img["source"])+'">Originalkilde</a>. Konvertert til WebP uten beskjæring.</figcaption></figure>'
    if marker in article: require(article.count(marker)==1,"Placeholder");article=article.replace(marker,figure)
    else: require(figure in article,"Unexpected existing figure")
    for dest,data in outputs: dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
    notes[0]["originalGeneratedImageCandidate"]=notes[0].get("originalGeneratedImageCandidate",notes[0]["imageCandidate"])
    notes[0]["imageCandidate"]=plan[1]
    A.write_text(article,encoding="utf-8");write(P,plan);write(N,notes)
    write(R,{"verified":[2,7],"originalGeneratedImagesPreserved":True,"editorTextApproved":True,"finalVisualCheck":False,"published":False})
    print("2/2 downloaded, original source SHA1 verified, converted and decoded")
if __name__=="__main__": main()
