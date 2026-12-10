import json, pathlib, hashlib
from PIL import Image, ImageOps
root=pathlib.Path("qa-budsjettfoto")
results=json.loads((root/"download-report.json").read_text())
for r in results:
    if not r.get("success"): continue
    src=root/(r["code"]+".jpg")
    raw=src.read_bytes()
    with Image.open(src) as im:
        if im.format!="JPEG": raise ValueError("Not the expected JPEG")
        im=ImageOps.exif_transpose(im)
        w,h=im.size
        if w<1080 or h<700 or w<=h: raise ValueError("Thumbnail or invalid landscape dimensions")
        im.thumbnail((1600,1600))
        dest=root/(r["code"]+".webp")
        im.convert("RGB").save(dest,format="WEBP",quality=88,method=6)
        r.update(width=im.width,height=im.height,originalWidth=w,originalHeight=h,sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),sourceSha256=hashlib.sha256(raw).hexdigest(),bytes=dest.stat().st_size,credit="Peter Mydske/Stortinget",approved=False)
    src.unlink()
(root/"download-report.json").write_text(json.dumps(results,ensure_ascii=False,indent=2)+"\n")
