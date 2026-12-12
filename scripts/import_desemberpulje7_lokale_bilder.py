import hashlib, html, json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
P=ROOT/"redaksjon/utkast/2026-12-12-desemberpulje-7-bildeplan.json"
N=ROOT/"redaksjon/utkast/2026-12-12-desemberpulje-7-valgte-notiser.json"
A=ROOT/"utkast/2026-12-12/ungdomsoppror-dyrtid.html"
REPORT=ROOT/"redaksjon/utkast/2026-12-12-desemberpulje-7-bildeimport.json"
EXPECTED={2:("desemberpulje-7-02.webp",281336,"f6a3b29a23b576197419d4069be81507f928e8715e06e8683b5bfe2cb103db98"),7:("desemberpulje-7-07.webp",214292,"acfc345e2682fc401f0cfff3e2a412592173a1782e43100ef9192e26b0bbebe5")}
def require(ok,msg):
    if not ok: raise ValueError(msg)
def read(p): return json.loads(p.read_text(encoding="utf-8"))
def write(p,x): p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def main():
    plan,notes=read(P),read(N)
    require(len(plan)==2 and {x["id"] for x in plan}==set(EXPECTED),"Unexpected selection")
    require(len(notes)==1 and notes[0]["selectionId"]==7,"Unexpected notice")
    for x in plan:
        name,size,digest=EXPECTED[x["id"]]
        path=ROOT/"utkast/2026-12-12/bilder"/name
        require(x["plannedPath"]==path.relative_to(ROOT).as_posix() and x["sha256"]==digest,"Plan mismatch")
        raw=path.read_bytes()
        require(len(raw)==size and hashlib.sha256(raw).hexdigest()==digest,"Image bytes mismatch: "+name)
        require(raw[:4]==b"RIFF" and raw[8:12]==b"WEBP","Invalid WebP header")
        require(x["visualCandidateChecked"] and "KI-generert" in x["caption"],"Missing visual or caption check")
    for x in plan:
        x.update(repositoryFileVerified=True,imageReady=True,approved=False,localPath=x["plannedPath"],status="byteidentisk-importert-avventer-redaktor")
    img=next(x for x in plan if x["id"]==2)
    esc=lambda s:html.escape(str(s),quote=True)
    figure='<figure class="av-figur av-hovedbilde" data-image-id="2"><img src="bilder/'+esc(img["fileName"])+'" alt="'+esc(img["caption"])+'" width="1448" height="1086" style="width:100%;height:auto"><figcaption>'+esc(img["caption"])+' Bilde: '+esc(img["credit"])+'</figcaption></figure>'
    article=A.read_text(encoding="utf-8")
    marker="<p>Individuell KI-illustrasjon produsert; filoverføring til GitHub gjenstår.</p>"
    if marker in article:
        require(article.count(marker)==1,"Duplicate placeholder")
        article=article.replace(marker,figure)
    else:
        require(figure in article,"Unexpected article figure")
    notes[0]["imageCandidate"]=next(x for x in plan if x["id"]==7)
    A.write_text(article,encoding="utf-8")
    write(P,plan);write(N,notes)
    write(REPORT,{"verified":[2,7],"byteIdenticalToLocal":True,"editorApproved":False,"published":False})
    print("2/2 SHA-256 verified; drafts only")
if __name__=="__main__": main()
