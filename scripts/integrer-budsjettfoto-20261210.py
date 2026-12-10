import copy, hashlib, html, json, pathlib, re
from PIL import Image
root=pathlib.Path(".")
plan_path=root/"redaksjon/utkast/2026-12-10-budsjettfoto-publiseringsplan.json"
p=json.loads(plan_path.read_text())
def require(ok,msg):
    if not ok: raise ValueError(msg)
def digest(b): return hashlib.sha256(b).hexdigest()
def read(path): return (root/path).read_text(encoding="utf-8")
def write_json(path,value): (root/path).write_text(json.dumps(value,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
source=pathlib.Path("qa-budsjettfoto-overforing")
raw=(source/"STT-23981.webp").read_bytes()
report=json.loads((source/"download-report.json").read_text())
require(len(report)==1 and report[0]["code"]==p["archiveCode"] and report[0]["success"] is True,"Unexpected source report")
r=report[0]
require(len(raw)==p["bytes"] and digest(raw)==p["sha256"]==r["sha256"],"Candidate checksum mismatch")
require(r["sourceSha256"]==p["sourceSha256"] and (r["originalWidth"],r["originalHeight"])==(1920,1281),"Original download mismatch")
import io
with Image.open(io.BytesIO(raw)) as im:
    require(im.format=="WEBP" and im.size==(p["width"],p["height"]),"Image metadata mismatch")
    im.verify()
cat=json.loads(read("utkast/artikler.json")); news=json.loads(read("Nyhetshjul.json"))
origcat=copy.deepcopy(cat); orignews=copy.deepcopy(news)
entries=[x for x in cat["artikler"] if x["id"]==p["id"]]; items=[x for x in news if x["url"]==p["publicArticle"]]
require(len(entries)==len(items)==1,"Missing unique records")
entry=entries[0]; item=items[0]
require(entry["bilde"]==p["oldDraft"] and item["image"]==p["oldPublic"],"Unexpected current image")
require((root/p["oldPublic"]).is_file() and (root/p["oldDraft"]).is_file(),"Original absent")
entry["bilde"]=p["newDraft"]; item["image"]=p["newPublic"]
checkcat=copy.deepcopy(cat); next(x for x in checkcat["artikler"] if x["id"]==p["id"])["bilde"]=p["oldDraft"]
checknews=copy.deepcopy(news); next(x for x in checknews if x["url"]==p["publicArticle"])["image"]=p["oldPublic"]
require(checkcat==origcat and checknews==orignews,"Other register entries changed")
esc=lambda s:html.escape(str(s),quote=True)
edits={}
for path,src in [(p["publicArticle"],"../"+p["newPublic"]),(p["draftArticle"],"bilder/"+pathlib.Path(p["newDraft"]).name)]:
    old=read(path)
    pattern=r'<figure[^>]*class="[^"]*av-hovedbilde[^"]*"[^>]*>[\s\S]*?</figure>'
    matches=list(re.finditer(pattern,old));require(len(matches)==1,"Expected one main figure")
    fig=('<figure class="av-figur av-hovedbilde"><img src="'+esc(src)+'" width="'+str(p["width"])+'" height="'+str(p["height"])+'" alt="'+esc(p["caption"])+'" loading="eager" fetchpriority="high" style="width:100%;height:auto;object-fit:contain"><figcaption>'+esc(p["caption"])+' Foto: '+esc(p["credit"])+'. <a href="'+esc(p["source"])+'" rel="noopener noreferrer">Originalkilde, '+p["archiveCode"]+'</a>. <a href="'+esc(p["licenseUrl"])+'" rel="noopener noreferrer">Stortingets vilkår for redaksjonell bruk</a>. Nedskalert og konvertert til WebP uten beskjæring.</figcaption></figure>')
    match=matches[0]; updated=old[:match.start()]+fig+old[match.end():]
    require(updated.replace(fig,"",1)==old.replace(match.group(),"",1),"Article text changed")
    edits[path]=updated
for path in [p["candidate"],p["newPublic"],p["newDraft"]]:
    dest=root/path
    require(not dest.exists() or dest.read_bytes()==raw,"Refusing overwrite")
    dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(raw)
for path,content in edits.items(): (root/path).write_text(content,encoding="utf-8")
write_json("utkast/artikler.json",cat);write_json("Nyhetshjul.json",news)
css=root/"avisdesign.css"
filename=pathlib.Path(p["newPublic"]).name
css.write_text(css.read_text(encoding="utf-8")+'\n/* Budsjettforliket: behold hele pressefotografiet. */\n.avis-forside #hovedinnhold .hjul-card img[src$="/'+filename+'"],\n.arkiv-side .hjul-card img[src$="/'+filename+'"] {object-fit:contain;object-position:center}\n',encoding="utf-8")
verify=root/"scripts/verifiser-publisering.cjs";v=verify.read_text(encoding="utf-8");marker="const changed = [];";require(v.count(marker)==1,"Verifier marker changed")
verify.write_text(v.replace(marker,"required.push(..."+json.dumps([p["publicArticle"],p["newPublic"]])+");\n"+marker),encoding="utf-8")
vis=root/"scripts/visuell-sjekk.cjs";v=vis.read_text(encoding="utf-8");marker="      await checkSprak(page,base,label);";require(v.count(marker)==1,"Browser marker changed")
test="""      // Budsjettforliket: kontroller det ekte pressebildet.
      {
        const res=await page.goto(base+"/"+%s,{waitUntil:"domcontentloaded"});
        check(res?.ok(),label+": budsjettartikkel");
        const im=page.locator("figure.av-hovedbilde img");
        check(await im.count()===1,label+": budsjettbildeantall");
        if(await im.count()===1){
          const info=await im.evaluate(async x=>{await x.decode().catch(()=>null);return {src:x.getAttribute("src"),loaded:x.complete&&x.naturalWidth===1600&&x.naturalHeight===1068,fit:getComputedStyle(x).objectFit};});
          check(info.loaded&&info.fit==="contain"&&info.src==="../"+%s,label+": budsjettbilde");
        }
        check((await page.locator("figure.av-hovedbilde figcaption").innerText()).includes("Peter Mydske/Stortinget"),label+": kreditering");
      }
"""%(json.dumps(p["publicArticle"]),json.dumps(p["newPublic"]))
vis.write_text(v.replace(marker,test+marker),encoding="utf-8")
p.update(status="klargjort-paa-produksjonsgren",localVisualChecked=True,artifactChecksumVerified=True,publication=False,approved=False)
write_json(str(plan_path),p)
print("VERIFISERT: 3 identiske bildefiler, 2 artikkelfigurer, 2 registerfelter; øvrige registerdata og brødtekst bevart.")
