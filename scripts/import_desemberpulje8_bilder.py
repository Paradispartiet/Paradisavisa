import hashlib, html, io, json, re
from pathlib import Path
from urllib.parse import urlencode,urlparse
from urllib.request import Request,urlopen
from PIL import Image,ImageOps
ROOT=Path(__file__).resolve().parents[1]
P=ROOT/"redaksjon/utkast/2026-12-12-desemberpulje-8-bildekilder.json"
N=ROOT/"redaksjon/utkast/2026-12-12-desemberpulje-8-valgte-notiser.json"
R=ROOT/"redaksjon/utkast/2026-12-12-desemberpulje-8-bildeimport.json"
EXPECTED=json.loads("[{\"id\":1,\"slug\":\"tidlig-ultralyd-kapasitet-oslo\",\"filename\":\"Ullevål Sykehus, Administrasjonsbygget.jpg\",\"src\":\"https://upload.wikimedia.org/wikipedia/commons/2/20/Ullev%C3%A5l_Sykehus%2C_Administrasjonsbygget.jpg\",\"credit\":\"Johan Evensberget\",\"license\":\"CC BY-SA 4.0\",\"licenseUrl\":\"https://creativecommons.org/licenses/by-sa/4.0/\",\"caption\":\"Administrasjonsbygget ved Ullevål sykehus, 19. februar 2023. Arkivfoto, ikke av ultralydundersøkelsene.\",\"originalSize\":[2440,2266],\"source\":\"https://commons.wikimedia.org/wiki/File:Ullev%C3%A5l_Sykehus%2C_Administrasjonsbygget.jpg\",\"localPath\":\"utkast/2026-12-12/bilder/desemberpulje-8-01.webp\",\"sourceVisualChecked\":true,\"imageReady\":false,\"approved\":false,\"repositoryFileVerified\":false},{\"id\":4,\"slug\":\"ethel-caterham-117-aar\",\"filename\":\"Shipton Bellinger - High Street - geograph.org.uk - 1108304.jpg\",\"src\":\"https://upload.wikimedia.org/wikipedia/commons/1/13/Shipton_Bellinger_-_High_Street_-_geograph.org.uk_-_1108304.jpg\",\"credit\":\"Chris Talbot / Shipton Bellinger - High Street / Geograph\",\"license\":\"CC BY-SA 2.0\",\"licenseUrl\":\"https://creativecommons.org/licenses/by-sa/2.0/\",\"caption\":\"High Street i Shipton Bellinger, Ethel Caterhams fødested, 4. januar 2009. Stedsfoto, ikke et portrett eller et bilde av hennes fødehjem.\",\"originalSize\":[640,480],\"source\":\"https://commons.wikimedia.org/wiki/File:Shipton_Bellinger_-_High_Street_-_geograph.org.uk_-_1108304.jpg\",\"localPath\":\"utkast/2026-12-12/bilder/desemberpulje-8-04.webp\",\"sourceVisualChecked\":true,\"imageReady\":false,\"approved\":false,\"repositoryFileVerified\":false},{\"id\":5,\"slug\":\"guggenheim-abu-dhabi-aapner\",\"filename\":\"Frank Gehry 2006.jpg\",\"src\":\"https://upload.wikimedia.org/wikipedia/commons/a/ad/Frank_Gehry_2006.jpg\",\"credit\":\"Eric Richardson\",\"license\":\"CC BY 2.0\",\"licenseUrl\":\"https://creativecommons.org/licenses/by/2.0/\",\"caption\":\"Arkitekt Frank Gehry ved en presentasjon i Walt Disney Concert Hall i Los Angeles, 24. april 2006. Arkivfoto, ikke av det nye museet.\",\"originalSize\":[960,1280],\"sourceSha1\":\"2a2733542be2d529bec3d644572264c631a8b3ef\",\"source\":\"https://commons.wikimedia.org/wiki/File:Frank_Gehry_2006.jpg\",\"localPath\":\"utkast/2026-12-12/bilder/desemberpulje-8-05.webp\",\"sourceVisualChecked\":true,\"imageReady\":false,\"approved\":false,\"repositoryFileVerified\":false},{\"id\":7,\"slug\":\"mait-celler-lungekreft\",\"filename\":\"Healthy Human T Cell.jpg\",\"src\":\"https://upload.wikimedia.org/wikipedia/commons/6/62/Healthy_Human_T_Cell.jpg\",\"credit\":\"NIAID/NIH\",\"license\":\"Public domain (amerikansk føderalt arbeid)\",\"licenseUrl\":\"https://creativecommons.org/publicdomain/mark/1.0/\",\"caption\":\"Fargelagt elektronmikroskopbilde av en T-celle fra en frisk donor, 24. mai 2010. Illustrerer immunceller generelt; viser ikke MAIT-celler eller data fra den aktuelle studien.\",\"originalSize\":[1884,1884],\"sourceSha1\":\"09125434574cc1007eb6052ef5aa3727d30abda2\",\"source\":\"https://commons.wikimedia.org/wiki/File:Healthy_Human_T_Cell.jpg\",\"localPath\":\"utkast/2026-12-12/bilder/desemberpulje-8-07.webp\",\"sourceVisualChecked\":true,\"imageReady\":false,\"approved\":false,\"repositoryFileVerified\":false}]")
def req(ok,msg):
    if not ok: raise ValueError(msg)
