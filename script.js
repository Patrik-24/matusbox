/* =========================================================
   DÁTA: tu si môžeš všetko prepísať, stránka sa prispôsobí
   ========================================================= */
const SERVICES = [
  { icon: "⚡", title: "Expresné doručenie", text: "Zásielku vyzdvihneme do 2 hodín a doručíme ešte v ten istý deň. Ideálne pre dokumenty a urgentné veci." },
  { icon: "📦", title: "Štandardné balíky", text: "Spoľahlivé doručenie po celom Slovensku do 24 až 48 hodín. Najlepší pomer ceny a rýchlosti." },
  { icon: "🛒", title: "Pre e-shopy", text: "Hromadné štítky, dobierka a automatické upozornenia pre vašich zákazníkov." },
  { icon: "🌍", title: "Medzinárodná preprava", text: "Doručenie do krajín EÚ v rozmedzí 2 až 5 pracovných dní s colným vybavením, ak je potrebné." },
];

const PACKAGES = [
  { id: "small", name: "Malý balík", price: 3.9, limit: "do 2 kg", features: ["Doručenie do 48 hodín", "Sledovanie zásielky", "Poistenie do 100 €"] },
  { id: "medium", name: "Stredný balík", price: 5.9, limit: "do 10 kg", featured: true, features: ["Doručenie do 24 hodín", "Časové okno 2 hodiny", "Poistenie do 500 €"] },
  { id: "large", name: "Veľká zásielka", price: 14.9, limit: "do 30 kg", features: ["Doručenie do 48 hodín", "Kuriér až k dverám", "Poistenie do 500 €"] },
  { id: "express", name: "Expres", price: 12.9, limit: "do 10 kg, v ten istý deň", features: ["Vyzdvihnutie do 2 hodín", "Priame doručenie", "Poistenie do 500 €"] },
];

const COD_FEE = 1.0;

const PROCESS = [
  { title: "Objednaj", text: "Vyplň formulár s adresou vyzdvihnutia a doručenia. Zaberie to minútu." },
  { title: "Vyzdvihneme", text: "Kuriér príde v dohodnutom čase a zásielku prevezme." },
  { title: "Sledujeme", text: "Cez číslo zásielky vidíš, kde sa balík práve nachádza." },
  { title: "Doručíme", text: "Adresát dostane balík priamo do rúk a ty dostaneš potvrdenie." },
];

const FAQ = [
  { q: "Dokedy musím objednať, aby zásielka išla ešte dnes?", a: "Expresné doručenie v ten istý deň môžeš objednať do 14:00. Neskoršie objednávky odchádzajú nasledujúci pracovný deň." },
  { q: "Čo ak adresát nie je doma?", a: "Kuriér sa mu pokúsi dovolať a dohodne sa na novom čase. Zásielku môže odovzdať aj susedovi, ak s tým adresát súhlasí." },
  { q: "Čo je zakázané posielať?", a: "Nebezpečné látky, zbrane, živé zvieratá, hotovosť a ľahko skaziteľné potraviny." },
  { q: "Je možná platba dobierkou?", a: "Áno, dobierku zabezpečujeme pre e-shopy aj súkromné osoby za príplatok 1,00 €. Peniaze ti posielame na účet do 3 pracovných dní." },
  { q: "Ako zistím, kde je moja zásielka?", a: "V sekcii Sledovať zadaj číslo zásielky, ktoré si dostal po objednaní." },
];

// Ako rýchlo sa zásielka posúva na ďalší krok (v sekundách). Pre ukážku 15 s,
// pre reálne správanie daj napr. 3600 (1 hodina).
const DEMO_STEP_SECONDS = 15;

const TRACK_STEPS = [
  "Objednávka prijatá",
  "Vyzdvihnutá kuriérom",
  "Na ceste do depa",
  "Vo vozidle na doručenie",
  "Doručená",
];

const STORAGE_KEY = "rychlobox_orders";

/* =========================================================
   POMOCNÉ FUNKCIE
   ========================================================= */
