import json, pathlib, hashlib, zipfile, io
from PIL import Image, ImageOps
root=pathlib.Path("qa-budsjettfoto")
results=json.loads((root/"download-report.json").read_text())
for r in results:
    if not r.get("success"): continue
    src=root/(r["code"]+".jpg")
    raw=src.read_bytes()
    if zipfile.is_zipfile(io.BytesIO(raw)):
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            candidates=[i for i in z.infolist() if not i.is_dir() and i.filename.lower().endswith((".jpg",".jpeg"))]
            if len(candidates)!=1 or candidates[0].file_size>24*1024*1024: raise ValueError("Expected one medium JPEG in archive")
            raw=z.read(candidates[0])
    with Image.open(src) as im:
        if im.format!="JPEG": raise ValueError("Not the expected JPEG")
        im=ImageOps.exif_transpose(im)
        w,h=im.size
        if (w,h)!=(1920,1281): raise ValueError("Thumbnail or invalid landscape dimensions")
        im.thumbnail((1600,1600))
        dest=root/(r["code"]+".webp")
        im.convert("RGB").save(dest,format="WEBP",quality=88,method=6)
        r.update(width=im.width,height=im.height,originalWidth=w,originalHeight=h,sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),sourceSha256=hashlib.sha256(raw).hexdigest(),bytes=dest.stat().st_size,credit="Peter Mydske/Stortinget",approved=False)
    src.unlink()
(root/"download-report.json").write_text(json.dumps(results,ensure_ascii=False,indent=2)+"\n")
