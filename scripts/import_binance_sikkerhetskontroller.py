"""Import the Binance article's security controls illustration."""
import base64
import hashlib
from io import BytesIO
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PARTS = ROOT / "redaksjon/incoming/binance-sikkerhetskontroller"
ARTICLE = ROOT / "artikler/2026-11-02-binance-hacking.html"
NAME = "2026-11-02-binance-sikkerhetskontroller.webp"
TARGET = ROOT / "Bilder/Artikler" / NAME
EXPECTED = "47de8ce0d085f4bc2575369af3bd9944d49bdb13df7a5b4a5a408a748c3ba93e"
ANCHOR = '<h2>Hvem tar tapet?</h2>'
FIGURE = (
    '<figure class="av-tegneseriestripe" style="margin:2rem 0">'
    f'<a href="../Bilder/Artikler/{NAME}" aria-label="Åpne illustrasjonen i full størrelse">'
    f'<img src="../Bilder/Artikler/{NAME}" width="1672" height="941" loading="lazy" decoding="async" '
    'style="display:block;width:100%;height:auto" alt="Gjennomskåret bygning med adgangskontroll, to separate godkjenningsrom, hvelv, tilsynsrom og dokumenter til gransking."></a>'
    '<figcaption>Adgang, godkjenning og tilsyn er forskjellige sikkerhetsoppgaver. Bildet viser generelle kontrollprinsipper, ikke Binances faktiske systemer eller en rekonstruksjon av hendelsen. Artikkelen understreker at flere spørsmål fortsatt var uavklart 2. november. KI-assistert redaksjonell illustrasjon.</figcaption></figure>\n'
)

def main():
    expected = [PARTS / f"part-{i:02}.b64" for i in range(10)]
    if sorted(PARTS.glob("*.b64")) != expected:
        raise ValueError("Unexpected or missing parts")
    data = base64.b64decode("".join(p.read_text(encoding="ascii") for p in expected), validate=True)
    if len(data) != 3706553 or hashlib.sha256(data).hexdigest() != EXPECTED:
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