const $ = (id) => document.getElementById(id);
const money = (n) => n.toFixed(2).replace(".", ",") + " €";
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function loadOrders() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
function saveOrders(orders) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  } catch {
    /* ak je úložisko zablokované, stránka stále funguje, len si nepamätá */
  }
}
function generateCode() {
  const orders = loadOrders();
  let code;
  do {
    code = "RB" + Math.floor(100000 + Math.random() * 900000);
  } while (orders.some((o) => o.code === code));
  return code;
}
function statusIndex(order) {
  const elapsed = (Date.now() - order.createdAt) / 1000;
  return Math.max(0, Math.min(TRACK_STEPS.length - 1, Math.floor(elapsed / DEMO_STEP_SECONDS)));
}
function timeText(ts) {
  return new Date(ts).toLocaleString("sk-SK", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" });
}
// Zapíše HTML len ak sa zmenilo, takže sa nič zbytočne neprekresľuje
function setHtml(el, html) {
  if (el.dataset.html !== html) {
    el.innerHTML = html;
    el.dataset.html = html;
  }
}

/* =========================================================
   VYKRESLENIE ZOZNAMOV Z DÁT
   ========================================================= */
$("servicesList").innerHTML = SERVICES.map(
  (s) => `<article class="card"><div class="icon">${s.icon}</div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></article>`
).join("");

$("stepsList").innerHTML = PROCESS.map(
  (s, i) => `<div class="step"><span class="step-num">0${i + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`
).join("");

$("pricingSub").textContent = `Jasné ceny bez skrytých poplatkov. Dobierka je za príplatok ${money(COD_FEE)}.`;
$("pricingList").innerHTML = PACKAGES.map(
  (p) => `
  <article class="card price ${p.featured ? "featured" : ""}">
    ${p.featured ? '<span class="ribbon">Najčastejšie</span>' : ""}
    <h3>${esc(p.name)}</h3>
    <p class="amount">${money(p.price)}</p>
    <p class="muted-small">${esc(p.limit)}</p>
    <ul class="price-list">${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
    <button type="button" class="btn ${p.featured ? "" : "btn-ghost"}" data-pkg="${p.id}">Objednať</button>
  </article>`
).join("");

$("faqList").innerHTML = FAQ.map(
  (f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`
).join("");

$("pkg").innerHTML =
  `<option value="" selected>Vyber balík</option>` +
  PACKAGES.map((p) => `<option value="${p.id}">${esc(p.name)} (${esc(p.limit)}) – ${money(p.price)}</option>`).join("");

$("codLabel").textContent = `Dobierka (+${money(COD_FEE)})`;
$("sumCod").textContent = money(COD_FEE);

/* =========================================================
   ROUTER: prepínanie stránok podľa #hash v adrese
   ========================================================= */
const views = [...document.querySelectorAll(".view")];
const menuLinks = [...document.querySelectorAll(".nav-links a")];
const burger = $("burger");
const navLinks = $("navLinks");

function closeMenu() {
  burger.classList.remove("open");
  navLinks.classList.remove("open");
  burger.setAttribute("aria-expanded", "false");
}

function route() {
  let id = location.hash.slice(1) || "home";
  if (!views.some((v) => v.id === id)) id = "home";

  views.forEach((v) => v.classList.toggle("active", v.id === id));
  menuLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
  closeMenu();
  window.scrollTo({ top: 0, behavior: "instant" });
  updateHeader();

  if (id === "home") runCounters();
  if (id === "order") showOrderForm();
  if (id === "track") {
    renderMyOrders();
    if (currentCode) {
      $("trackInput").value = currentCode;
      startTracking(currentCode);
    }
  } else {
    stopLiveTracking();
  }
}
window.addEventListener("hashchange", route);

/* =========================================================
   HEADER, MENU, PÍSACÍ EFEKT, POČÍTADLÁ
   ========================================================= */
function updateHeader() {
  $("header").classList.toggle("scrolled", window.scrollY > 20);
}
window.addEventListener("scroll", updateHeader, { passive: true });

burger.addEventListener("click", () => {
  const open = burger.classList.toggle("open");
  navLinks.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
});

const words = ["rýchlo", "bezpečne", "načas", "kamkoľvek"];
const typedEl = $("typed");
let wordIndex = 0, charIndex = 0, deleting = false;
function type() {
  const word = words[wordIndex];
  typedEl.textContent = word.slice(0, charIndex);
  if (!deleting && charIndex < word.length) { charIndex++; setTimeout(type, 110); }
  else if (!deleting) { deleting = true; setTimeout(type, 1400); }
  else if (charIndex > 0) { charIndex--; setTimeout(type, 55); }
  else { deleting = false; wordIndex = (wordIndex + 1) % words.length; setTimeout(type, 300); }
}
type();

let counterTimers = [];
function runCounters() {
  counterTimers.forEach(clearInterval);
  counterTimers = [];
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = +el.dataset.count;
    const step = Math.max(1, Math.ceil(target / 50));
    let current = 0;
    el.textContent = "0";
    const timer = setInterval(() => {
      current = Math.min(target, current + step);
      el.textContent = current.toLocaleString("sk-SK");
      if (current >= target) clearInterval(timer);
    }, 30);
    counterTimers.push(timer);
  });
}

/* =========================================================
   OBJEDNÁVKA
   ========================================================= */
const pkgSelect = $("pkg");
const codBox = $("cod");

function updateSummary() {
  const pkg = PACKAGES.find((p) => p.id === pkgSelect.value);
  const base = pkg ? pkg.price : 0;
  const cod = codBox.checked ? COD_FEE : 0;
  $("sumName").textContent = pkg ? pkg.name : "Balík";
  $("sumBase").textContent = money(base);
  $("sumCodRow").hidden = !codBox.checked;
  $("sumTotal").textContent = money(base + cod);
  $("sumDesc").textContent = pkg
    ? pkg.limit + " · " + pkg.features.join(" · ")
    : "Vyber balík, aby sme vedeli vypočítať cenu.";
}
pkgSelect.addEventListener("change", updateSummary);
codBox.addEventListener("change", updateSummary);
updateSummary();

function showOrderForm() {
  $("orderLayout").hidden = false;
  $("orderDone").hidden = true;
}

// Tlačidlá "Objednať" v cenníku
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-pkg]");
  if (!btn) return;
  pkgSelect.value = btn.dataset.pkg;
  updateSummary();
  if (location.hash === "#order") route();
  else location.hash = "order";
});

// Zruší červené orámovanie, keď človek začne písať
$("orderForm").addEventListener("input", (e) => e.target.classList.remove("invalid"));
$("orderForm").addEventListener("change", (e) => e.target.classList.remove("invalid"));

$("orderForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const err = $("formError");
  const required = ["pkg", "name", "email", "phone", "fromAddr", "toName", "toAddr"];

  let firstBad = null;
  required.forEach((id) => {
    const el = $(id);
    const bad = !el.value.trim();
    el.classList.toggle("invalid", bad);
    if (bad && !firstBad) firstBad = el;
  });
  if (firstBad) {
    err.textContent = "Vyplň prosím všetky povinné polia.";
    firstBad.focus();
    return;
  }

  if (!/^\S+@\S+\.\S+$/.test($("email").value.trim())) {
    $("email").classList.add("invalid");
    err.textContent = "E-mailová adresa nevyzerá správne.";
    $("email").focus();
    return;
  }
  if (($("phone").value.match(/\d/g) || []).length < 6) {
    $("phone").classList.add("invalid");
    err.textContent = "Telefónne číslo nevyzerá správne.";
    $("phone").focus();
    return;
  }
  err.textContent = "";

  const pkg = PACKAGES.find((p) => p.id === pkgSelect.value);
  const order = {
    code: generateCode(),
    createdAt: Date.now(),
    package: pkg.id,
    packageName: pkg.name,
    cod: codBox.checked,
    total: pkg.price + (codBox.checked ? COD_FEE : 0),
    name: $("name").value.trim(),
    email: $("email").value.trim(),
    phone: $("phone").value.trim(),
    fromAddr: $("fromAddr").value.trim(),
    toName: $("toName").value.trim(),
    toAddr: $("toAddr").value.trim(),
    note: $("note").value.trim(),
  };

  const orders = loadOrders();
  orders.unshift(order);
  saveOrders(orders);

  $("doneCode").textContent = order.code;
  $("orderLayout").hidden = true;
  $("orderDone").hidden = false;
  $("orderForm").reset();
  updateSummary();
  window.scrollTo({ top: 0, behavior: "instant" });
});

$("doneTrack").addEventListener("click", () => {
  currentCode = $("doneCode").textContent;
  location.hash = "track"; // route() si sleduje currentCode a spustí sledovanie
});
$("doneNew").addEventListener("click", showOrderForm);

/* =========================================================
   SLEDOVANIE
   ========================================================= */
let liveTimer = null;
let currentCode = null;

function stopLiveTracking() {
  clearInterval(liveTimer);
  liveTimer = null;
}

function renderTracking() {
  const box = $("trackResult");
  const order = loadOrders().find((o) => o.code === currentCode);

  if (!order) {
    setHtml(box, `<p class="track-error">Zásielka „${esc(currentCode || "?")}“ sa nenašla. Skontroluj číslo, alebo ju objednaj v sekcii Objednať.</p>`);
    stopLiveTracking();
    return;
  }

  const last = TRACK_STEPS.length - 1;
  const current = statusIndex(order);
  const finished = current === last;

  const list = TRACK_STEPS.map((text, i) => {
    const cls = i < current || finished ? "done" : i === current ? "current" : "";
    const when = i <= current ? `<small>${timeText(order.createdAt + i * DEMO_STEP_SECONDS * 1000)}</small>` : "";
    return `<li class="${cls}">${esc(text)}${when}</li>`;
  }).join("");

  setHtml(box, `
    <p class="track-title">${esc(order.code)} · ${esc(order.packageName)}</p>
    <p class="track-meta">${esc(order.fromAddr)} → ${esc(order.toAddr)} (príjemca: ${esc(order.toName)})</p>
    <ul class="timeline">${list}</ul>
    ${finished ? '<p class="delivered-msg">✓ Zásielka bola doručená.</p>' : ""}`);

  if (finished) stopLiveTracking();
}

function startTracking(code) {
  code = (code || "").trim().toUpperCase();
  stopLiveTracking();

  if (!code) {
    currentCode = null;
    setHtml($("trackResult"), `<p class="track-error">Zadaj prosím číslo zásielky.</p>`);
    return;
  }

  currentCode = code;
  renderTracking();
  renderMyOrders();
  if (!liveTimer && loadOrders().some((o) => o.code === code && statusIndex(o) < TRACK_STEPS.length - 1)) {
    liveTimer = setInterval(() => {
      renderTracking();
      renderMyOrders();
    }, 1000);
  }
}

$("trackBtn").addEventListener("click", () => startTracking($("trackInput").value));
$("trackInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") startTracking($("trackInput").value);
});

function renderMyOrders() {
  const orders = loadOrders();
  $("myOrdersBox").hidden = orders.length === 0;
  setHtml(
    $("myOrders"),
    orders
      .map((o) => {
        const status = TRACK_STEPS[statusIndex(o)];
        return `<button type="button" class="order-item ${o.code === currentCode ? "selected" : ""}" data-code="${esc(o.code)}">
          <span><strong>${esc(o.code)}</strong><small>${esc(o.packageName)} · ${esc(o.toAddr)}</small></span>
          <span class="pill">${esc(status)}</span>
        </button>`;
      })
      .join("")
  );
}

$("myOrders").addEventListener("click", (e) => {
  const item = e.target.closest("[data-code]");
  if (!item) return;
  $("trackInput").value = item.dataset.code;
  startTracking(item.dataset.code);
});

$("clearOrders").addEventListener("click", () => {
  if (!confirm("Naozaj vymazať všetky uložené objednávky?")) return;
  saveOrders([]);
  stopLiveTracking();
  currentCode = null;
  $("trackInput").value = "";
  setHtml($("trackResult"), "");
  renderMyOrders();
});

/* =========================================================
   ŠTART
   ========================================================= */
$("year").textContent = new Date().getFullYear();
route();