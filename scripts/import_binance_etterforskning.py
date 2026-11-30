"""Import the exact approved Binance investigation illustration."""
import base64, hashlib
from io import BytesIO
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PARTS = ROOT / "redaksjon/incoming/binance-etterforskning"
ARTICLE = ROOT / "artikler/2026-11-02-binance-hacking.html"
NAME = "2026-11-02-binance-etterforskning.webp"
TARGET = ROOT / "Bilder/Artikler" / NAME
EXPECTED = "d1361731f32ece6a46bf95a139f142ad89629721a394bfbdf08a002416c2e1a8"
ANCHOR = '<h2>Hvordan kom angriperne inn?</h2>'
FIGURE = (
    '<figure class="av-tegneseriestripe" style="margin:2rem 0">'
    f'<a href="../Bilder/Artikler/{NAME}" aria-label="Åpne illustrasjonen i full størrelse">'
    f'<img src="../Bilder/Artikler/{NAME}" width="1672" height="941" loading="lazy" decoding="async" '
    'style="display:block;width:100%;height:auto" alt="Håndtegnet redaksjonell montasje med Binance, FBI, kart, transaksjonsspor, to parallelle prosesser og kontrasten mellom raske uttak og juridisk oppfølging."></a>'
    '<figcaption>Jakten på pengestrømmene. FBI tilskriver hendelsen en nordkoreansk operasjon, ikke en rettskraftig dom. Kartlinjer og øvrige detaljer er symbolske, ikke dokumenterte transaksjonsruter eller bevis på bestemte aktørers deltakelse. Frysing, eventuell tilbakeføring og selskapets oppgitte reserveoppfylling er forskjellige prosesser. KI-assistert redaksjonell illustrasjon, ikke dokumentarfotografi.</figcaption></figure>\n'
)

def main():
    expected = [PARTS / f"part-{i:02}.b64" for i in range(12)]
    if sorted(PARTS.glob("*.b64")) != expected:
        raise ValueError("Unexpected or missing parts")
    data = base64.b64decode("".join(p.read_text(encoding="ascii") for p in expected), validate=True)
    if len(data) != 4161233 or hashlib.sha256(data).hexdigest() != EXPECTED:
        raise ValueError("Approved PNG integrity check failed")
    old = ARTICLE.read_bytes().decode("utf-8")
    if old.count(ANCHOR) != 1 or NAME in old or TARGET.exists():
        raise ValueError("Unexpected article or image state")
    new = old.replace(ANCHOR, FIGURE + ANCHOR, 1)
    assert new.replace(FIGURE, "", 1) == old
    with Image.open(BytesIO(data)) as im:
        assert im.format == "PNG" and im.size == (1672, 941)
        im.convert("RGB").save(TARGET, format="WEBP", quality=92, method=6)
    with Image.open(TARGET) as im:
        assert im.format == "WEBP" and im.size == (1672, 941)
        im.verify()
    ARTICLE.write_bytes(new.encode("utf-8"))
    print("Approved PNG SHA-256:", EXPECTED)
    print("WebP SHA-256:", hashlib.sha256(TARGET.read_bytes()).hexdigest())
    print("Exactly one illustration added; all previous content preserved.")

if __name__ == "__main__":
    main()
