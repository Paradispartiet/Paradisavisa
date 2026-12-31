document.addEventListener("DOMContentLoaded", () => {
  initAvisaMenu();
  initSharedHeader();
  initMastheadScroll();

  // Nyhetsinnhold lastes uavhengig av notisbåndet. Nettfeil i en
  // enkelt JSON-fil skal aldri hindre andre seksjoner i å vises.
  if (document.querySelector(".notisbånd")) {
    loadNotiser();
  }
  if (document.getElementById("notisgrid")) loadNotisarkiv();
  if (document.getElementById("nyhetshjul-grid")) loadNyhetshjul();
  if (document.getElementById("nyhetshjul2-grid")) loadNyhetshjul2();
  if (document.getElementById("sportshjul-grid")) loadSportshjul();
  if (document.getElementById("kulturhjul-grid")) loadKulturhjul();
  if (document.getElementById("forskningshjul-grid")) loadForskningshjul();
  if (document.getElementById("psykoartikler-grid")) loadPsykoartikler();
  if (document.getElementById("sprakartikler-grid")) loadSprakartikler();
  if (document.getElementById("kommentarhjul-grid")) loadKommentarer();
  if (document.querySelector(".debatt-innlegg")) loadDebatt();
  if (document.querySelector("[data-artikkelkategori]")) loadCategoryArchive();
  document.body.classList.add("loaded");
});

/* ---------- Skjul slagordet, ikke avisnavnet, etter scrolling ---------- */
function initMastheadScroll() {
  const header = document.querySelector(".avis-forside .avis-masthead");
  if (!header) return;

  // Endre DOM bare når synligheten faktisk skifter, slik at notisbåndet
  // ikke påvirkes av arbeid ved hver scroll-hendelse.
  let hidden = null;
  const sync = () => {
    const next = window.scrollY > 64;
    if (hidden === next) return;
    hidden = next;
    header.classList.toggle("avis-rullet", hidden);
  };
  window.addEventListener("scroll", sync, { passive: true });
  sync();
}

/* ---------- Felles toppmeny på artikkel- og debattsider ---------- */
function initSharedHeader() {
  const placeholder = document.getElementById("header-placeholder");
  if (!placeholder) return Promise.resolve();

  // Løs lenker fra plasseringen til script.js: samme kode fungerer for
  // både rotfiler og artikkelundersider under /artikler/ og /posts/.
  const script = Array.from(document.scripts).find(el =>
    /\/script\.js(?:\?.*)?$/.test(el.src)
  );
  const root = script ? new URL(".", script.src) : new URL("../", location.href);

  // Behold alltid en synlig vei tilbake selv om lasting feiler.
  const fallback = document.createElement("a");
  fallback.href = new URL("index.html", root).href;
  fallback.textContent = "← Til Paradisavisa";
  fallback.className = "avis-fallback-link";
  placeholder.replaceChildren(fallback);

  return fetch(new URL("header.html", root), { cache: "no-store" })
    .then(response => {
      if (!response.ok) throw new Error("Toppmenyen kunne ikke lastes");
      return response.text();
    })
    .then(html => {
      const template = document.createElement("template");
      template.innerHTML = html.trim();
      const header = template.content.querySelector("header.avisa-shared-header");
      if (!header) throw new Error("Felles toppmeny mangler header");

      // Innholdet kommer fra prosjektets egen header.html. Normaliser alle
      // interne lenker slik at de fungerer også fra artikler/ og posts/.
      header.querySelectorAll("a[href]").forEach(link => {
        const raw = link.getAttribute("href");
        if (raw && !raw.startsWith("#")) link.href = new URL(raw, root).href;
      });
      placeholder.replaceWith(header);
      if (!document.querySelector(".notisbånd")) {
        document.body.classList.add("har-felles-header");
      }
      initAvisaMenu();
    })
    .catch(err => {
      console.error("Felles toppmeny feilet:", err);
      // Den synlige fallback-lenken beholdes.
    });
}

/* ---------- Navigasjon – tilgjengelig også med tastatur og berøring ---------- */
function initAvisaMenu() {
  const headers = document.querySelectorAll(".avis-topp");
  headers.forEach(header => {
    const button = header.querySelector(".nav-toggle");
    const nav = header.querySelector(".avisa-menu");
    if (!button || !nav) return;

    function setOpen(open) {
      nav.hidden = !open;
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Lukk meny" : "Åpne meny");
      const glyph = button.querySelector(".nav-toggle-icon");
      if (glyph) glyph.textContent = open ? "×" : "☰";
    }

    setOpen(false);
    button.hidden = false;
    document.documentElement.classList.add("avis-meny-klar");

    button.addEventListener("click", () => setOpen(nav.hidden));

    nav.addEventListener("click", e => {
      if (e.target.closest("a")) setOpen(false);
    });

    document.addEventListener("click", e => {
      if (!header.contains(e.target)) setOpen(false);
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && !nav.hidden) {
        setOpen(false);
        button.focus();
      }
    });
  });
}


/* ---------- Kategoriarkiv: Innenriks/Utenriks, kultur beholdes separat ---------- */
function loadCategoryArchive() {
  const containers = Array.from(document.querySelectorAll("[data-artikkelkategori]"));
  if (!containers.length) return;
  const type = containers[0].dataset.artikkelkategori;
  if (!["nyheter", "kultur", "forskning", "psyko"].includes(type)) return;

  const sources = type === "kultur"
    ? ["Kulturhjul.json"]
    : type === "forskning" ? ["Forskningshjul.json"] : type === "psyko" ? ["Psykohjul.json"] : ["Nyhetshjul.json", "Nyhetshjul2.json"];

  Promise.all(sources.map(path =>
    fetch(path, { cache: "no-store" }).then(response => {
      if (!response.ok) throw new Error("Kunne ikke hente " + path);
      return response.json();
    })
  )).then(groups => {
    const seen = new Set();
    const items = groups.flat()
      .filter(x => x && x.url && x.title)
      .filter(x => type !== "forskning" || isResearchArticle(x))
      .filter(x => type !== "kultur" || x.seksjon !== "sprak")
      .filter(x => type !== "psyko" || /^artikler\/[a-z0-9-]+\.html$/.test(x.url))
      .filter(x => {
        if (seen.has(x.url)) return false;
        seen.add(x.url);
        return true;
      })
      .sort((a,b) => String(b.date||"").localeCompare(String(a.date||"")));

    for (const container of containers) {
      // Bare nyhetsarkivet er geografisk inndelt. Kulturarket beholder alt.
      const nyhetsomrade = container.dataset.nyhetsomrade;
      const relevante = type === "nyheter" && nyhetsomrade
        ? items.filter(item => item.geografi === nyhetsomrade)
        : items;
      container.replaceChildren();
      if (!relevante.length) {
        const empty = document.createElement("p");
        empty.textContent = type === "forskning" ? "Ingen publiserte forskningsartikler ennå." : "Ingen arkiverte saker i denne kategorien ennå.";
        container.appendChild(empty);
        continue;
      }
      for (const item of relevante) {
        const card = document.createElement("a");
        card.className = "hjul-card";
        card.href = item.url;
        if (item.image) {
          const image = document.createElement("img");
          image.src = item.image;
          image.alt = "";
          image.loading = "lazy";
          card.appendChild(image);
        }
        const heading = document.createElement("h3");
        heading.textContent = item.title;
        card.appendChild(heading);
        if (type === "forskning") appendResearchLabel(card,item);
        if (item.date) {
          const time = document.createElement("time");
          time.className = "arkiv-dato";
          time.dateTime = item.date;
          try {
            time.textContent = new Date(item.date + "T12:00:00").toLocaleDateString(
              "nb-NO", {day:"numeric",month:"long",year:"numeric"}
            );
          } catch (_) {
            time.textContent = item.date;
          }
          card.appendChild(time);
        }
        if (item.excerpt) {
          const excerpt = document.createElement("p");
          excerpt.textContent = item.excerpt;
          card.appendChild(excerpt);
        }
        container.appendChild(card);
      }
    }
  }).catch(err => {
    console.error("Kategoriarkivet feilet:", err);
    for (const container of containers) {
      const fallback = document.createElement("p");
      fallback.textContent = "Arkivet kunne ikke lastes. Prøv å åpne siden på nytt.";
      container.replaceChildren(fallback);
    }
  });
}

/* ---------- Notisferskhet: ikke vis gamle eller udaterte nyheter ---------- */
function isNotisAktuell(notis, now = new Date()) {
  if (!notis || typeof notis.text !== "string" || !notis.text.trim()) return false;
  const parseDato = value => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [aar, maaned, dag] = value.split("-").map(Number);
    const dato = new Date(aar, maaned - 1, dag);
    return dato.getFullYear() === aar && dato.getMonth() === maaned - 1 &&
      dato.getDate() === dag ? dato : null;
  };
  const dato = parseDato(notis.date);
  if (!dato) return false;
  const dagnummer = value => Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()) / 86400000;
  const alder = dagnummer(now) - dagnummer(dato);
  // Tre kalenderdager som standard (publiseringsdagen + de to neste).
  // Redaksjonelt expires kan korte ned eller forlenge til høyst 14 dager.
  if (alder < 0 || alder >= (notis.expires == null ? 3 : 14)) return false;
  if (notis.expires != null) {
    const utloep = parseDato(notis.expires);
    if (!utloep || dagnummer(now) > dagnummer(utloep)) return false;
  }
  return true;
}

/* ---------- Oppdatering av radioens redaksjonelle nyhetskø ---------- */
// Stabile ID-er brukes når de finnes. Eldre notiser uten ID identifiseres
// med kilde, dato, kategori og originaltekst; endringer i tekst er nye versjoner.
function radioNotisNokkel(notis) {
  if (notis && typeof notis.id === "string" && notis.id.trim())
    return "id:" + notis.id.trim();
  return "eldre:" + JSON.stringify([
    notis?.date || "", notis?.url || "", notis?.category || "", notis?.text || ""
  ]);
}

// Én stabil intern adresse per notis, også for historiske oppføringer uten ID.
function notisVisningsId(notis) {
  if (typeof notis?.id === "string" && notis.id.trim()) return notis.id.trim();
  const identitet = JSON.stringify([
    notis?.date || "", notis?.url || "", notis?.category || "", notis?.text || ""
  ]);
  // Deterministisk FNV-1a som gir korte lenker for det gamle arkivet.
  let hash = 2166136261;
  for (let i = 0; i < identitet.length; i++)
    hash = Math.imul(hash ^ identitet.charCodeAt(i), 16777619) >>> 0;
  const dato = /^\d{4}-\d{2}-\d{2}$/.test(notis?.date || "") ? notis.date : "udatert";
  return "arkiv-" + dato + "-" + hash.toString(36);
}

function notisSideLenke(notis) {
  // script.js sin katalog er riktig også fra /artikler/ og andre undersider.
  const appScript = Array.from(document.scripts)
    .find(el => el.src.split("?")[0].endsWith("/script.js"));
  const url = new URL("notiser.html", appScript?.src || window.location.href);
  url.searchParams.set("id", notisVisningsId(notis));
  return url.href;
}

function notisOriginalkilde(notis) {
  if (typeof notis?.url !== "string") return null;
  try {
    const url = new URL(notis.url);
    return url.protocol === "https:" ? url : null;
  } catch (_) { return null; }
}

