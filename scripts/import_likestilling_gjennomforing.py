"""Import the equality article's policy implementation illustration."""
import base64
import hashlib
from io import BytesIO
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PARTS = ROOT / "redaksjon/incoming/likestilling-gjennomforing"
ARTICLE = ROOT / "artikler/2026-11-20-likestilling-gutter-og-menn.html"
NAME = "2026-11-20-likestilling-gjennomforing.webp"
TARGET = ROOT / "Bilder/Artikler" / NAME
EXPECTED = "75da27ba7f35d312ae24752aacdf86e657426f959717e5d1a91de97381d34f72"
ANCHOR = '<section class="av-kilder-samlet" aria-labelledby="kilder">'
FIGURE = (
    '<figure class="av-tegneseriestripe" style="margin:2rem 0">'
    f'<a href="../Bilder/Artikler/{NAME}" aria-label="Åpne illustrasjonen i full størrelse">'
    f'<img src="../Bilder/Artikler/{NAME}" width="1672" height="941" loading="lazy" decoding="async" '
    'style="display:block;width:100%;height:auto" alt="Utredningsdokumenter, Stortinget og en uferdig bro mot skole, helsetjeneste og hjem, med måleinstrumenter i forgrunnen."></a>'
    '<figcaption>En stortingsmelding angir politiske prioriteringer, men er ikke i seg selv en beslutning om finansiering eller gjennomføring av alle tiltak. Den uferdige broen symboliserer arbeidet som gjenstår før virkninger kan vurderes. KI-assistert redaksjonell illustrasjon.</figcaption></figure>\n'
)

def main():
    expected = [PARTS / f"part-{i:02}.b64" for i in range(10)]
    if sorted(PARTS.glob("*.b64")) != expected:
        raise ValueError("Unexpected or missing parts")
    data = base64.b64decode("".join(p.read_text(encoding="ascii") for p in expected), validate=True)
    if len(data) != 3896581 or hashlib.sha256(data).hexdigest() != EXPECTED:
        raise ValueError("Original PNG integrity check failed")
    old = ARTICLE.read_bytes().decode("utf-8")
    if old.count(ANCHOR) != 1 or NAME in old or TARGET.exists():
        raise ValueError("Unexpected article or image state")
    new = old.replace(ANCHOR, FIGURE + ANCHOR, 1)
    if new.replace(FIGURE, "", 1) != old:
        raise ValueError("Existing article changed")
    with Image.open(BytesIO(data)) as im:
        if im.format != "PNG" or im.size != (1672, 941):
            raise ValueError("Wrong format or dimensions")
        buf = BytesIO()
        im.convert("RGB").save(buf, format="WEBP", quality=92, method=6)
        result = buf.getvalue()
    with Image.open(BytesIO(result)) as im:
        if im.format != "WEBP" or im.size != (1672, 941):
            raise ValueError("WebP verification failed")
        im.verify()
    TARGET.write_bytes(result)
    ARTICLE.write_bytes(new.encode("utf-8"))
    print("Verified original PNG SHA-256:", EXPECTED)
    print("WebP SHA-256:", hashlib.sha256(result).hexdigest(), "bytes:", len(result))
    print("One illustration added; all original content preserved.")

if __name__ == "__main__":
    main()
