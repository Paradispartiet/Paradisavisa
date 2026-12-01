#!/usr/bin/env python3
"""Lag Paradisavisas seks Instagram-tekstkort fra godkjente artikkelbilder.

Kjør i repo-roten: python3 scripts/generer-instagramkort.py
Krever Pillow. Resultatet er PNG 1080 x 1350 (4:5).
Oppdater aldri originalbildene; tekst settes i et eget svart felt.
"""
from __future__ import annotations

import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "Bilder" / "Instagram"
W, H = 1080, 1350
PHOTO_H = 745
MARGIN = 64
FOOTER_Y = 1299
TEXT_BOTTOM = 1250
BLACK = "#090a0c"
WHITE = "#fafafa"
GRAY = "#c6c8cd"
GOLD = "#e1b35b"

POSTS = [
    {
        "id": "store-stubb-diplomati",
        "image": "Bilder/Artikler/store-stubb-geopolitisk-1600x900.jpg",
        "title": "Diplomati – eller en ny risiko?",
        "excerpt": "Støre og Stubb har snakket med Putin. Gir kontakten rom for forhandlinger – eller større risiko for splittelse i Europa?",
        "ig_url": "https://www.instagram.com/p/DfVm2OhikEA/",
        "center": [0.51, 0.5],
        "image_credit": "KI-assistert redaksjonell illustrasjon. Ikke dokumentarfotografi.",
    },
    {
        "id": "binance-kryptotyveri",
        "image": "Bilder/Artikler/binance-cybersikkerhet-fotomontasje-2026.jpg",
        "title": "6,3 milliarder dollar borte",
        "excerpt": "Et omfattende kryptotyveri setter Binance i søkelyset. Hvordan kunne det skje – og hvem skal dekke tapet?",
        "ig_url": "https://www.instagram.com/p/DfVmvIRCAcc/",
        "center": [0.53, 0.5],
        "image_credit": "Redaksjonell fotomontasje, ikke fra hendelsen.",
    },
    {
        "id": "serbia-studentbevegelse",
        "image": "Bilder/Artikler/serbia-studentprotest-novi-sad-2025-arkivfoto.jpg",
        "title": "Fra protest til valgseier",
        "excerpt": "Studentlisten vant 140 av 250 mandater i Serbia. Protestene begynte etter at 16 mennesker mistet livet i Novi Sad i 2024.",
        "ig_url": "https://www.instagram.com/p/DfVmncljfSB/",
        "center": [0.49, 0.5],
        "image_credit": "Arkivfoto fra studentprotest i 2025 – ikke fra valget. Lisens i kildefil.",
    },
    {
        "id": "trump-wsj-rettssak",
        "image": "Bilder/Artikler/trump-wsj-dom-fotomontasje-2026.jpg",
        "title": "Trumps milliardsøksmål avvist",
        "excerpt": "En føderal dommer har avvist Trumps søksmål. Retten har ikke avgjort om det omstridte brevet er ekte.",
        "ig_url": "https://www.instagram.com/p/DfVmgK0iMaj/",
        "center": [0.46, 0.5],
        "image_credit": "Redaksjonell fotomontasje, ikke fra rettsbehandlingen.",
    },
    {
        "id": "meta-journalistikk",
        "image": "Bilder/Artikler/meta-plattformmakt-redaksjon-kiillustrasjon-2026.jpg",
        "title": "Hvem bestemmer over journalistikken?",
        "excerpt": "Norske mediehus har fått midlertidig stanset omstridte Meta-vilkår. Striden om pressefrihet og rettigheter fortsetter.",
        "ig_url": "https://www.instagram.com/p/DfVmY56CtBZ/",
        "center": [0.55, 0.5],
        "image_credit": "KI-assistert redaksjonell illustrasjon. Ikke dokumentarfotografi.",
    },
    {
        "id": "sofienberg-kirke",
        "image": "Bilder/Artikler/sofienberg-pingpong-hd.webp",
        "title": "Sofienberg kirke er varm. Folk fryser utenfor.",
        "excerpt": "Konserter, kor og aktiviteter fyller kirken. Men hvem får et gratis, varmt sted å være?",
        "ig_url": "https://www.instagram.com/p/DfVmSNzCKbO/",
        "center": [0.5, 0.5],
        "image_credit": "KI-assistert redaksjonell illustrasjon. Ikke dokumentarfotografi.",
    },
]


