"""One-off import of the equality article's school illustration. No other article changes."""
import base64
import hashlib
from io import BytesIO
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PARTS = ROOT / "redaksjon/incoming/likestilling-skole"
ARTICLE = ROOT / "artikler/2026-11-20-likestilling-gutter-og-menn.html"
NAME = "2026-11-20-likestilling-skole-illustrasjon.webp"
TARGET = ROOT / "Bilder/Artikler" / NAME
EXPECTED = "8f61ad3810e685d6c5625937d2b14db2665ced988d530e647a5f4b4ceeed8539"
ANCHOR = '<div class="av-avsnitt"><p>Helse er et annet hovedtema.'
FIGURE = (
    '<figure class="av-tegneseriestripe" style="margin:2rem 0">'
    f'<a href="../Bilder/Artikler/{NAME}" aria-label="Åpne skoleillustrasjonen i full størrelse">'
    f'<img src="../Bilder/Artikler/{NAME}" width="1672" height="941" loading="lazy" decoding="async" '
    'style="display:block;width:100%;height:auto" alt="Tre tegnede skolescener: tilpasset undervisning og lesing, praktisk verkstedarbeid og veiledning om utdanningsvalg."></a>'
    '<figcaption>Stortingsmeldingen trekker fram bedre lese- og skriveopplæring, oppfølging og en mer praktisk og variert skolehverdag. Bildet viser eksempler på mulige læringsmiljøer, ikke dokumenterte resultater av meldingen. KI-assistert redaksjonell illustrasjon.</figcaption></figure>\n'
)

def main():
    expected = [PARTS / f"part-{i:02}.b64" for i in range(11)]
    if sorted(PARTS.glob("*.b64")) != expected:
        raise ValueError("Unexpected or missing parts")
    data = base64.b64decode("".join(p.read_text(encoding="ascii") for p in expected), validate=True)
    if len(data) != 3934872 or hashlib.sha256(data).hexdigest() != EXPECTED:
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
