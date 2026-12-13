import hashlib,io,json,re
from pathlib import Path
from urllib.parse import urlparse,urlencode,unquote
from urllib.request import Request,urlopen
from PIL import Image,ImageOps
ROOT=Path(__file__).resolve().parents[1]
PLAN=ROOT/"redaksjon/utkast/2026-12-13-desemberpulje-9-bildeplan.json"
NOTES=ROOT/"redaksjon/utkast/2026-12-13-desemberpulje-9-valgte-notiser.json"
def require(ok,message):
    if not ok: raise ValueError(message)
def main():
    p=json.loads(PLAN.read_text(encoding="utf-8"))
    require(p["id"]==5 and p["structuredDataSha1"]=="4a0c13f6c7649a97684a2da9bbca314ee5d7937a","Unexpected source")
    require(p["src"]=="https://upload.wikimedia.org/wikipedia/commons/8/83/Meteor_showers%2C_First_Place_%28ann21047j%29.jpg","Unexpected URL")
    query=urlencode({"action":"query","format":"json","formatversion":2,"titles":"File:"+p["filename"],"prop":"imageinfo","iiprop":"sha1|size|url|timestamp"})
    api="https://commons.wikimedia.org/w/api.php?"+query
    with urlopen(Request(api,headers={"User-Agent":"Paradisavisa/1.0 (editorial media import; https://github.com/Paradispartiet/Paradisavisa)"}),timeout=90) as f:
        require(urlparse(f.geturl()).hostname=="commons.wikimedia.org","Unexpected API redirect")
        metadata=json.loads(f.read(1_000_001))
    pages=metadata["query"]["pages"]
    require(len(pages)==1 and pages[0]["title"]=="File:"+p["filename"],"Wrong file metadata")
    info=pages[0]["imageinfo"][0]
    original=urlparse(info["url"])
    require(original.scheme=="https" and original.netloc=="upload.wikimedia.org" and not original.query and not original.fragment,"Unexpected original host or URL")
    expected_filename=p["filename"].replace(" ","_")
    require(re.fullmatch(r"/wikipedia/commons/[0-9a-f]/[0-9a-f]{2}/[^/]+",unquote(original.path)) is not None,"Unexpected original path")
    require(unquote(original.path.rsplit("/",1)[-1])==expected_filename,"Unexpected original filename")
    p["requestedOriginalUrl"]=p["src"]
    p["src"]=info["url"]
    require(re.fullmatch(r"[0-9a-fA-F]{40}",info["sha1"]) is not None,"Invalid API SHA-1")
    require([info["width"],info["height"]]==p["originalSize"],"API dimensions mismatch")
    with urlopen(Request(p["src"],headers={"User-Agent":"Paradisavisa/1.0 (editorial media import; https://github.com/Paradispartiet/Paradisavisa)"}),timeout=90) as f:
        require(urlparse(f.geturl()).scheme=="https" and urlparse(f.geturl()).hostname=="upload.wikimedia.org","Unexpected redirect")
        raw=f.read(15_000_001)
    require(len(raw)<=15_000_000,"Source too large")
    require(len(raw)==info["size"],"API byte count mismatch")
    require(hashlib.sha1(raw).hexdigest()==info["sha1"].lower(),"Source SHA-1 mismatch against live imageinfo")
    p.update(sourceSha1=info["sha1"].lower(),sourceRevision=info["timestamp"],sourceBytes=info["size"])
    with Image.open(io.BytesIO(raw)) as im:
        require(list(im.size)==p["originalSize"],"Source dimensions mismatch")
        out=ImageOps.exif_transpose(im).convert("RGB")
        out.thumbnail((1600,1600),Image.Resampling.LANCZOS)
        buf=io.BytesIO()
        out.save(buf,"WEBP",quality=88,method=6)
        data=buf.getvalue()
        dims=out.size
    with Image.open(io.BytesIO(data)) as im:
        im.load()
        require(im.size==dims,"Output decode mismatch")
    dst=ROOT/p["localPath"]
    require(not dst.exists() or dst.read_bytes()==data,"Refuse overwrite")
    notes=json.loads(NOTES.read_text(encoding="utf-8"))
    require(len(notes)==1 and notes[0]["selectionId"]==5 and not notes[0]["approved"] and not notes[0]["publisert"],"Selection changed")
    dst.parent.mkdir(parents=True,exist_ok=True)
    dst.write_bytes(data)
    p.update(sha256=hashlib.sha256(data).hexdigest(),bytes=len(data),width=dims[0],height=dims[1],repositoryFileVerified=True,status="importert-avventer-visuell-sluttkontroll")
    notes[0]["imageCandidate"]=p
    PLAN.write_text(json.dumps(p,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    NOTES.write_text(json.dumps(notes,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("1/1 source SHA-1, original dimensions and WebP decode verified")
if __name__=="__main__": main()