// Hentede notiser er autoritative: slettede og utløpte saker utgår.
// Nye saker kommer først ved rundeskifte; kjente beholdes i radiokøens
// forrige rekkefølge slik at en redaksjonell omstokking ikke nullstiller flyten.
function prioriterNyeRadioNotiser(gamle, hentede, now = new Date()) {
  const tidligere = Array.isArray(gamle) ? gamle : [];
  const innkomne = Array.isArray(hentede) ? hentede : [];
  const gamleNokler = new Set(tidligere.map(radioNotisNokkel));
  const oppdatert = new Map();
  for (const notis of innkomne) {
    if (!isNotisAktuell(notis, now)) continue;
    const nokkel = radioNotisNokkel(notis);
    if (!oppdatert.has(nokkel)) oppdatert.set(nokkel, notis);
  }
  const prioritet = [];
  for (const [nokkel, notis] of oppdatert) {
    if (!gamleNokler.has(nokkel)) prioritet.push(notis);
  }
  for (const gammel of tidligere) {
    const nokkel = radioNotisNokkel(gammel);
    if (oppdatert.has(nokkel)) {
      prioritet.push(oppdatert.get(nokkel));
      oppdatert.delete(nokkel);
    }
  }
  return prioritet;
}

// Ferskeste publiseringsdag kommer først. Innen samme dag veksles kategorier
// når mulig, uten å endre dato, tekst eller redaksjonell prioritering av nye
// notiser. Nye ID-er får en egen prioritert gruppe før resten av køen.
function fordelRadioKategorier(notiser, forrigeKategori = "", prioriterteNokler = new Set()) {
  const unike = new Map();
  for (const notis of Array.isArray(notiser) ? notiser : []) {
    const nokkel = radioNotisNokkel(notis);
    if (!unike.has(nokkel)) unike.set(nokkel, notis);
  }
  const erPrioritert = notis => prioriterteNokler.has(radioNotisNokkel(notis));
  const kategori = notis => String(notis?.category || "Nyheter").trim().toLocaleLowerCase("nb-NO");
  const sortert = [...unike.values()].sort((a, b) =>
    Number(erPrioritert(b)) - Number(erPrioritert(a)) ||
    String(b.date || "").localeCompare(String(a.date || "")));
  const resultat = [];
  let forrige = String(forrigeKategori || "").trim().toLocaleLowerCase("nb-NO");
  while (sortert.length) {
    // Bare lik prioritet og samme dato kan bytte plass. Eldre saker skal
    // aldri fortrenge ferskere, og nye saker skal ikke havne bak gamle.
    const erNy = erPrioritert(sortert[0]);
    const dato = sortert[0].date;
    const slutt = sortert.findIndex(n => erPrioritert(n) !== erNy || n.date !== dato);
    const gruppe = sortert.splice(0, slutt < 0 ? sortert.length : slutt);
    while (gruppe.length) {
      const alternativ = gruppe.findIndex(n => kategori(n) !== forrige);
      const [neste] = gruppe.splice(alternativ >= 0 ? alternativ : 0, 1);
      resultat.push(neste);
      forrige = kategori(neste);
    }
  }
  return resultat;
}

// Når en ny katalog ankommer midt i sendingen, ligger alt som er lest
// (inkludert nåværende notis) foran neste avspillingsindeks. Da kan ingen
// indeksforskyvning lese samme notis to ganger eller hoppe over nye saker.
function oppdaterRadioKoUnderSending(gammelKo, hentede, nesteIndeks, gjeldende, now = new Date()) {
  const tidligere = Array.isArray(gammelKo) ? gammelKo : [];
  const oppdatert = prioriterNyeRadioNotiser(tidligere, hentede, now);
  const gamleNokler = new Set(tidligere.map(radioNotisNokkel));
  const nyeNokler = new Set(oppdatert.filter(n => !gamleNokler.has(radioNotisNokkel(n)))
    .map(radioNotisNokkel));
  const oppdaterteNokler = new Map(oppdatert.map(n => [radioNotisNokkel(n), n]));
  const hoert = tidligere.slice(0, Math.max(0, nesteIndeks))
    .map(n => oppdaterteNokler.get(radioNotisNokkel(n))).filter(Boolean);
  const horteNokler = new Set(hoert.map(radioNotisNokkel));
  const gjenstaar = oppdatert.filter(n => !horteNokler.has(radioNotisNokkel(n)));
  const ko = [...hoert, ...fordelRadioKategorier(gjenstaar, gjeldende?.category, nyeNokler)];
  const gjeldendeIndeks = gjeldende
    ? ko.findIndex(n => radioNotisNokkel(n) === radioNotisNokkel(gjeldende)) : -1;
  return { ko, nesteIndeks: hoert.length, gjeldendeIndeks };
}

/* ---------- Godkjent radiotekst med konservativ uttaletilpasning ---------- */
// Bare trygge, entydige forkortelser utvides automatisk. Ukjente navn,
// stedsnavn og initialord krever eksplisitt redaksjonelt uttalevalg.
const radioForkortelser = Object.freeze({
  KI: "kunstig intelligens",
  SV: "Sosialistisk Venstreparti",
  MDG: "Miljøpartiet De Grønne",
  NHO: "Næringslivets Hovedorganisasjon",
  NRK: "Norsk rikskringkasting"
});
function norskRadioTall(tall) {
  const underTjue = ["null", "ett", "to", "tre", "fire", "fem", "seks", "sju",
    "åtte", "ni", "ti", "elleve", "tolv", "tretten", "fjorten", "femten",
    "seksten", "sytten", "atten", "nitten"];
  if (tall < 20) return underTjue[tall];
  const tier = ["", "", "tjue", "tretti", "førti", "femti"][Math.floor(tall / 10)];
  return tier + (tall % 10 === 1 ? "en" : tall % 10 ? underTjue[tall % 10] : "");
}
function norskRadioKlokkeslett(timer, minutter) {
  const time = Number(timer);
  const minutt = Number(minutter);
  if (!Number.isInteger(time) || !Number.isInteger(minutt) ||
      time < 0 || time > 23 || minutt < 0 || minutt > 59) return null;
  return norskRadioTall(time) + (minutt === 0 ? "" :
    " " + (minutt < 10 ? "null " : "") + norskRadioTall(minutt));
}
function lagRadioOpplesning(notis) {
  // speechText er hele redaksjonens alternative taletekst.
  // speechPronunciations er et mindre, lokalt uttaleoppslag for egennavn
  // og vanskelige fraser. Begge påvirker bare Web Speech, aldri notisbåndet.
  const tekst = typeof notis?.speechText === "string" && notis.speechText.trim()
    ? notis.speechText : notis?.text;
  let innhold = String(tekst || "").trim();
  const uttaler = notis?.speechPronunciations;
  if (uttaler && typeof uttaler === "object" && !Array.isArray(uttaler)) {
    for (const [original, erstatning] of Object.entries(uttaler).slice(0, 20)) {
      if (!original || original.length > 90 || typeof erstatning !== "string" ||
          !erstatning.trim() || erstatning.length > 180) continue;
      // Erstatt bare hele navn/fraser: "Alta" kan ikke endre "Altaværing".
      const bokstavelig = original.replace(/[.*+?^$()|[\]{}\\]/g, "\\$&");
      const navn = new RegExp("(^|[^\\p{L}\\p{N}])" + bokstavelig +
        "(?=$|[^\\p{L}\\p{N}])", "gu");
      innhold = innhold.replace(navn, (_, foran) => foran + erstatning);
    }
  }
  // Et initialord som KI-bruk trenger sin egen redaksjonelle frase;
  // utvid aldri automatisk midt i sammensatte ord eller personnavn.
  innhold = innhold.replace(
    /(^|[^A-Za-zÆØÅæøå0-9])([A-Z]{2,5})(?=$|[^A-Za-zÆØÅæøå0-9-])/g,
    (hele, foran, forkortelse) => foran + (radioForkortelser[forkortelse] || forkortelse));
  innhold = innhold
    .replace(/\bbl\.\s*a\./gi, "blant annet")
    .replace(/\bf\.\s*eks\./gi, "for eksempel")
    .replace(/\bca\./gi, "cirka")
    .replace(/\bkl\.\s*(?=\d)/gi, "klokken ")
    .replace(/\bklokken\s+(\d{1,2})[.:](\d{2})\s+til\s+(\d{1,2})[.:](\d{2})\b/gi,
      (hele, t1, m1, t2, m2) => {
        const fra = norskRadioKlokkeslett(t1, m1);
        const til = norskRadioKlokkeslett(t2, m2);
        return fra && til ? "klokken " + fra + " til " + til : hele;
      })
    .replace(/\bklokken\s+(\d{1,2})[.:](\d{2})\b/gi,
      (hele, timer, minutter) => {
        const uttale = norskRadioKlokkeslett(timer, minutter);
        return uttale ? "klokken " + uttale : hele;
      });
  const enhet = (mengde, type) => {
    const ett = Number(String(mengde).replace(/[ .\u00a0]/g, "").replace(",", ".")) === 1;
    return type.toLowerCase() === "mrd"
      ? ett ? "milliard" : "milliarder"
      : ett ? "million" : "millioner";
  };
  innhold = innhold
    .replace(/\b(\d+(?:[ .\u00a0]\d{3})*(?:[,.]\d+)?)\s*(mrd|mill)\.\s*kr\b/gi,
      (_, mengde, type) => mengde + " " + enhet(mengde, type) + " kroner")
    .replace(/\b(\d+(?:[ .\u00a0]\d{3})*(?:[,.]\d+)?)\s*(mrd|mill)\./gi,
      (_, mengde, type) => mengde + " " + enhet(mengde, type))
    .replace(/\b(\d+(?:[ .\u00a0]\d{3})*(?:[,.]\d+)?)\s*kr\b/gi, "$1 kroner")
    .replace(/\b(\d+(?:[ .\u00a0]\d{3})*(?:[,.]\d+)?)\s*%/g, "$1 prosent");
  return String(notis?.category || "Nyheter").trim() + ". " + innhold;
}