def font(bold: bool, size: int) -> ImageFont.FreeTypeFont:
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    paths = [
        Path("/usr/share/fonts/truetype/dejavu") / name,
        Path("/usr/local/share/fonts") / name,
    ]
    for path in paths:
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.truetype(name, size)


def wrap(draw: ImageDraw.ImageDraw, text: str, face: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines = []
    line = ""
    for word in text.split():
        if draw.textlength(word, font=face) > width:
            raise ValueError(f"Ord kan ikke brekkes uten kutt: {word!r}")
        candidate = f"{line} {word}" if line else word
        if line and draw.textlength(candidate, font=face) > width:
            lines.append(line)
            line = word
        else:
            line = candidate
    if line:
        lines.append(line)
    return lines


def fit(draw: ImageDraw.ImageDraw, text: str, bold: bool, size: int, minimum: int,
        maxlines: int, maxheight: int) -> tuple[ImageFont.FreeTypeFont, list[str], int]:
    for sz in range(size, minimum - 1, -1):
        face = font(bold, sz)
        lines = wrap(draw, text, face, W - 2 * MARGIN)
        lineheight = round(sz * (1.24 if not bold else 1.16))
        if len(lines) <= maxlines and len(lines) * lineheight <= maxheight:
            return face, lines, lineheight
    raise ValueError(f"Teksten er for lang: {text[:100]!r}")


def render(post: dict) -> dict:
    source = ROOT / post["image"]
    if not source.is_file():
        raise FileNotFoundError(f"Mangler godkjent originalbilde: {source}")
    with Image.open(source) as original:
        original = ImageOps.exif_transpose(original).convert("RGB")
        art = ImageOps.fit(original, (W, PHOTO_H), method=Image.Resampling.LANCZOS,
                           centering=tuple(post["center"]))

    output = Image.new("RGB", (W, H), BLACK)
    output.paste(art, (0, 0))
    draw = ImageDraw.Draw(output)

    y = PHOTO_H + 49
    hface, hlines, hstep = fit(draw, post["title"], bold=True, size=69,
                              minimum=46, maxlines=4, maxheight=295)
    for line in hlines:
        draw.text((MARGIN, y), line, font=hface, fill=WHITE, stroke_width=0)
        y += hstep
    y += 22

    maxbody = TEXT_BOTTOM - y
    if maxbody < 80:
        raise ValueError(f"Ikke plass til ingress etter overskrift for {post['id']}")
    bface, blines, bstep = fit(draw, post["excerpt"], bold=False, size=37,
                              minimum=28, maxlines=5, maxheight=maxbody)
    for line in blines:
        draw.text((MARGIN, y), line, font=bface, fill=GRAY)
        y += bstep
    if y > TEXT_BOTTOM:
        raise ValueError(f"Ingress overskrider nedre grense for {post['id']}")

    draw.text((MARGIN, FOOTER_Y), "PARADISAVISA",
              font=font(False, 27), fill=GOLD, anchor="lm")

    OUT.mkdir(parents=True, exist_ok=True)
    dest = OUT / f"{post['id']}.png"
    output.save(dest, format="PNG", optimize=True)
    # Maskinelt sikret format + separat tekstfelt; kontroll av innhold skjer før publisering.
    with Image.open(dest) as check:
        if check.size != (W, H) or check.format != "PNG":
            raise RuntimeError(f"Ugyldig publiseringsfil: {dest}")
    return {"id": post["id"], "image": post["image"], "output": dest.relative_to(ROOT).as_posix(),
            "instagram_original": post["ig_url"], "title": post["title"],
            "excerpt": post["excerpt"], "credit": post["image_credit"],
            "width": W, "height": H, "bytes": dest.stat().st_size}


def main() -> None:
    items = [render(post) for post in POSTS]
    # Kontaktark for visuell redaksjonell kvalitetssjekk; ikke en Instagram-publiseringsfil.
    thumbnail_w, thumbnail_h, gap = 300, 375, 18
    overview = Image.new("RGB", (3 * thumbnail_w + 4 * gap,
                                  2 * thumbnail_h + 3 * gap), "#17191d")
    for position, item in enumerate(items):
        with Image.open(ROOT / item["output"]) as card:
            thumb = card.convert("RGB").resize((thumbnail_w, thumbnail_h),
                                                 Image.Resampling.LANCZOS)
        overview.paste(thumb, (gap + (position % 3) * (thumbnail_w + gap),
                               gap + (position // 3) * (thumbnail_h + gap)))
    overview.save(OUT / "oversikt.jpg", format="JPEG", quality=82, optimize=True)
    report = OUT / "kilderegister.json"
    report.write_text(json.dumps({"format": "Instagram 4:5 med tekst",
                                  "reference": "redaksjon/INSTAGRAM-KORT.md",
                                  "items": items}, ensure_ascii=False, indent=2) + "\n",
                      encoding="utf-8")
    for item in items:
        print(f"OK {item['output']} ({item['bytes']} bytes)")
    print("MERK: Bare bildefiler. Ingen Instagram-innlegg er endret eller publisert.")



# Separat, manuelt utvalgt profilpulje. Ingen automatisk kontopublisering.
PROFILE_SELECTION = [
    ("Nyhetshjul.json", "artikler/2026-11-20-likestilling-gutter-og-menn.html", "Likestilling for gutter og menn", "Regjeringens melding tar opp skole, menns helse og fedres rolle."),
    ("Nyhetshjul.json", "artikler/2026-11-10-hvem-skal-fa-norges-strom.html", "Hvem skal få Norges strøm?", "Statnett setter nye datasenterreservasjoner på pause. Vi ser på reglene for store strømkunder."),
    ("Nyhetshjul2.json", "artikler/2026-11-10-norden-teknologigigantene.html", "Nordisk digital selvstendighet", "Norden og Baltikum vil gjøre det enklere å flytte offentlige tjenester mellom teknologileverandører."),
    ("Nyhetshjul2.json", "artikler/2026-11-10-bankene-tjener-milliarder.html", "Bankenes milliardoverskudd", "Paradisavisa undersøker bankenes marginer, kundevilkår og økonomisk trygghet."),
    ("Nyhetshjul.json", "artikler/2026-11-05-oljeprisfall-usa-valg-norge.html", "Oljeprisen og Norge", "Hva betyr fallende oljepris for statens inntekter og for bilistene?"),
    ("Sportshjul.json", "artikler/2026-11-05-ronaldo-landslagsavskjed.html", "Ronaldo – og laget rundt ham", "En analyse av angrepsspill, presspill og landslagskarrieren."),
    ("Kulturhjul.json", "artikler/2026-11-10-nationaltheatret-gamle-munch-toyen.html", "Nationaltheatret på Tøyen", "Gamle Munch skal tas i bruk mens Nationaltheatrets hovedbygning rehabiliteres."),
    ("Nyhetshjul.json", "artikler/2026-11-10-massie-hegseth-riksrettsforslag.html", "Riksrettsforslaget mot Hegseth", "Saken ble sendt til en komité i Representantenes hus. Les bakgrunnen i avisa."),
    ("Sportshjul.json", "artikler/2026-11-09-tribunekollaps-tromso.html", "Tribunen som ga etter", "Paradisavisa ser på hendelsen i Tromsø og kontrollen av tribunegulvet."),
]


def profile_refresh():
    import re
    import html
    global OUT
    OUT = ROOT / "Bilder" / "Instagram" / "profilfornyelse-20261201"
    items = []
    for feed, article, title, excerpt in PROFILE_SELECTION:
        rows = json.loads((ROOT / feed).read_text(encoding="utf-8"))
        row = next(r for r in rows if r["url"] == article)
        source = (ROOT / article).read_text(encoding="utf-8")
        if re.search(r'<meta[^>]*name=["\']robots["\'][^>]*content=["\'][^"\']*noindex', source, re.I) or "REDAKSJONELT UTKAST" in source:
            raise ValueError("Utkast: " + article)
        position = str(row.get("position", "center"))
        percentages = [int(n)/100 for n in re.findall(r"(\d{1,3})%", position)]
        center = percentages[:2] if len(percentages) >= 2 else [0.5, percentages[0] if percentages else 0.5]
        # Velg tekstfrie artikkelmotiver med dokumentert, bildespesifikk kreditering.
        alternatives = {
            "artikler/2026-11-20-likestilling-gutter-og-menn.html": ("Bilder/Artikler/2026-11-20-likestilling-gutter-og-menn.webp", [0.5, 0.5]),
            "artikler/2026-11-05-ronaldo-landslagsavskjed.html": ("Bilder/Artikler/2026-11-07-ronaldo-hovedbilde-portrett.webp", [0.5, 0.5]),
            "artikler/2026-11-10-hvem-skal-fa-norges-strom.html": ("Bilder/Artikler/2026-11-10-datasentre-kraftnett.webp", [0.5, 0.5]),
            "artikler/2026-11-10-norden-teknologigigantene.html": ("Bilder/Artikler/feature07-nordisk-digital-suverenitet-hovedbilde-2026.webp", [0.5, 0.5]),
            "artikler/2026-11-10-bankene-tjener-milliarder.html": ("Bilder/Artikler/feature06-bankene-hovedbilde-2026.webp", [0.5, 0.5]),
            "artikler/2026-11-05-oljeprisfall-usa-valg-norge.html": ("Bilder/Artikler/2026-11-05-oljeprisen-norge-godkjent.webp", [0.5, 0.5]),
        }
        image_path = row["image"]
        if article in alternatives:
            image_path, center = alternatives[article]
        credit = ""
        for figure in re.findall(r"<figure\b[^>]*>[\s\S]*?</figure>", source, re.I):
            if not re.search(r'<img\b[^>]*\bsrc=["\']\.\./' + re.escape(image_path) + r'["\']', figure, re.I):
                continue
            match = re.search(r"<figcaption\b[^>]*>([\s\S]*?)</figcaption>", figure, re.I)
            if match:
                credit = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", match[1]))).strip()
                break
        if not credit:
            raise ValueError("Mangler bildespesifikk kreditering: " + image_path)
        if image_path.endswith("gamle-munch-arkivfoto.webp"):
            license_text = (ROOT / "Bilder/Artikler/2026-11-11-gamle-munch-arkivfoto-LISENS.md").read_text(encoding="utf-8")
            notice = license_text.split("Copyright ©", 1)[1].split("\n\nFotografnavnet", 1)[0].strip()
            credit += "\nBeskåret. Kilde: https://commons.wikimedia.org/wiki/File:Munch_museet_T%C3%B8yen_18jun2005.jpg\n\nCopyright ©" + notice
        post = {"id": Path(article).stem, "image": image_path, "title": title,
                "excerpt": excerpt, "center": center, "ig_url": None,
                "image_credit": credit or "Bildekreditering må kontrolleres før publisering."}
        item = render(post)
        item.update({"article": article, "article_date": row["date"],
                     "article_title": row["title"], "article_excerpt": row["excerpt"],
                     "status": "review_required",
                     "caption_draft": title + "\n\n" + excerpt + "\n\nFra Paradisavisas arkiv, " + row["date"] + ". Les saken via lenken i bio.\n\nBilde: " + post["image_credit"]})
        if len(item["caption_draft"]) > 2200:
            raise ValueError("Instagram-tekst overskrider 2200 tegn: " + article)
        items.append(item)
    overview = Image.new("RGB", (972, 1197), "#17191d")
    for index, item in enumerate(items):
        with Image.open(ROOT / item["output"]) as card:
            thumb = card.convert("RGB").resize((300, 375), Image.Resampling.LANCZOS)
        overview.paste(thumb, (18 + (index % 3)*318, 18 + (index // 3)*393))
    overview.save(OUT / "oversikt.jpg", quality=90)
    (OUT / "kilderegister.json").write_text(json.dumps({
        "format": "Instagram 4:5", "status": "review_required",
        "note": "Arkivsaker med nye delingskort; ingen kontopublisering. Kontroller bildekreditering og fakta før utsending.",
        "items": items}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Klargjorte profilkort:", len(items))


if __name__ == "__main__":
    import os
    import sys
    if "--profile-refresh" in sys.argv or os.environ.get("GITHUB_REF_NAME", "").startswith("instagram-profilfornyelse-"):
        profile_refresh()
    else:
        main()