def checksum_matches(expected, actual):
    return (isinstance(expected,str) and isinstance(actual,str)
            and re.fullmatch(r"[0-9a-fA-F]{40}",expected) is not None
            and re.fullmatch(r"[0-9a-fA-F]{40}",actual) is not None
            and expected.lower()==actual.lower())
def fetch(url,host,limit):
    req(urlparse(url).scheme=="https" and urlparse(url).hostname==host,"URL")
    with urlopen(Request(url,headers={"User-Agent":"Paradisavisa/1.0 (editorial media import; https://github.com/Paradispartiet/Paradisavisa)"}),timeout=90) as f:
        req(urlparse(f.geturl()).hostname==host,"Redirect")
        raw=f.read(limit+1)
    req(len(raw)<=limit,"Size limit")
    return raw
def write(p,x): p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def main():
    plan=json.loads(P.read_text(encoding="utf-8"))
    req(plan==EXPECTED,"Unexpected source plan")
    notes=json.loads(N.read_text(encoding="utf-8"))
    req(len(notes)==1 and notes[0]["selectionId"]==7,"Notice")
    outputs=[];updates=[]
    for x in plan:
        raw=fetch(x["src"],"upload.wikimedia.org",12_000_000)
        sha=hashlib.sha1(raw).hexdigest()
        if x.get("sourceSha1"):
            req(checksum_matches(x["sourceSha1"],sha),"Source SHA1 mismatch: "+x["filename"])
        else:
            query=urlencode({"action":"query","format":"json","formatversion":2,"titles":"File:"+x["filename"],"prop":"imageinfo","iiprop":"sha1|size|url"})
            info=json.loads(fetch("https://commons.wikimedia.org/w/api.php?"+query,"commons.wikimedia.org",1_000_000))["query"]["pages"][0]["imageinfo"][0]
            req(checksum_matches(info["sha1"],sha),"Commons checksum mismatch: "+x["filename"])
            req(info["size"]==len(raw),"Commons size")
        with Image.open(io.BytesIO(raw)) as source:
            req(list(source.size)==x["originalSize"],"Original dimensions")
            im=ImageOps.exif_transpose(source).convert("RGB")
            im.thumbnail((1600,1600),Image.Resampling.LANCZOS)
            b=io.BytesIO();im.save(b,"WEBP",quality=88,method=6)
            data=b.getvalue();w,h=im.size
        with Image.open(io.BytesIO(data)) as chk:
            chk.load();req(chk.size==(w,h),"Decode")
        dest=ROOT/x["localPath"]
        req(not dest.exists() or dest.read_bytes()==data,"Refuse overwrite")
        outputs.append((dest,data))
        x.update(sourceSha1=sha,sha256=hashlib.sha256(data).hexdigest(),bytes=len(data),width=w,height=h,repositoryFileVerified=True,status="importert-avventer-visuell-sluttkontroll")
        if x["id"]==7: continue
        art=ROOT/"utkast/2026-12-12"/(x["slug"]+".html")
        s=art.read_text(encoding="utf-8")
        marker="<p>Bildeavklaring gjenstår.</p>"
        req(s.count(marker)==1,"Missing unique placeholder")
        esc=lambda y:html.escape(str(y),quote=True)
        fig='<figure class="av-figur av-hovedbilde" data-image-id="'+str(x["id"])+'"><img src="bilder/'+esc(dest.name)+'" alt="'+esc(x["caption"])+'" width="'+str(w)+'" height="'+str(h)+'" style="width:100%;max-height:640px;height:auto;object-fit:contain"><figcaption>'+esc(x["caption"])+' Bilde: '+esc(x["credit"])+' · <a href="'+esc(x["licenseUrl"])+'">'+esc(x["license"])+'</a> · <a href="'+esc(x["source"])+'">Originalkilde</a>. Konvertert til WebP, eventuelt nedskalert, uten beskjæring.</figcaption></figure>'
        updates.append((art,s.replace(marker,fig)))
    for dest,data in outputs: dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
    for art,s in updates: art.write_text(s,encoding="utf-8")
    notes[0]["imageCandidate"]=next(x for x in plan if x["id"]==7)
    write(N,notes);write(P,plan);write(R,{"verified":[1,4,5,7],"editorTextApproved":True,"finalVisualCheck":False,"published":False})
    print("4/4 source checksums and image decoding verified")
if __name__=="__main__": main()