/* ---------- Notisbånd: rolig, jevn og sømløs bevegelse ---------- */
function loadNotiser() {
  // Alle sider bruker samme kildekontrollerte og daterte notisstrøm.
  const filename = "notiser.json";
  // Bruk script.js sin katalog, slik at notiser virker også i /artikler/.
  const appScript = Array.from(document.scripts).find(el => el.src.split("?")[0].endsWith("/script.js"));
  const source = new URL(filename, appScript?.src || window.location.href);
  return fetch(source, { cache: "no-store" })
    .then(response => {
      if (!response.ok) throw new Error("Kunne ikke hente notiser");
      return response.json();
    })
    .then(items => {
      const band = document.querySelector(".notisbånd");
      const innhold = band?.querySelector(".notisinnhold");
      if (!band || !innhold || !Array.isArray(items)) return;
      // Samme datoorden i notisbåndet og radiosiden, uavhengig av filrekkefølge.
      let aktuelle = items.filter(item => isNotisAktuell(item))
        .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
      band.hidden = !aktuelle.length;
      if (!aktuelle.length) {
        band.style.display = "none";
        innhold.replaceChildren();
        window.dispatchEvent(new Event("paradisradio:empty"));
        // Siden kan stå åpen uten notiser til neste publisering.
        window.setTimeout(loadNotiser, 5 * 60 * 1000);
        return;
      }
      band.style.removeProperty("display");

      band.setAttribute("aria-label", "Notisbånd");
      band.setAttribute("aria-live", "off");

      // Egen klippet lesesone for teksten: pauseknappen dekker ingen ord.
      let visning = band.querySelector(".notis-visning");
      if (!visning) {
        visning = document.createElement("div");
        visning.className = "notis-visning";
        innhold.before(visning);
        visning.appendChild(innhold);
      }

      innhold.classList.remove("is-running");
      innhold.replaceChildren();
      band.querySelector(".notis-kontroller")?.remove();
      // Et kort, resirkulerende spor i stedet for å animere hele
      // nyhetslisten to ganger. Store transform-lag hakker under scrolling
      // på mobil, særlig når nettleserens adresselinje endrer størrelse.
      const lagNotiselement = n => {
        const element = document.createElement("span");
        element.className = "notis-element";
        element.dataset.notisKey = radioNotisNokkel(n);
        const item = document.createElement("span");
        item.className = "notis-tekst";
        const category = document.createElement("strong");
        category.textContent = String(n.category || "") + ":";
        item.append(category, document.createTextNode(" " + String(n.text || "")));

        // Notisbåndet åpner vår egen notis. Originalkilden ligger på notissiden.
        const link = document.createElement("a");
        link.href = notisSideLenke(n);
        link.title = "Les notisen i Paradisavisa";
        link.appendChild(item);
        const wrapper = link;
        const skille = document.createElement("span");
        skille.className = "notis-skille";
        skille.textContent = "•";
        element.append(wrapper, skille);
        return element;
      };
      let nesteNotisIndeks = 0;
      const leggTilNesteNotis = () => {
        const element = lagNotiselement(aktuelle[nesteNotisIndeks % aktuelle.length]);
        nesteNotisIndeks++;
        innhold.appendChild(element);
      };
      const oppdaterTilgjengelighet = () => {
        // Dupliserte/offscreen tekster skal ikke leses gjentatte ganger,
        // men notisen som ruller ut skal fortsatt kunne åpnes.
        Array.from(innhold.children).forEach((element, index) => {
          const lenke = element.querySelector("a");
          if (index === 0) {
            element.removeAttribute("aria-hidden");
            if (lenke) lenke.removeAttribute("tabindex");
          } else {
            element.setAttribute("aria-hidden", "true");
            if (lenke) lenke.tabIndex = -1;
          }
        });
      };
      const fyllNotisspor = () => {
        if (!innhold.firstElementChild) leggTilNesteNotis();
        const forsteBredde = innhold.firstElementChild.getBoundingClientRect().width;
        // Også når første notis har rullet helt ut, må den neste fylle
        // hele visningsbredden slik at båndet aldri får tomme mellomrom.
        const minsteBredde = forsteBredde + visning.clientWidth + 40;
        let lagtTil = 0;
        while (innhold.scrollWidth < minsteBredde && lagtTil++ < 24) {
          leggTilNesteNotis();
        }
        oppdaterTilgjengelighet();
      };

      // Behold 2×, 4× og 5×, men la nettleserens compositor drive
      // bevegelsen. Ingen scroll-listener, per-frame JS eller store kopier.
      const fartvalg = [2, 4, 5];
      let valgtFart = 2;
      try {
        const lagret = Number(localStorage.getItem("paradisavisa-notisfart"));
        if (fartvalg.includes(lagret)) valgtFart = lagret;
        else if (lagret === 6) {
          // Tidligere 6× blir 5× ved oppgradering, også på iPad.
          valgtFart = 5;
          localStorage.setItem("paradisavisa-notisfart", "5");
        }
      } catch (_) { /* Lokallagring kan være blokkert. */ }

      let tickerAnimasjon = null;
      const grunnfart = () => window.matchMedia("(max-width: 700px)").matches ? 30 : 38;
      const kanSpille = () => !band.classList.contains("is-paused") &&
        !visning.contains(document.activeElement) &&
        !(window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
          visning.matches(":hover"));
      const oppdaterHastighet = () => {
        const forsteBredde = innhold.firstElementChild?.getBoundingClientRect().width || 0;
        if (!forsteBredde) return;
        const varighet = forsteBredde / grunnfart();
        innhold.style.setProperty("--ticker-duration", (varighet / valgtFart).toFixed(2) + "s");
        if (tickerAnimasjon) tickerAnimasjon.playbackRate = valgtFart;
      };
      const startNesteNotis = () => {
        fyllNotisspor();
        const forste = innhold.firstElementChild;
        const bredde = forste?.getBoundingClientRect().width || 0;
        if (bredde <= 0 || typeof innhold.animate !== "function") return;
        const animasjon = innhold.animate([
          { transform: "translate3d(0,0,0)" },
          { transform: "translate3d(-" + bredde + "px,0,0)" }
        ], { duration: bredde / grunnfart() * 1000, easing: "linear", fill: "forwards" });
        tickerAnimasjon = animasjon;
        oppdaterHastighet();
        if (!kanSpille()) animasjon.pause();
        animasjon.onfinish = () => {
          if (tickerAnimasjon !== animasjon) return;
          tickerAnimasjon = null;
          // Fjern første notis og nullstill forflytningen i samme frame:
          // neste notis beholder nøyaktig posisjonen sin.
          animasjon.cancel();
          forste.remove();
          startNesteNotis();
        };
      };
      visning.addEventListener("focusin", () => tickerAnimasjon?.pause());
      visning.addEventListener("focusout", () => {
        if (kanSpille()) tickerAnimasjon?.play();
      });
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        visning.addEventListener("mouseenter", () => tickerAnimasjon?.pause());
        visning.addEventListener("mouseleave", () => {
          if (kanSpille()) tickerAnimasjon?.play();
        });
      }

      // Én knapp åpner båndhastighet, talehastighet og avspillingskontroller.
      const kontroller = document.createElement("div");
      kontroller.className = "notis-kontroller";
      const valgknapp = document.createElement("button");
      valgknapp.type = "button";
      valgknapp.className = "notis-valgknapp";
      valgknapp.setAttribute("aria-label", "Åpne nyhetsradio og notiskontroller");
      valgknapp.setAttribute("aria-haspopup", "true");
      valgknapp.setAttribute("aria-expanded", "false");
      valgknapp.title = "Nyhetsradio og kontroller";
      valgknapp.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9.5L17 4.5"/><rect x="3" y="9" width="18" height="12" rx="2.3"/><circle cx="9" cy="15" r="3"/><path d="M15.5 14h3M15.5 17h3"/></svg>';

      const panel = document.createElement("div");
      panel.className = "notis-valgpanel";
      panel.id = "notis-valgpanel";
      panel.hidden = true;
      panel.setAttribute("role", "group");
      panel.setAttribute("aria-label", "Notisbånd og Paradisavisas nyhetsradio");
      valgknapp.setAttribute("aria-controls", panel.id);

      const overskrift = document.createElement("strong");
      overskrift.className = "notis-paneloverskrift";
      overskrift.textContent = "PARADISAVISA · NYHETSRADIO";
      panel.appendChild(overskrift);

      const pauseknapp = document.createElement("button");
      pauseknapp.type = "button";
      pauseknapp.className = "notis-pause";
      const pauseikon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14M17 5v14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
      const startikon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>';
      const visPauseknapp = () => {
        const pauset = band.classList.contains("is-paused");
        pauseknapp.innerHTML = (pauset ? startikon : pauseikon) +
          '<span>' + (pauset ? "Start nyhetsbåndet" : "Pause nyhetsbåndet") + '</span>';
        pauseknapp.setAttribute("aria-label", pauset ? "Start notisbåndet" : "Pause notisbåndet");
        pauseknapp.setAttribute("aria-pressed", String(pauset));
      };
      pauseknapp.addEventListener("click", () => {
        band.classList.toggle("is-paused");
        if (kanSpille()) tickerAnimasjon?.play();
        else tickerAnimasjon?.pause();
        visPauseknapp();
      });
      visPauseknapp();
      panel.appendChild(pauseknapp);

      const hastighet = document.createElement("div");
      hastighet.className = "notis-hastighet";
      const fartknapp = document.createElement("button");
      fartknapp.type = "button";
      fartknapp.className = "notis-fartknapp";
      fartknapp.setAttribute("aria-expanded", "false");
      fartknapp.setAttribute("aria-controls", "notis-fartmeny");
      const fartmeny = document.createElement("div");
      fartmeny.className = "notis-fartmeny";
      fartmeny.id = "notis-fartmeny";
      fartmeny.hidden = true;
      fartmeny.setAttribute("role", "group");
      fartmeny.setAttribute("aria-label", "Velg hastighet for notisbåndet");
      const oppdaterFartknapper = () => {
        fartknapp.textContent = "Tekstbånd · " + valgtFart + "×";
        fartknapp.setAttribute("aria-label", "Velg hastighet for notisbåndet – nå " + valgtFart + "×");
        fartmeny.querySelectorAll("button[data-fart]").forEach(knapp => {
          knapp.setAttribute("aria-pressed", String(Number(knapp.dataset.fart) === valgtFart));
        });
      };
      for (const fart of fartvalg) {
        const knapp = document.createElement("button");
        knapp.type = "button";
        knapp.dataset.fart = String(fart);
        knapp.textContent = fart + "×";
        knapp.addEventListener("click", () => {
          valgtFart = fart;
          try { localStorage.setItem("paradisavisa-notisfart", String(fart)); }
          catch (_) { /* Valget fungerer likevel. */ }
          oppdaterFartknapper();
          oppdaterHastighet();
          fartmeny.hidden = true;
          fartknapp.setAttribute("aria-expanded", "false");
          fartknapp.focus();
        });
        fartmeny.appendChild(knapp);
      }
      fartknapp.addEventListener("click", () => {
        fartmeny.hidden = !fartmeny.hidden;
        fartknapp.setAttribute("aria-expanded", String(!fartmeny.hidden));
      });
      hastighet.append(fartknapp, fartmeny);
      panel.appendChild(hastighet);
      oppdaterFartknapper();

      // Bruk nettleserens talesyntese; ingen ekstern radiotjeneste eller avgift.
      // Tale startes bare med et brukergest, og stoppes når siden forlates.
      const tale = window.speechSynthesis;
      const harTale = Boolean(tale && typeof window.SpeechSynthesisUtterance === "function");
      // Norsk systemstemme og separat taletempo i samme meny som båndhastigheten.
      const radioInnstillinger = document.createElement("div");
      radioInnstillinger.className = "notis-radio-innstillinger";

      const stemmeLabel = document.createElement("label");
      stemmeLabel.htmlFor = "notis-radiostemme";
      stemmeLabel.textContent = "Norsk opplesningsstemme";
      const stemmeSelect = document.createElement("select");
      stemmeSelect.id = "notis-radiostemme";
      stemmeSelect.className = "notis-stemme-select";
      stemmeSelect.disabled = !harTale;
      const stemmeInfo = document.createElement("span");
      stemmeInfo.className = "notis-stemme-info";
      let valgtStemme = "";
      try { valgtStemme = localStorage.getItem("paradisavisa-radiostemme") || ""; }
      catch (_) { /* Lokal lagring er valgfri. */ }
      let norskeStemmer = [];
      const stemmeNokkel = stemme => [stemme.voiceURI || "", stemme.lang || "", stemme.name || ""].join("|");
      // Stemmelisten kommer ofte asynkront på iPad. Varsle radiosiden når den endres.
      let varsleStemmevalg = () => {};
      const oppdaterStemmer = () => {
        let alleStemmer = [];
        try { alleStemmer = tale?.getVoices?.() || []; } catch (_) { /* Enkelte nettlesere støtter ikke stemmelisten. */ }
        norskeStemmer = Array.from(alleStemmer).filter(stemme =>
          /^(?:nb|nn|no)(?:-|_)/i.test(String(stemme.lang || "")));
        stemmeSelect.replaceChildren();
        const automatisk = document.createElement("option");
        automatisk.value = "";
        automatisk.textContent = "Automatisk norsk stemme";
        stemmeSelect.appendChild(automatisk);
        for (const stemme of norskeStemmer) {
          const valg = document.createElement("option");
          valg.value = stemmeNokkel(stemme);
          valg.textContent = stemme.name + " (" + stemme.lang + ")";
          stemmeSelect.appendChild(valg);
        }
        stemmeSelect.value = norskeStemmer.some(stemme => stemmeNokkel(stemme) === valgtStemme)
          ? valgtStemme : "";
        stemmeInfo.textContent = !harTale ? "Opplesning er ikke tilgjengelig i nettleseren." :
          norskeStemmer.length ? "Stemmen brukes fra neste notis." :
          "Ingen norsk stemme funnet. Nettleserens standardstemme brukes.";
        varsleStemmevalg();
      };
      stemmeSelect.addEventListener("change", () => {
        valgtStemme = stemmeSelect.value;
        try { localStorage.setItem("paradisavisa-radiostemme", valgtStemme); }
        catch (_) { /* Valget virker denne økten. */ }
        varsleStemmevalg();
      });
      if (harTale && typeof tale.addEventListener === "function") {
        tale.addEventListener("voiceschanged", oppdaterStemmer);
      } else if (harTale && "onvoiceschanged" in tale) {
        // Fallback for nettlesere som eksponerer bare hendelsesegenskapen.
        const forrige = tale.onvoiceschanged;
        tale.onvoiceschanged = event => {
          if (typeof forrige === "function") forrige.call(tale, event);
          oppdaterStemmer();
        };
      }
      oppdaterStemmer();

      // Gjeninnført separat taletempo fra PR #73. Dette påvirker aldri
      // notisbåndets 2×/4×/5× og gjelder fra neste oppleste nyhet.
      const taletempo = [
        { verdi: 0.9, tekst: "0,9× – rolig" },
        { verdi: 1, tekst: "1,0× – normalt" },
        { verdi: 1.1, tekst: "1,1× – raskere" }
      ];
      let valgtTaletempo = 1;
      try {
        const lagret = Number(localStorage.getItem("paradisavisa-radiotempo"));
        if (taletempo.some(valg => valg.verdi === lagret)) valgtTaletempo = lagret;
      } catch (_) { /* Uten lokal lagring brukes normalt taletempo. */ }
      const tempoLabel = document.createElement("label");
      tempoLabel.htmlFor = "notis-radiotempo";
      tempoLabel.textContent = "Talehastighet";
      const tempoSelect = document.createElement("select");
      tempoSelect.id = "notis-radiotempo";
      tempoSelect.className = "notis-tempo-select";
      tempoSelect.disabled = !harTale;
      for (const valg of taletempo) {
        const option = document.createElement("option");
        option.value = String(valg.verdi);
        option.textContent = valg.tekst;
        tempoSelect.appendChild(option);
      }
      tempoSelect.value = String(valgtTaletempo);
      const settTaletempo = verdi => {
        const nummer = Number(verdi);
        if (!taletempo.some(valg => valg.verdi === nummer)) return;
        valgtTaletempo = nummer;
        tempoSelect.value = String(nummer);
        try { localStorage.setItem("paradisavisa-radiotempo", String(nummer)); }
        catch (_) { /* Valget gjelder likevel i denne fanen. */ }
        varsleSpiller();
      };
      tempoSelect.addEventListener("change", () => settTaletempo(tempoSelect.value));
      radioInnstillinger.append(stemmeLabel, stemmeSelect, stemmeInfo, tempoLabel, tempoSelect);

      const radioknapp = document.createElement("button");
      radioknapp.type = "button";
      radioknapp.className = "notis-radio";
      radioknapp.disabled = !harTale;
      const radiostatus = document.createElement("span");
      radiostatus.className = "notis-radiostatus";
      radiostatus.setAttribute("role", "status");
      radiostatus.setAttribute("aria-live", "polite");
      radiostatus.textContent = harTale ?
        "Trykk Les opp for å starte nyhetsradioen." :
        "Opplesning støttes ikke i denne nettleseren.";
      let radioAktiv = false;
      let radioPauset = false;
      let radioVenter = false;
      let radioVersjon = 0;
      let radioIndeks = 0;
      let radioGjeldendeIndeks = -1;
      let radioKreverOmstart = false;
      let radioOvergangTimeout = null;
      let radioVarSkjult = false;
      const mellomNyheterMs = 650;
      let radioSistOppdatert = Date.now();
      let radiosaker = fordelRadioKategorier(aktuelle);
      // Kun siste valgte nyhet lagres lokalt; aldri tale, brukerprofil eller
      // en avspillingsøkt som kan starte automatisk ved neste besøk.
      const sisteRadioNokkel = "paradisavisa-radio-siste-v1";
      const finnLagretRadioIndeks = () => {
        let nokkel = "";
        try {
          const lagret = JSON.parse(localStorage.getItem(sisteRadioNokkel) || "null");
          if (lagret && typeof lagret.nokkel === "string") nokkel = lagret.nokkel;
        } catch (_) { /* Privat modus kan blokkere lokallagring. */ }
        if (!nokkel) return -1;
        return radiosaker.filter(item => isNotisAktuell(item))
          .findIndex(item => radioNotisNokkel(item) === nokkel);
      };
      const lagreRadioPosisjon = notis => {
        try {
          localStorage.setItem(sisteRadioNokkel,
            JSON.stringify({ nokkel: radioNotisNokkel(notis) }));
        } catch (_) { /* Radioen virker fortsatt uten lokallagring. */ }
      };
      const spillerLyttere = new Set();
      const spillerTilstand = () => ({
        aktiv: radioAktiv,
        pauset: radioPauset,
        gjeldendeIndeks: radioGjeldendeIndeks,
        gjeldende: radioGjeldendeIndeks >= 0 ? radiosaker[radioGjeldendeIndeks] : null,
        notiser: radiosaker.filter(item => isNotisAktuell(item)),
        koIndeks: radioAktiv ? radiosaker.filter(item => isNotisAktuell(item)).indexOf(radiosaker[radioGjeldendeIndeks]) : -1,
        stemmer: norskeStemmer.map(stemme => ({ value: stemmeNokkel(stemme), label: stemme.name + " (" + stemme.lang + ")" })),
        valgtStemme: valgtStemme,
        valgtTaletempo: valgtTaletempo,
        gjenopptaIndeks: !radioAktiv ? finnLagretRadioIndeks() : -1,
        stemmeInfo: stemmeInfo.textContent,
        status: radiostatus.textContent,
        taleTilgjengelig: harTale
      });
      const varsleSpiller = () => {
        const tilstand = spillerTilstand();
        spillerLyttere.forEach(lytter => {
          try { lytter(tilstand); } catch (error) { console.error("Radiospiller:", error); }
        });
      };
      varsleStemmevalg = varsleSpiller;
      // Hvis radioen startes i en annen fane, stopp lokal opplesning.
      // Én nyhetskanal om gangen på samme origin der BroadcastChannel støttes.
      let radioKanal = null;
      const radioFane = Math.random().toString(36).slice(2);
      try {
        if (typeof BroadcastChannel === "function") {
          radioKanal = new BroadcastChannel("paradisavisa-nyhetsradio");
          radioKanal.addEventListener("message", event => {
            if (event.data?.type === "start" && event.data?.fane !== radioFane &&
                radioAktiv) stoppRadio("Nyhetsradioen spiller i en annen fane.");
          });
        }
      } catch (_) { /* Ingen fanesynkronisering i eldre nettlesere. */ }

      const radioPauseknapp = document.createElement("button");
      radioPauseknapp.type = "button";
      radioPauseknapp.className = "notis-radio-pause";
      const visRadio = () => {
        radioknapp.textContent = radioAktiv ? "■  Stopp opplesning" : "▶  Les opp notisene";
        radioknapp.setAttribute("aria-label", radioAktiv ? "Stopp nyhetsradio" : "Start nyhetsradio");
        radioknapp.setAttribute("aria-pressed", String(radioAktiv));
        radioPauseknapp.textContent = radioPauset ? "▶  Fortsett radio" : "Ⅱ  Pause radio";
        radioPauseknapp.setAttribute("aria-label", radioPauset ? "Fortsett nyhetsradio" : "Pause nyhetsradio");
        radioPauseknapp.setAttribute("aria-pressed", String(radioPauset));
        radioPauseknapp.disabled = !radioAktiv || !harTale ||
          typeof tale.pause !== "function" || typeof tale.resume !== "function";
        varsleSpiller();
      };
      const stoppRadio = (melding = "Nyhetsradioen er stoppet.") => {
        if (radioOvergangTimeout !== null) clearTimeout(radioOvergangTimeout);
        radioOvergangTimeout = null;
        radioKreverOmstart = false;
        const varPauset = radioPauset;
        radioAktiv = false;
        radioPauset = false;
        radioVenter = false;
        radioGjeldendeIndeks = -1;
        radioVersjon++;
        // Web Speech kan forbli pauset selv etter cancel(); nullstill før neste start.
        try {
          if (varPauset) tale?.resume?.();
          tale?.cancel();
        } catch (_) { /* Tale kan være utilgjengelig. */ }
        radiostatus.textContent = melding;
        band.classList.remove("is-radio");
        visRadio();
      };
      const begynnNesteRunde = (oppdaterte, versjon, nyeNokler = new Set()) => {
        const forrigeKategori = radiosaker[radioGjeldendeIndeks]?.category || "";
        radiosaker = fordelRadioKategorier(oppdaterte, forrigeKategori, nyeNokler);
        if (!radiosaker.length) {
          stoppRadio("Ingen ferske notiser å lese opp.");
          return;
        }
        // En eller to saker skal ikke spilles i en endeløs, kort løkke.
        // Nye publiseringer kan likevel starte neste runde hvis de kom inn nå.
        if (radiosaker.length <= 2 && nyeNokler.size === 0) {
          stoppRadio("Alle aktuelle nyheter er lest opp. Trykk Spill for å høre dem igjen.");
          return;
        }
        radioIndeks = 0;
        radioGjeldendeIndeks = -1;
        varsleSpiller();
        lesNeste(versjon);
      };
      const lesNeste = versjon => {
        if (!radioAktiv || versjon !== radioVersjon) return;
        if (radioPauset) {
          radioVenter = true;
          return;
        }
        radioVenter = false;
        if (radioIndeks >= radiosaker.length) {
          // Ikke gjenta utløpte nyheter; oppdater eksternt høyst hvert femte minutt.
          radiosaker = radiosaker.filter(item => isNotisAktuell(item));
          if (!radiosaker.length) {
            stoppRadio("Ingen ferske notiser å lese opp.");
            return;
          }
          if (Date.now() - radioSistOppdatert < 5 * 60 * 1000) {
            begynnNesteRunde(radiosaker, versjon);
            return;
          }
          radioSistOppdatert = Date.now();
          fetch(source, { cache: "no-store" }).then(response => {
            if (!response.ok) throw new Error("Notisoppdatering feilet");
            return response.json();
          }).then(data => {
            if (!radioAktiv || versjon !== radioVersjon) return;
            if (!Array.isArray(data)) throw new Error("Ugyldig notisliste");
            const gamleNokler = new Set(radiosaker.map(radioNotisNokkel));
            const nesteKo = prioriterNyeRadioNotiser(radiosaker, data);
            const nyeNokler = new Set(nesteKo.filter(n =>
              !gamleNokler.has(radioNotisNokkel(n))).map(radioNotisNokkel));
            begynnNesteRunde(nesteKo, versjon, nyeNokler);
          }).catch(() => {
            if (!radioAktiv || versjon !== radioVersjon) return;
            begynnNesteRunde(radiosaker.filter(item => isNotisAktuell(item)), versjon);
          });
          return;
        }
        const notis = radiosaker[radioIndeks];
        radioGjeldendeIndeks = radioIndeks++;
        if (!isNotisAktuell(notis)) {
          lesNeste(versjon);
          return;
        }
        radioKreverOmstart = false;
        const ytring = new window.SpeechSynthesisUtterance(lagRadioOpplesning(notis));
        ytring.lang = "nb-NO";
        ytring.rate = valgtTaletempo;
        const norsk = norskeStemmer.find(stemme => stemmeNokkel(stemme) === valgtStemme) ||
          norskeStemmer.find(stemme => /^nb[-_]NO$/i.test(stemme.lang) && stemme.default) ||
          norskeStemmer.find(stemme => /^nb[-_]NO$/i.test(stemme.lang)) ||
          norskeStemmer[0];
        if (norsk) {
          ytring.voice = norsk;
          ytring.lang = norsk.lang;
        }
        radiostatus.textContent = "Leser: " + String(notis.category || "Nyheter");
        varsleSpiller();
        // Et lite opphold mellom notisene skaper nyhetsrytme, uten ekstra syntetisk tale.
        ytring.onend = () => {
          if (!radioAktiv || versjon !== radioVersjon || radioKreverOmstart) return;
          if (radioPauset) {
            radioVenter = true;
            return;
          }
          radiostatus.textContent = "Kort pause før neste nyhet.";
          varsleSpiller();
          radioOvergangTimeout = setTimeout(() => {
            radioOvergangTimeout = null;
            if (radioAktiv && versjon === radioVersjon) lesNeste(versjon);
          }, mellomNyheterMs);
        };
        ytring.onerror = event => {
          if (!radioAktiv || versjon !== radioVersjon || radioOvergangTimeout !== null) return;
          // Programmatisk neste/forrige/stopp øker radioVersjon og treffer ikke her.
          // Safari kan ellers sende interrupted/canceled mens brukerens radio ser aktiv ut.
          if (event?.error === "canceled" || event?.error === "interrupted") {
            radioKreverOmstart = true;
            radioPauset = true;
            radioVenter = false;
            radiostatus.textContent = "Opplesningen ble avbrutt. Trykk Fortsett for å starte denne nyheten på nytt.";
            visRadio();
            return;
          }
          stoppRadio("Opplesningen kunne ikke fortsette.");
        };
        try {
          tale.speak(ytring);
          lagreRadioPosisjon(notis);
        } catch (_) { stoppRadio("Opplesning kunne ikke startes i nettleseren."); }
      };
      // Køvalg og Spill bruker samme motor. Ingen separat lydinstans på radiosiden.
      const spillFraKo = indeks => {
        if (!harTale || !Number.isInteger(indeks)) return;
        const ferske = radiosaker.filter(item => isNotisAktuell(item));
        if (indeks < 0 || indeks >= ferske.length) return;
        const fra = radiosaker.indexOf(ferske[indeks]);
        if (fra < 0) return;
        if (radioOvergangTimeout !== null) clearTimeout(radioOvergangTimeout);
        radioOvergangTimeout = null;
        radioKreverOmstart = false;
        const varPauset = radioPauset;
        const varAktiv = radioAktiv;
        radioAktiv = true;
        radioPauset = false;
        radioVenter = false;
        radioIndeks = fra;
        radioGjeldendeIndeks = -1;
        if (!varAktiv) radioSistOppdatert = Date.now();
        const versjon = ++radioVersjon;
        try {
          if (varPauset) tale.resume?.();
          tale.cancel();
        } catch (_) { /* Tale kan være utilgjengelig under fanebytte. */ }
        if (!varAktiv) {
          try { radioKanal?.postMessage({ type: "start", fane: radioFane }); } catch (_) {}
          band.classList.add("is-radio");
        }
        visRadio();
        lesNeste(versjon);
      };
      radioknapp.addEventListener("click", () => {
        if (!harTale) return;
        if (radioAktiv) stoppRadio();
        else spillFraKo(0);
      });
      const byttRadioPause = () => {
        if (!radioAktiv || !harTale) return;
        if (radioPauset) {
          // Etter et uventet iPad-/Safari-avbrudd må talen startes på nytt av et
          // reelt brukerklikk. Vi starter samme nyhet, ikke neste i køen.
          if (radioKreverOmstart) {
            const ferske = radiosaker.filter(item => isNotisAktuell(item));
            const indeks = ferske.indexOf(radiosaker[radioGjeldendeIndeks]);
            if (indeks >= 0) spillFraKo(indeks);
            else stoppRadio("Nyheten er ikke lenger aktuell.");
            return;
          }
          try {
            tale.resume();
            radioPauset = false;
            radiostatus.textContent = "Nyhetsradioen fortsetter.";
            visRadio();
            if (radioVenter) lesNeste(radioVersjon);
          } catch (_) { stoppRadio("Kunne ikke fortsette opplesningen."); }
        } else {
          try {
            if (radioOvergangTimeout !== null) {
              clearTimeout(radioOvergangTimeout);
              radioOvergangTimeout = null;
              radioVenter = true;
            }
            tale.pause();
            radioPauset = true;
            radiostatus.textContent = "Nyhetsradioen er satt på pause.";
            visRadio();
          } catch (_) { stoppRadio("Kunne ikke pause opplesningen."); }
        }
      };
      radioPauseknapp.addEventListener("click", byttRadioPause);
      const hoppRadio = steg => {
        if (!radioAktiv) return;
        const ferske = radiosaker.filter(item => isNotisAktuell(item));
        if (!ferske.length) {
          stoppRadio("Ingen ferske notiser å lese opp.");
          return;
        }
        // Navigasjon følger den samme filtrerte listen som vises på radiosiden.
        // En utløpt nyhet kan dermed ikke velges ved Neste eller Forrige.
        const fra = ferske.indexOf(radiosaker[radioGjeldendeIndeks]);
        const mål = ((fra < 0 ? (steg > 0 ? -1 : 0) : fra) +
          steg + ferske.length) % ferske.length;
        spillFraKo(mål);
      };
      window.ParadisRadioPlayer = {
        getState: spillerTilstand,
        subscribe(lytter) {
          spillerLyttere.add(lytter);
          lytter(spillerTilstand());
          return () => spillerLyttere.delete(lytter);
        },
        play() {
          if (!radioAktiv) radioknapp.click();
          else if (radioPauset) byttRadioPause();
        },
        pause() {
          if (radioAktiv && !radioPauset) byttRadioPause();
        },
        resume() {
          if (radioAktiv && radioPauset) byttRadioPause();
        },
        stop() {
          if (radioAktiv) stoppRadio();
        },
        playIndex(indeks) { spillFraKo(indeks); },
        resumeLast() {
          if (radioAktiv) return;
          const indeks = finnLagretRadioIndeks();
          if (indeks >= 0) spillFraKo(indeks);
        },
        setVoice(verdi) {
          if (typeof verdi !== "string" ||
              (verdi && !norskeStemmer.some(stemme => stemmeNokkel(stemme) === verdi))) return;
          valgtStemme = verdi;
          stemmeSelect.value = verdi;
          try { localStorage.setItem("paradisavisa-radiostemme", verdi); }
          catch (_) { /* Valget fungerer i denne fanen. */ }
          varsleSpiller();
        },
        setTempo(verdi) { settTaletempo(verdi); },
        next() { hoppRadio(1); },
        previous() { hoppRadio(-1); }
      };
      visRadio();
      const radioSideLenke = document.createElement("a");
      radioSideLenke.className = "notis-radio-side-lenke";
      radioSideLenke.textContent = "Åpne hele radiosiden";
      radioSideLenke.href = new URL("paradisradio.html", appScript?.src || location.href).href;
      radioSideLenke.target = "_blank";
      radioSideLenke.rel = "noopener noreferrer";
      panel.append(radioknapp, radioPauseknapp, radioInnstillinger, radiostatus, radioSideLenke);

      const lukkPanel = () => {
        panel.hidden = true;
        fartmeny.hidden = true;
        valgknapp.setAttribute("aria-expanded", "false");
        fartknapp.setAttribute("aria-expanded", "false");
      };
      valgknapp.addEventListener("click", () => {
        if (panel.hidden) {
          panel.hidden = false;
          valgknapp.setAttribute("aria-expanded", "true");
        } else lukkPanel();
      });
      // Panelet lukkes med samme hovedknapp eller Escape.
      // Ikke lukk automatisk ved dokumentklikk: mobil/Safari kan registrere
      // et trykk på kontrollene som et utenfor-klikk.
      kontroller.addEventListener("keydown", event => {
        if (event.key === "Escape" && !panel.hidden) {
          lukkPanel();
          valgknapp.focus();
          event.stopPropagation();
        }
      });
      // Safari på iPad kan avbryte lokal Web Speech ved skjermlås eller fanebytte.
      // Ingen automatisk omstart uten brukertrykk når fanen blir synlig igjen.
      const vedSynlighetsendring = () => {
        if (document.visibilityState === "hidden") {
          radioVarSkjult = true;
          return;
        }
        if (!radioVarSkjult) return;
        radioVarSkjult = false;
        if (radioAktiv && !radioPauset && radioOvergangTimeout === null &&
            typeof tale?.speaking === "boolean" && !tale.speaking) {
          radioKreverOmstart = true;
          radioPauset = true;
          radioVenter = false;
          radiostatus.textContent = "Talen kan ha stoppet da iPad ble låst eller fanen ble byttet. Trykk Fortsett for å prøve nyheten på nytt.";
          visRadio();
        }
      };
      document.addEventListener("visibilitychange", vedSynlighetsendring);
      window.addEventListener("pagehide", () => {
        document.removeEventListener("visibilitychange", vedSynlighetsendring);
        if (radioAktiv) stoppRadio();
        try { radioKanal?.close(); } catch (_) {}
        if (typeof tale?.removeEventListener === "function") {
          tale.removeEventListener("voiceschanged", oppdaterStemmer);
        }
      });
      kontroller.append(valgknapp, panel);
      band.appendChild(kontroller);
      // Sjekk samme notiskatalog regelmessig mens siden er åpen, også etter
      // datobytte. Ingen omstart av tale, og ingen ekstra radiomotor.
      let oppdateringPaagar = false;
      const oppdaterAktuelleNotiser = async () => {
        if (oppdateringPaagar || document.visibilityState === "hidden") return;
        oppdateringPaagar = true;
        try {
          const response = await fetch(source, { cache: "no-store" });
          if (!response.ok) throw new Error("Kunne ikke oppdatere notiser");
          const data = await response.json();
          if (!Array.isArray(data)) throw new Error("Ugyldig notiskatalog");
          const nye = data.filter(item => isNotisAktuell(item))
            .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
          // Sammenlign hele innholdet: rettede notiser skal også slå gjennom.
          if (JSON.stringify(nye) === JSON.stringify(aktuelle)) {
            radioSistOppdatert = Date.now();
            return;
          }

          const gammelKo = radiosaker;
          const gjeldende = gammelKo[radioGjeldendeIndeks];
          radioSistOppdatert = Date.now();
          if (radioAktiv) {
            // Hørt del av runden blir stående foran neste indeks.
            // Nye saker flettes naturlig inn etter pågående notis.
            const plan = oppdaterRadioKoUnderSending(gammelKo, data, radioIndeks, gjeldende);
            radiosaker = plan.ko;
            radioIndeks = plan.nesteIndeks;
            radioGjeldendeIndeks = plan.gjeldendeIndeks;
          } else {
            radiosaker = fordelRadioKategorier(nye);
            radioIndeks = 0;
            radioGjeldendeIndeks = -1;
          }

          aktuelle = nye;
          nesteNotisIndeks = 0;
          if (!aktuelle.length) {
            tickerAnimasjon?.cancel();
            tickerAnimasjon = null;
            innhold.replaceChildren();
            band.hidden = true;
            band.style.display = "none";
            if (radioAktiv) stoppRadio("Ingen ferske notiser å lese opp.");
            window.dispatchEvent(new Event("paradisradio:empty"));
          } else {
            band.hidden = false;
            band.style.removeProperty("display");
            const forste = innhold.firstElementChild;
            if (forste && aktuelle.some(n => radioNotisNokkel(n) === forste.dataset.notisKey)) {
              // La den synlige notisen rulle ferdig, men fjern foreldet kø.
              // Neste element må følge etter det som allerede er synlig.
              nesteNotisIndeks = aktuelle.findIndex(n =>
                radioNotisNokkel(n) === forste.dataset.notisKey) + 1;
              Array.from(innhold.children).slice(1).forEach(el => el.remove());
              fyllNotisspor();
            } else {
              tickerAnimasjon?.cancel();
              tickerAnimasjon = null;
              innhold.replaceChildren();
              startNesteNotis();
            }
          }
          varsleSpiller();
        } catch (error) {
          // Behold sist godkjente innhold ved nettfeil; ingen falske notiser.
          console.warn("Kunne ikke oppdatere notiser:", error);
        } finally {
          oppdateringPaagar = false;
        }
      };
      const oppfriskIntervall = window.setInterval(oppdaterAktuelleNotiser, 5 * 60 * 1000);
      const vedTilbakekomst = () => {
        if (document.visibilityState === "visible") oppdaterAktuelleNotiser();
      };
      document.addEventListener("visibilitychange", vedTilbakekomst);
      window.addEventListener("pagehide", () => {
        window.clearInterval(oppfriskIntervall);
        document.removeEventListener("visibilitychange", vedTilbakekomst);
      });

      // Radiosiden og det lille kontrollpanelet bruker samme spiller i denne fanen.
      window.dispatchEvent(new Event("paradisradio:ready"));

      // Mål tekstbredden etter at typografien er klar. Da unngår vi at
      // animasjonen endrer varighet og hopper idet nettfonten lastes.
      const start = () => {
        innhold.classList.add("is-running");
        startNesteNotis();
      };
      if (document.fonts?.ready) {
        document.fonts.ready.then(start, start);
      } else {
        start();
      }
    })
    .catch(err => console.error("Notisbånd feilet:", err));
}

/* ---------- Nyhetshjul ---------- */
/* ---------- Nyhetshjul: datert, kildekontrollert arkiv eller ferskt stoff ---------- */
function formatArticleDate(date) {
  // En publiseringsdato i kildedataene skal være YYYY-MM-DD.
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const parts = date.split("-").map(Number);
  const timestamp = Date.UTC(parts[0],parts[1]-1,parts[2],12);
  const d = new Date(timestamp);
  if (d.getUTCFullYear() !== parts[0] ||
      d.getUTCMonth() !== parts[1]-1 ||
      d.getUTCDate() !== parts[2]) return "";
  return new Intl.DateTimeFormat("nb-NO", {
    day:"numeric",month:"long",year:"numeric",timeZone:"UTC"
  }).format(d);
}

function daysSincePublished(date) {
  // Fremtidige/superskeive datoer teller ikke som ferske.
  if (!formatArticleDate(date)) return null;
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth()+1).padStart(2,"0");
  const dd = String(now.getDate()).padStart(2,"0");
  const today = Date.parse(yyyy+"-"+mm+"-"+dd+"T12:00:00Z");
  const published = Date.parse(date+"T12:00:00Z");
  return Math.floor((today-published)/86400000);
}

const researchLabels = Object.freeze({
  forskningsformidling:"Forskningsformidling",
  analyse:"Forskningsanalyse",
  hypotese:"Hypotese",
  "egen-undersokelse":"Egen undersøkelse"
});
function isResearchArticle(item) {
  return !!item && typeof item.title==="string" && item.title.trim() &&
    typeof item.excerpt==="string" && item.excerpt.trim() &&
    /^artikler\/[a-z0-9-]+\.html$/.test(item.url || "") &&
    /^Bilder\/Artikler\/[a-zA-Z0-9_-]+\.(?:webp|png|jpe?g|svg|avif)$/.test(item.image || "") &&
    !!formatArticleDate(item.date) &&
    Object.hasOwn(researchLabels,item.forskningstype) &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.forskningsid || "");
}
function appendResearchLabel(card,item) {
  const label=document.createElement("p");
  label.className="forskningsmerke";
  label.textContent=researchLabels[item.forskningstype];
  card.appendChild(label);
}

function buildArticleCard(item) {
  const card = document.createElement("a");
  card.className = "hjul-card";
  // Denne lenken kommer fra redaksjonelt kontrollert JSON i repoet.
  // Avvis uventede protokoller – ikke sett inn rå HTML.
  try {
    const target = new URL(String(item.url||""), location.href);
    if (!["http:","https:"].includes(target.protocol)) return null;
    card.href = target.href;
  } catch (_) { return null; }

  if (item.image) {
    const image = document.createElement("img");
    const safePath = String(item.image);
    try {
      const src = new URL(safePath, location.href);
      if (["http:","https:"].includes(src.protocol)) {
        image.src = src.href;
        image.alt = "";
        image.loading = "lazy";
        if (typeof item.position === "string" &&
            /^(?:center|top|bottom|left|right|\d{1,3}%)(?: (?:center|top|bottom|left|right|\d{1,3}%))?$/.test(item.position.trim())) {
          image.style.objectPosition = item.position.trim();
        }
        card.appendChild(image);
      }
    } catch (_) { /* En ugyldig bildebane må ikke hindre teksten. */ }
  }
  const title = document.createElement("h3");
  title.textContent = String(item.title||"");
  card.appendChild(title);
  if (isResearchArticle(item)) appendResearchLabel(card,item);

  const dateText = formatArticleDate(item.date);
  if (dateText) {
    const time = document.createElement("time");
    time.className = "forside-dato";
    time.dateTime = item.date;
    time.textContent = dateText;
    card.appendChild(time);
  }

  if (item.excerpt) {
    const excerpt = document.createElement("p");
    excerpt.textContent = String(item.excerpt);
    card.appendChild(excerpt);
  }
  return card;
}

function displayFreshness(items, gridId) {
  const container = document.getElementById(gridId);
  if (!container) return;
  const parent = container.closest("section, main");
  const label = parent?.querySelector("[data-nyhetsstatus]");
  if (!label) return;

  const valid = items.map(item=>item.date).filter(date=>formatArticleDate(date));
  valid.sort().reverse();
  if (!valid.length) {
    label.textContent = "Publiseringsdato mangler – kontroller kilden.";
    return;
  }
  const days = daysSincePublished(valid[0]);
  const latest = formatArticleDate(valid[0]);
  label.textContent = days !== null && days >= 0 && days <= 7
    ? "Sist publisert " + latest
    : "Fra arkivet · Sist publisert " + latest;
}

/* Fire forsideplasser per kategori: den siste kan sveipes sidelengs. */
function renderFourFrontPageCards(grid, cards) {
  grid.replaceChildren(...cards.slice(0, 3));
  if (cards.length <= 4) {
    if (cards[3]) grid.appendChild(cards[3]);
    return;
  }

  const section = grid.closest("section");
  const heading = section?.querySelector("h2")?.textContent || "kategorien";
  const host = document.createElement("div");
  host.className = "avis-sisteplass";
  const rail = document.createElement("div");
  rail.className = "avis-sisteplass-spor";
  rail.setAttribute("role", "region");
  rail.setAttribute("aria-roledescription", "karusell");
  rail.setAttribute("aria-label", "Flere artikler i " + heading);
  rail.tabIndex = 0;
  const remaining = cards.slice(3);
  rail.replaceChildren(...remaining);

  const controls = document.createElement("div");
  controls.className = "avis-sisteplass-styring";
  const label = document.createElement("span");
  label.className = "avis-sisteplass-tekst";
  label.textContent = "Sveip sidelengs for flere saker";
  const counter = document.createElement("span");
  counter.className = "avis-sisteplass-teller";
  counter.setAttribute("aria-live", "polite");
  const previous = document.createElement("button");
  previous.type = "button";
  previous.className = "avis-sisteplass-knapp";
  previous.setAttribute("aria-label", "Forrige artikkel i " + heading);
  previous.textContent = "←";
  const next = document.createElement("button");
  next.type = "button";
  next.className = "avis-sisteplass-knapp";
  next.setAttribute("aria-label", "Neste artikkel i " + heading);
  next.textContent = "→";
  controls.append(label, counter, previous, next);
  host.append(rail, controls);
  grid.appendChild(host);

  let current = 0;
  const update = () => {
    current = Math.min(remaining.length - 1,
      Math.max(0, Math.round(rail.scrollLeft / Math.max(1, rail.clientWidth))));
    counter.textContent = (current + 4) + " / " + cards.length;
    previous.disabled = current === 0;
    next.disabled = current === remaining.length - 1;
  };
  const goTo = index => {
    const target = Math.max(0, Math.min(remaining.length - 1, index));
    const reducedMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollTo({ left: target * rail.clientWidth,
      behavior: reducedMotion ? "instant" : "smooth" });
  };
  previous.addEventListener("click", () => goTo(current - 1));
  next.addEventListener("click", () => goTo(current + 1));
  rail.addEventListener("scroll", update, { passive: true });
  rail.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    goTo(current + (event.key === "ArrowRight" ? 1 : -1));
  });
  update();
}

function loadArticleFeed(filename, gridId, geografi = null, section = null) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  const sources = Array.isArray(filename) ? filename : [filename];
  return Promise.all(sources.map(source => fetch(source, {cache:"no-store"})
    .then(response=>{
      if (!response.ok) throw new Error("Kunne ikke hente "+source);
      return response.json();
    })
    .then(raw=>{
      if (!Array.isArray(raw)) throw new Error("Uventet format i "+source);
      return source === "Forskningshjul.json" ? raw.filter(isResearchArticle) : raw;
    })))
    .then(feeds=>{
      const raw = feeds.flat();
      const items=raw
        .filter(item=>item && item.url && item.title)
        // Arkivartikler beholdes i strøm og register, men utelates fra forsiden.
        .filter(item => !document.body.classList.contains("avis-forside") || item.forside !== false)
        .filter(item => filename !== "Forskningshjul.json" || isResearchArticle(item))
        .filter(item => gridId !== "kulturhjul-grid" || item.seksjon !== "sprak")
        .filter(item => filename !== "Psykohjul.json" || /^artikler\/[a-z0-9-]+\.html$/.test(item.url))
        .filter(item => !geografi || item.geografi === geografi)
        .filter(item => !section || (item.seksjon === section && /^artikler\/[a-z0-9-]+\.html$/.test(item.url)))
        .sort((a,b)=>String(b.date||"").localeCompare(String(a.date||"")));
      const uniqueItems = sources.length > 1 ? items.filter((item, index) => items.findIndex(other => other.url === item.url) === index) : items;
      const cards = uniqueItems.map(buildArticleCard).filter(Boolean);
      if (document.body.classList.contains("avis-forside")) {
        renderFourFrontPageCards(grid, cards);
      } else {
        grid.replaceChildren(...cards);
      }
      if (!cards.length) {
        const notice=document.createElement("p");
        notice.className="seksjonsinfo";
        notice.textContent="Ingen publiserte saker i denne kategorien ennå.";
        grid.appendChild(notice);
      }
      if (filename === "Forskningshjul.json" && !cards.length) {
        const status = grid.closest("section")?.querySelector("[data-nyhetsstatus]");
        if (status) status.textContent = "";
      } else displayFreshness(items,gridId);
    })
    .catch(err=>{
      console.error(filename+" feilet:",err);
      const notice=document.createElement("p");
      notice.className="seksjonsinfo";
      notice.textContent="Sakene kunne ikke lastes akkurat nå.";
      grid.replaceChildren(notice);
      if (filename === "Forskningshjul.json") {
        const status = grid.closest("section")?.querySelector("[data-nyhetsstatus]");
        if (status) status.textContent = "";
      }
    });
}

function loadNyhetshjul() {
  return Promise.all([
    loadArticleFeed("Nyhetshjul.json", "nyhetshjul-grid", "innenriks"),
    loadArticleFeed("Nyhetshjul.json", "utenrikshjul-grid", "utenriks")
  ]);
}
function loadNyhetshjul2() { return loadArticleFeed("Nyhetshjul2.json","nyhetshjul2-grid"); }
function loadSportshjul() { return loadArticleFeed("Sportshjul.json","sportshjul-grid"); }
function loadKulturhjul() { return loadArticleFeed("Kulturhjul.json","kulturhjul-grid"); }
function loadForskningshjul() { return loadArticleFeed("Forskningshjul.json","forskningshjul-grid"); }
function loadPsykoartikler() { return loadArticleFeed("Psykohjul.json","psykoartikler-grid"); }
function loadSprakartikler() { return loadArticleFeed(["Kulturhjul.json","kommentarer.json","Nyhetshjul.json","Nyhetshjul2.json","Forskningshjul.json","Psykohjul.json","Sportshjul.json"],"sprakartikler-grid",null,"sprak"); }
function loadKommentarer() { return loadArticleFeed("kommentarer.json","kommentarhjul-grid"); }

/* ---------- Debatt ---------- */
function loadDebatt() {
  fetch("debatt.json", { cache: "no-store" })
    .then(r => r.json())
    .then(items => {
      const container = document.querySelector(".debatt-innlegg");
      if (!container || !items.length) return;

      container.innerHTML = "";

      items.forEach(innlegg => {
        container.innerHTML += `
          <a class="card debatt-card" href="${innlegg.url}">
            ${innlegg.image ? `
              <img class="debatt-img"
                   src="${innlegg.image}"
                   alt="${escapeHtml(innlegg.title)}">
            ` : ""}

            <div class="debatt-content">
              <h3>${escapeHtml(innlegg.title)}</h3>
              <p class="debatt-meta">
                ${escapeHtml(innlegg.author)} · ${escapeHtml(innlegg.date)}
              </p>
              <p class="debatt-excerpt">
                ${escapeHtml(innlegg.excerpt.split(' ').slice(0, 16).join(' '))}...
              </p>
            </div>
          </a>`;
      });
      if (document.body.classList.contains("avis-forside")) {
        renderFourFrontPageCards(container, [...container.querySelectorAll(":scope > a")]);
      }
    })
    .catch(err => console.error("Debatt feilet:", err));
}

/* ---------- Hjelpefunksjon ---------- */
function escapeHtml(str) {
  return String(str || "").replace(/[&<>"']/g, s =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[s])
  );
}

/* ---------- Faktaboks ---------- */
function toggleBox(id) {
  const box = document.getElementById(id);
  if (!box) return;
  box.style.display = (box.style.display === "block") ? "none" : "block";
}

/* ---------- Notisside: enkeltvisning, kilde og arkiv ---------- */

/* Notisbilder: lokale, redaksjonelt registrerte bilder først.
   En tydelig merket, symbolsk kategoriillustrasjon dekker også eldre arkivposter. */
function notisIllustrasjonKategori(notis) {
  const k = String(notis?.category || "").toLowerCase();
  if (/natur|miljø|klima|vær|verdensarv/.test(k)) return "natur";
  if (/helse|medisin|ernæring|vitenskap|forskning/.test(k)) return "vitenskap";
  if (/teknologi|digital|energi|romfart/.test(k)) return "teknologi";
  if (/økonomi|næringsliv|industri|forbruker|innkjøp/.test(k)) return "okonomi";
  if (/litteratur|utdanning|historie/.test(k)) return "kunnskap";
  if (/kunst|kultur|musikk|film|underholdning|medier/.test(k)) return "kultur";
  if (/sport|idrett/.test(k)) return "sport";
  if (/samferdsel|reise|transport/.test(k)) return "transport";
  if (/rett|kriminalitet|beredskap/.test(k)) return "rett";
  if (/politikk|verden|utenriks|europa|usa|asia|afrika|brasil/.test(k)) return "verden";
  return "samfunn";
}

function notisBildeData(notis) {
  const bilde = notis?.image;
  if (bilde && typeof bilde.src === "string" &&
      /^bilder\/notiser\/[a-zA-Z0-9_-]+\.(?:avif|webp|png|jpe?g|svg)$/.test(bilde.src) &&
      ["foto", "illustrasjon"].includes(bilde.type) &&
      typeof bilde.alt === "string" && bilde.alt.trim() &&
      typeof bilde.caption === "string" && bilde.caption.trim() &&
      typeof bilde.credit === "string" && bilde.credit.trim()) {
    return {src:bilde.src, alt:bilde.alt, caption:bilde.caption, credit:bilde.credit, type:bilde.type, source:bilde.source, licenseUrl:bilde.licenseUrl};
  }
  const tema = notisIllustrasjonKategori(notis);
  const motiv = {
    natur: ["#183b35","#a5c8a0",'<circle cx="606" cy="112" r="48"/><path d="M0 340L230 130 385 315 550 180 800 365V450H0Z" fill="#335d51"/><path d="M0 390Q200 270 400 390T800 370V450H0Z"/><path d="M400 370V150M400 240Q315 150 270 190Q290 265 400 270M400 205Q470 125 530 165Q510 240 400 245" stroke="#e9d8a4" stroke-width="12" fill="none"/>'],
    vitenskap: ["#192e46","#8dc6d3",'<ellipse cx="400" cy="225" rx="220" ry="80" fill="none" stroke-width="9"/><ellipse cx="400" cy="225" rx="220" ry="80" transform="rotate(60 400 225)" fill="none" stroke-width="9"/><ellipse cx="400" cy="225" rx="220" ry="80" transform="rotate(-60 400 225)" fill="none" stroke-width="9"/><circle cx="400" cy="225" r="34" fill="#f5dda1"/><circle cx="620" cy="225" r="17"/>'],
    teknologi: ["#182b42","#86b4d0",'<rect x="282" y="115" width="236" height="220" rx="22" fill="none" stroke-width="12"/><rect x="335" y="166" width="130" height="118" rx="9"/><path d="M282 165H160L100 105M282 225H120M282 285H160L100 345M518 165H640L700 105M518 225H680M518 285H640L700 345" fill="none" stroke-width="10"/><circle cx="100" cy="105" r="15"/><circle cx="700" cy="345" r="15"/>'],
    okonomi: ["#3d3022","#d8bb76",'<path d="M150 350H670" stroke-width="7"/><rect x="190" y="245" width="80" height="105"/><rect x="315" y="192" width="80" height="158"/><rect x="440" y="230" width="80" height="120"/><rect x="565" y="125" width="80" height="225"/><path d="M165 205L290 147 405 180 605 73" fill="none" stroke="#f7e4b5" stroke-width="9"/>'],
    kunnskap: ["#3b2838","#d9b8a0",'<path d="M400 143Q260 70 110 130V330Q270 280 400 350Q530 280 690 330V130Q540 70 400 143Z" fill="none" stroke-width="12"/><path d="M400 143V350M155 175Q255 145 350 190M155 220Q255 190 350 235M450 190Q545 145 645 175M450 235Q545 190 645 220" fill="none" stroke-width="8"/>'],
    kultur: ["#3b273a","#dfb67a",'<rect x="178" y="70" width="320" height="310" rx="8" fill="none" stroke-width="12"/><circle cx="275" cy="162" r="44"/><path d="M200 330L340 190 475 330Z" fill="#bf7986"/><path d="M560 105V310Q560 348 520 348Q475 348 475 318Q475 280 550 280V105L690 74V265Q690 307 648 307Q605 307 605 274Q605 236 680 236V105Z"/>'],
    sport: ["#28413b","#cad2a1",'<circle cx="400" cy="225" r="145" fill="none" stroke-width="12"/><path d="M400 160L460 205 438 275H362L340 205Z"/><path d="M400 160V80M460 205L535 174M438 275L480 340M362 275L320 340M340 205L265 174" stroke-width="9" fill="none"/>'],
    transport: ["#243647","#b2c6cc",'<path d="M90 370H710M170 400H630" stroke-width="8"/><rect x="160" y="115" width="480" height="205" rx="48" fill="none" stroke-width="14"/><rect x="215" y="150" width="165" height="95" rx="10"/><rect x="420" y="150" width="165" height="95" rx="10"/><circle cx="260" cy="325" r="27"/><circle cx="540" cy="325" r="27"/>'],
    rett: ["#302c38","#d1bd94",'<path d="M400 100V350M290 350H510M180 155H620M200 155L115 280H285ZM600 155L515 280H685Z" stroke-width="10" fill="none"/><circle cx="400" cy="105" r="28"/>'],
    verden: ["#1e3943","#a9c2b4",'<circle cx="400" cy="225" r="153" fill="none" stroke-width="10"/><ellipse cx="400" cy="225" rx="70" ry="153" fill="none" stroke-width="8"/><path d="M247 225H553M278 135Q400 185 522 135M278 315Q400 265 522 315" fill="none" stroke-width="8"/>'],
    samfunn: ["#3d3329","#d9c6a0",'<circle cx="400" cy="145" r="56"/><circle cx="245" cy="195" r="45"/><circle cx="555" cy="195" r="45"/><path d="M300 350V290Q300 215 400 215Q500 215 500 290V350ZM125 350V300Q125 247 245 247Q275 247 290 265V350ZM510 350V265Q525 247 555 247Q675 247 675 300V350Z"/>']
  }[tema];
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><rect width="800" height="450" fill="'+motiv[0]+'"/><g fill="'+motiv[1]+'" stroke="'+motiv[1]+'" stroke-linecap="round" stroke-linejoin="round">'+motiv[2]+'</g></svg>';
  const kategori = String(notis?.category || "Nyheter");
  return {src:"data:image/svg+xml,"+encodeURIComponent(svg),alt:"Symbolsk illustrasjon for "+kategori,caption:"Kategoriillustrasjon – "+kategori,credit:"Paradisavisa",type:"illustrasjon"};
}

function lagNotisBilde(notis, detalj = false) {
  const figur = document.createElement("figure");
  figur.className = "notis-bilde";
  const img = document.createElement("img");
  const caption = document.createElement("figcaption");
  img.width = 800;
  img.height = 450;
  img.loading = detalj ? "eager" : "lazy";
  img.decoding = "async";
  const vis = data => {
    img.alt = data.alt;
    caption.replaceChildren(document.createTextNode(
      (data.type === "foto" ? "Foto" : "Illustrasjon") + " · " + data.caption + " · "
    ));
    // Behold krediteringen, men gjør lange original- og lisensadresser klikkbare.
    const referanser = [[data.source, "Original"], [data.licenseUrl, "Lisens"]]
      .filter(([value]) => typeof value === "string" && value)
      .sort((a, b) => b[0].length - a[0].length);
    let kreditering = data.credit;
    const lenker = [];
    for (const [raw, label] of referanser) {
      try {
        const url = new URL(raw);
        if (url.protocol !== "https:" || lenker.some(link => link.href === url.href)) continue;
        kreditering = kreditering.split(raw).join("");
        const link = document.createElement("a");
        link.href = url.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = label;
        lenker.push(link);
      } catch {}
    }
    kreditering = kreditering.replace(/\s*\(\s*\)/g, "").replace(/\s*·\s*Original:\s*$/i, "").trim();
    caption.append(document.createTextNode(kreditering));
    for (const link of lenker) caption.append(document.createTextNode(" · "), link);
    img.src = data.src;
  };
  const data = notisBildeData(notis);
  if (!data.src.startsWith("data:")) img.addEventListener("error", () => vis(notisBildeData({...notis,image:null})), {once:true});
  vis(data);
  figur.append(img,caption);
  return figur;
}

function lagNotisKildelenke(notis) {
  const holder = document.createElement("span");
  holder.className = "notis-kilde";
  const alternativ = (Array.isArray(notis.sources) ? notis.sources : []).find(entry => {
    try { return new URL(entry.url).protocol === "https:"; } catch { return false; }
  });
  const url = notisOriginalkilde(notis) || (alternativ ? new URL(alternativ.url) : null);
  if (!url) {
    holder.textContent = "Kilde ikke registrert i arkivet";
    return holder;
  }
  const link = document.createElement("a");
  link.href = url.href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "Originalkilde · " + url.hostname.replace(/^www\./, "");
  holder.appendChild(link);
  return holder;
}

function notisTittelOgTekst(notis) {
  const fulltekst = String(notis.text || "").trim();
  const setning = fulltekst.match(/^(.+?[.!?])(?=\s+[A-ZÆØÅ])/u);
  const tittel = typeof notis.title === "string" && notis.title.trim()
    ? notis.title.trim()
    : setning && setning[1].length <= 180
      ? setning[1].replace(/[.!?]$/, "")
      : "Kort nytt: " + String(notis.category || "Nyheter");
  const tekst = setning && tittel === setning[1].replace(/[.!?]$/, "")
    ? fulltekst.slice(setning[1].length).trim() : fulltekst;

  return {tittel, tekst: tekst || fulltekst};
}

function tegnNotisDetalj(container, notis, historisk = true) {
  container.replaceChildren();
  const tilbake = document.createElement("a");
  tilbake.className = "notis-detalj-tilbake";
  tilbake.href = "notiser.html";
  tilbake.textContent = "← Alle notiser";
  container.appendChild(tilbake);

  if (!notis) {
    const overskrift = document.createElement("h1");
    overskrift.textContent = "Notisen ble ikke funnet";
    const melding = document.createElement("p");
    melding.textContent = "Lenken kan være feil, eller notisen kan ha blitt flyttet.";
    container.append(overskrift, melding);
    document.title = "Notis ikke funnet | Paradisavisa";
    return;
  }

  const metadata = document.createElement("div");
  metadata.className = "notis-detalj-meta";
  const kategori = document.createElement("span");
  kategori.className = "notis-kategori";
  kategori.textContent = String(notis.category || "Nyheter");
  const dato = document.createElement("time");
  dato.dateTime = String(notis.date || "");
  dato.textContent = formatArticleDate(notis.date) || String(notis.date || "Udatert");
  const geografisk = document.createElement("span");
  geografisk.className = "notis-omrade-merke";
  geografisk.textContent = notis.geografi === "utenriks" ? "Utenriks" : "Innenriks";
  metadata.append(geografisk, kategori, dato);

  const {tittel, tekst} = notisTittelOgTekst(notis);

  const overskrift = document.createElement("h1");
  overskrift.textContent = tittel;
  const innhold = document.createElement("p");
  innhold.className = "notis-detalj-tekst";
  innhold.textContent = tekst;

  const kilder = document.createElement("div");
  kilder.className = "notis-detalj-kilder";
  const kildegruppe = document.createElement("section");
  const kildeTittel = document.createElement("h2");
  kildeTittel.textContent = "Kilder";
  kildegruppe.append(kildeTittel);
  const visLenker = (holder, entries, seen) => {
    const list = document.createElement("ul");
    for (const entry of entries) {
      try {
        const url = new URL(entry.url);
        if (url.protocol !== "https:" || seen.has(url.href)) continue;
        seen.add(url.href);
        const li = document.createElement("li");
        const link = document.createElement("a");
        link.href = url.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = String(entry.name || url.hostname);
        li.append(link);
        if (entry.date) li.append(document.createTextNode(" · " + String(entry.date)));
        list.append(li);
      } catch {}
    }
    if (list.children.length) holder.append(list);
    return list.children.length;
  };
  const seen = new Set();
  const sources = Array.isArray(notis.sources) ? notis.sources : [];
  const antallKilder = visLenker(kildegruppe, sources, seen);
  const original = notisOriginalkilde(notis);
  if ((original && !seen.has(original.href)) || (!original && !antallKilder)) {
    kildegruppe.append(lagNotisKildelenke(notis));
    if (original) seen.add(original.href);
  }
  const mer = document.createElement("section");
  const merTittel = document.createElement("h2");
  merTittel.textContent = "Les mer";
  mer.append(merTittel);
  if (!visLenker(mer, Array.isArray(notis.furtherReading) ? notis.furtherReading : [], seen)) {
    const melding = document.createElement("p");
    melding.textContent = "Ingen ytterligere leselenker registrert.";
    mer.append(melding);
  }
  kilder.append(kildegruppe, mer);

  container.append(metadata, overskrift);
  if (historisk) {
    const arkivMerknad = document.createElement("p");
    arkivMerknad.className = "notis-detalj-arkiv";
    arkivMerknad.textContent = "Utdatert notis: Opplysningene er fra publiseringsdatoen og er ikke nødvendigvis oppdaterte.";
    container.appendChild(arkivMerknad);
  }
  container.append(lagNotisBilde(notis, true), innhold, kilder);
  document.title = tittel + " | Paradisavisa";
}

/* ---------- Notisarkiv: ferske saker for seg, merket arkiv og søk ---------- */
function loadNotisarkiv() {
  const grid = document.getElementById("notisgrid");
  const utenriksGrid = document.getElementById("utenriks-notisgrid");
  const details = document.getElementById("eldre-notiser");
  const gamleGrid = document.getElementById("eldre-notisgrid");
  const gamleUtenriksGrid = document.getElementById("eldre-utenriks-notisgrid");
  const oversikt = document.getElementById("notis-oversikt");
  const detalj = document.getElementById("notis-detalj");
  if (!grid || !utenriksGrid || !details || !gamleGrid || !gamleUtenriksGrid || !oversikt || !detalj) return;
  const valgtId = new URLSearchParams(window.location.search).get("id");
  if (valgtId !== null) {
    oversikt.hidden = true;
    detalj.hidden = false;
    detalj.textContent = "Henter notisen …";
  }
  const hent = filename => fetch(filename, { cache: "no-store" }).then(response => {
    if (!response.ok) throw new Error("Kunne ikke hente notiser: " + filename);
    return response.json();
  });
  const tegn = (container, entries, arkiv = false) => {
    container.replaceChildren();
    entries.forEach(item => {
      const card = document.createElement("article");
      card.className = "notis-rute";
      const header = document.createElement("div");
      header.className = "notis-header";
      const category = document.createElement("span");
      category.className = "notis-kategori";
      category.textContent = String(item.category || "Notis");
      const date = document.createElement("time");
      date.className = "notis-dato";
      date.dateTime = String(item.date || "");
      date.textContent = formatArticleDate(item.date) || String(item.date || "Udatert");
      header.append(category, date);
      if (arkiv) {
        const merke = document.createElement("span");
        merke.className = "notis-arkivmerke";
        merke.textContent = "Utdatert";
        header.append(merke);
      }

      const {tittel, tekst} = notisTittelOgTekst(item);
      const heading = document.createElement(container.closest("#eldre-notiser") ? "h4" : "h3");
      heading.className = "notis-korttittel";
      const tittellenke = document.createElement("a");
      tittellenke.href = notisSideLenke(item);
      tittellenke.textContent = tittel;
      heading.append(tittellenke);
      const description = document.createElement("p");
      description.className = "notis-kortutdrag";
      description.textContent = tekst;
      const lenker = document.createElement("div");
      lenker.className = "notis-kortlenker";
      const egenSide = document.createElement("a");
      egenSide.className = "notis-leslenke";
      egenSide.href = notisSideLenke(item);
      egenSide.setAttribute("aria-label", "Les notisen: " + tittel);
      egenSide.textContent = "Les notisen";
      lenker.append(egenSide, lagNotisKildelenke(item));
      card.append(header, heading, lagNotisBilde(item), description, lenker);
      container.appendChild(card);
    });
  };
  Promise.all([hent("notiser.json"), hent("arkiv/notiser-2025-10.json")])
    .then(([aktive, arkiverte]) => {
      if (!Array.isArray(aktive) || !Array.isArray(arkiverte)) throw new Error("Ugyldig notisliste");
      const na = new Date();
      const dagensDato = [na.getFullYear(), String(na.getMonth() + 1).padStart(2, "0"), String(na.getDate()).padStart(2, "0")].join("-");
      const publisert = item => !formatArticleDate(item.date) || item.date <= dagensDato;
      if (valgtId !== null) {
        const valgt = [...aktive, ...arkiverte].find(item => publisert(item) && notisVisningsId(item) === valgtId);
        tegnNotisDetalj(detalj, valgt, arkiverte.includes(valgt) || !isNotisAktuell(valgt, na));
        return;
      }
      const sorter = entries => entries.sort((a, b) =>
        String(b.date || "").localeCompare(String(a.date || "")));
      const ferske = sorter(aktive.filter(item => isNotisAktuell(item, na)));
      const historiske = sorter([...arkiverte, ...aktive.filter(item => !isNotisAktuell(item, na))])
        .filter(publisert);
      const innenriks = notes => notes.filter(item => item.geografi === "innenriks");
      const utenriks = notes => notes.filter(item => item.geografi === "utenriks");
      const status = document.getElementById("notis-status");
      const preview = document.getElementById("notis-arkivutvalg");
      const previewGrid = document.getElementById("notis-arkivutvalg-grid");
      const verktoy = document.getElementById("notis-verktøy");
      const sok = document.getElementById("notis-sok");
      const filter = document.getElementById("notis-kategorifilter");
      const treff = document.getElementById("notis-sokeresultat");
      const arkivlenke = document.getElementById("notis-arkivlenke");
      const summary = details.querySelector("summary");
      if (status) {
        const antall = document.createElement("strong");
        antall.textContent = ferske.length ? ferske.length + " aktuelle notiser" : "Ingen ferske notiser";
        const arkivAntall = document.createElement("span");
        arkivAntall.textContent = historiske.length + " notiser i arkivet";
        status.replaceChildren(antall, arkivAntall);
      }
      const kategorier = [...new Set([...ferske, ...historiske].map(n => String(n.category || "Notis")))]
        .sort((a, b) => a.localeCompare(b, "nb"));
      if (filter) for (const kategori of kategorier) {
        const valg = document.createElement("option");
        valg.value = kategori;
        valg.textContent = kategori;
        filter.append(valg);
      }
      let automatiskAapnet = false;
      const vis = () => {
        const query = (sok?.value || "").trim().toLocaleLowerCase("nb");
        const kategori = filter?.value || "";
        const filtrert = !!(query || kategori);
        const passer = item => (!kategori || String(item.category || "Notis") === kategori) &&
          (!query || [item.title, item.text, item.category, item.geografi, item.date, item.url]
            .map(x => String(x || "")).join(" ").toLocaleLowerCase("nb").includes(query));
        const nye = ferske.filter(passer);
        const gamle = historiske.filter(passer);
        tegn(grid, innenriks(nye));
        tegn(utenriksGrid, utenriks(nye));
        if (!innenriks(nye).length) grid.textContent = filtrert ? "Ingen treff blant aktuelle innenriksnotiser." : "Ingen aktuelle innenriksnotiser akkurat nå.";
        if (!utenriks(nye).length) utenriksGrid.textContent = filtrert ? "Ingen treff blant aktuelle utenriksnotiser." : "Ingen aktuelle utenriksnotiser akkurat nå.";
        tegn(gamleGrid, innenriks(gamle), true);
        tegn(gamleUtenriksGrid, utenriks(gamle), true);
        if (!innenriks(gamle).length) gamleGrid.textContent = "Ingen arkivtreff.";
        if (!utenriks(gamle).length) gamleUtenriksGrid.textContent = "Ingen arkivtreff.";
        details.hidden = !gamle.length;
        if (summary) summary.textContent = "Utdaterte notiser (" + gamle.length + ") – åpne arkivet";
        if (arkivlenke) arkivlenke.hidden = !gamle.length;
        if (filtrert && gamle.length && !details.open) {
          details.open = true;
          automatiskAapnet = true;
        } else if (!filtrert && automatiskAapnet) {
          details.open = false;
          automatiskAapnet = false;
        }
        if (treff) {
          treff.hidden = !filtrert;
          treff.textContent = nye.length + " aktuelle treff · " + gamle.length + " arkivtreff";
        }
        if (preview && previewGrid) {
          preview.hidden = filtrert || !!ferske.length || !historiske.length;
          previewGrid.replaceChildren();
          if (!preview.hidden) tegn(previewGrid, historiske.slice(0, 3), true);
        }
      };
      vis();
      if (verktoy) verktoy.hidden = false;
      sok?.addEventListener("input", vis);
      filter?.addEventListener("change", vis);
      arkivlenke?.addEventListener("click", () => { details.open = true; });
      if (location.hash === "#eldre-notiser" && !details.hidden) details.open = true;

    })
    .catch(error => {
      console.error(error);
      if (valgtId !== null) {
        detalj.textContent = "Notisen kunne ikke lastes. Prøv igjen senere.";
      } else {
        grid.textContent = "Notisene kunne ikke lastes. Prøv igjen senere.";
        utenriksGrid.textContent = "Notisene kunne ikke lastes. Prøv igjen senere.";
        details.hidden = true;
        const status = document.getElementById("notis-status");
        if (status) status.textContent = "Notisene kunne ikke lastes.";
      }
    });
}

