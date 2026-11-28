
{
/* ============================================================================
   CONFIG — the only place the dev team needs to edit for treatments & routing
   ============================================================================ */

// Base URL of the third-party telehealth platform (subdomain).
const TELEHEALTH_BASE_URL = "https://app.prsonal.com";

// Treatment shown in the butter-yellow spotlight section (must match an id below).
const FEATURED_TREATMENT_ID = "hair-regrowth-kit";

// URL params carried from the landing page to the telehealth platform.
const PASSTHROUGH_PARAMS = ["utm_source","utm_medium","utm_campaign","utm_term","utm_content","gclid","fbclid","ref"];

// PLACEHOLDER catalogue — replace with approved treatments, names, slugs and prices.
// `slug` must match the treatment's path on the telehealth platform: ${TELEHEALTH_BASE_URL}/${slug}
const treatments = [
  { id:"hair-regrowth-kit", name:"Hair Regrowth Kit", slug:"hair-regrowth-kit", tagline:"A provider-prescribed routine for fuller-looking hair.", priceFrom:29, badge:"Most popular", category:"Hair" },
  { id:"thinning-support-women", name:"Women's Thinning Support", slug:"womens-thinning-support", tagline:"Targeted care for thinning, made for women's hair.", priceFrom:35, badge:"New", category:"Hair" },
  { id:"scalp-health", name:"Scalp Health Plan", slug:"scalp-health", tagline:"Calm, balanced scalp care to build the right foundation.", priceFrom:22, badge:"", category:"Scalp" },
  { id:"hair-skin-nails", name:"Hair, Skin & Nails Daily", slug:"hair-skin-nails", tagline:"A daily supplement routine to support your glow from within.", priceFrom:19, badge:"", category:"Wellness" },
  { id:"brow-lash", name:"Brow & Lash Serum", slug:"brow-lash-serum", tagline:"Prescription-strength care for fuller-looking brows and lashes.", priceFrom:39, badge:"", category:"Brow & Lash" },
  { id:"complete-bundle", name:"The Complete Ritual", slug:"complete-ritual", tagline:"Our full regimen, bundled for the best value.", priceFrom:59, badge:"Best value", category:"Bundles" }
];

// PLACEHOLDER FAQ — replace with legal/medical-approved answers.
const faqs = [
  { q:"How does an online consultation work?", a:"After choosing a treatment, you'll answer a short questionnaire about your health and goals. A licensed provider reviews it, may follow up with questions, and decides whether the treatment is right for you." },
  { q:"Do I need insurance?", a:"No. prsonal. treatments are offered at transparent monthly prices without insurance." },
  { q:"Who are the providers?", a:"Consultations are reviewed by licensed providers through our telehealth partner." },
  { q:"How is my order shipped?", a:"Orders ship in plain, discreet packaging directly to your door." },
  { q:"Can I pause or cancel?", a:"Yes. You can pause, change or cancel your plan at any time from your account." },
  { q:"Is my information private?", a:"Your health information is handled under our Privacy Policy and Notice of Privacy Practices." }
];

/* ============================================================================
   ANALYTICS / WEBHOOK HOOK
   ----------------------------------------------------------------------------
   Single entry point for tracking. Connect GA4, Segment, Meta Pixel, or a
   webhook endpoint here. Every CTA click and the newsletter submit call this.
   ============================================================================ */
function trackEvent(name, payload = {}) {
  const event = { event:name, ...payload, page:location.pathname, ts:new Date().toISOString() };
  // Example integrations (uncomment once configured):
  // window.dataLayer?.push(event);                          // Google Tag Manager
  // window.analytics?.track(name, payload);                 // Segment
  // navigator.sendBeacon("/api/track", JSON.stringify(event)); // your own webhook relay
  if (window.console) console.debug("[trackEvent]", event);
}

/* ============================================================================
   TELEHEALTH INTEGRATION — where the platform plugs in
   ----------------------------------------------------------------------------
   Current flow: CTA → redirect to ${TELEHEALTH_BASE_URL}/${slug}?treatment=id&utm_*=...
   The telehealth platform owns the consultation, provider review, payment
   and fulfilment. Its webhooks (e.g. consultation.started, consultation.approved,
   order.shipped) should be received SERVER-SIDE — never in this front-end —
   by your backend/CRM. Do not send PHI through trackEvent or URL params.

   To change how the hand-off works (e.g. POST to create a session first and
   redirect to a returned URL), edit buildTreatmentUrl() and/or handleTreatmentClick().
   ============================================================================ */
function getPassthroughParams() {
  const out = new URLSearchParams();
  try {
    const current = new URLSearchParams(window.location.search);
    // Carry every utm_* plus the explicit allow-list above
    current.forEach((v, k) => { if (k.startsWith("utm_") || PASSTHROUGH_PARAMS.includes(k)) out.set(k, v); });
  } catch (e) { /* no-op */ }
  return out;
}

function buildTreatmentUrl(treatment) {
  const url = new URL(`${TELEHEALTH_BASE_URL}/${encodeURIComponent(treatment.slug)}`);
  getPassthroughParams().forEach((v, k) => url.searchParams.set(k, v));
  url.searchParams.set("treatment", treatment.id);
  return url.toString();
}

function buildPlatformUrl(path) {
  const url = new URL(TELEHEALTH_BASE_URL + path);
  getPassthroughParams().forEach((v, k) => url.searchParams.set(k, v));
  return url.toString();
}

function handleTreatmentClick(e) {
  const a = e.currentTarget;
  trackEvent("treatment_cta_click", {
    treatment_id: a.dataset.treatmentId,
    cta_location: a.dataset.ctaLocation,
    destination: a.href
  });
  // Navigation proceeds via the normal href. If you need to await a webhook/API
  // call before redirecting, preventDefault() here and set location.href after.
}

/* ============================================================================
   RENDERING
   ============================================================================ */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const phVariants = ["", "ph--blue", "ph--butter"];

function cardHTML(t, i) {
  const badge = t.badge ? `<span class="badge${t.badge === "Best value" ? " badge--blue" : ""}">${esc(t.badge)}</span>` : "";
  return `
  <article class="card reveal" data-category="${esc(t.category)}">
    <div class="card-media">
      ${badge}
      <!-- REPLACE: treatment product image -->
      <img class="care-photo" src="/${["kit","serum","daily-care"][treatments.indexOf(t) % 3]}.jpg" alt="${esc(t.name)} sample packaging">
    </div>
    <div class="card-body">
      <span class="card-cat">${esc(t.category)}</span>
      <h3>${esc(t.name)}</h3>
      <p>${esc(t.tagline)}</p>
      <div class="card-foot">
        <span class="price"><small>from</small> $${esc(t.priceFrom)}<small>/mo</small></span>
        <a class="btn btn--sm js-treatment-cta" href="${esc(buildTreatmentUrl(t))}"
           data-treatment-id="${esc(t.id)}" data-cta-location="treatment-grid"
           aria-label="Get started with ${esc(t.name)}">Get started <svg aria-hidden="true"><use href="#i-arrow"/></svg></a>
      </div>
    </div>
  </article>`;
}

const grid = document.getElementById("treatmentGrid");
const filtersEl = document.getElementById("filters");
const categories = ["All", ...new Set(treatments.map(t => t.category))];

function renderGrid(cat, order) {
  const list = treatments.filter(t => cat === "All" || t.category === cat);
  if (order === "price") list.sort((a, b) => a.priceFrom - b.priceFrom);
  grid.innerHTML = list.length ? list.map(cardHTML).join("") : `<p class="empty">No treatments in this category yet.</p>`;
  grid.querySelectorAll(".js-treatment-cta").forEach(a => a.addEventListener("click", handleTreatmentClick));
  observeReveals(grid);
  return list.length;
}

const quiz = document.getElementById("treatmentQuiz");
const quizResult = document.getElementById("quizResult");
categories.forEach(category => {
  quiz.elements.interest.add(new Option(category === "All" ? "Explore everything" : category, category));
});
quiz.addEventListener("submit", event => {
  event.preventDefault();
  const category = quiz.elements.interest.value;
  const order = quiz.elements.order.value;
  const count = renderGrid(category, order);
  filtersEl.querySelectorAll(".chip").forEach(chip => {
    chip.setAttribute("aria-pressed", String(chip.dataset.cat === category));
  });
  const topic = category === "All" ? "the full collection" : category;
  quizResult.textContent = `Your matches for ${topic}: ${count} ${count === 1 ? "option" : "options"}${order === "price" ? ", lowest monthly price first" : ""}.`;
  quizResult.hidden = false;
  location.hash = "treatments";
  quizResult.focus({ preventScroll: true });
  document.getElementById("treatments").scrollIntoView();
});

filtersEl.innerHTML = categories.map((c, i) =>
  `<button type="button" class="chip" aria-pressed="${i === 0}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
filtersEl.addEventListener("click", e => {
  const btn = e.target.closest(".chip"); if (!btn) return;
  quizResult.hidden = true;
  filtersEl.querySelectorAll(".chip").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
  renderGrid(btn.dataset.cat);
  trackEvent("treatment_filter", { category: btn.dataset.cat });
});

// Spotlight
const featured = treatments.find(t => t.id === FEATURED_TREATMENT_ID) || treatments[0];
const spotCta = document.getElementById("spotCta");
spotCta.href = buildTreatmentUrl(featured);
spotCta.dataset.treatmentId = featured.id;
spotCta.setAttribute("aria-label", `Get started with ${featured.name}`);
spotCta.addEventListener("click", handleTreatmentClick);
document.getElementById("spotPrice").innerHTML = `<small>from</small> $${esc(featured.priceFrom)}<small>/mo</small>`;

// Footer treatment links
document.getElementById("footTreatments").innerHTML = treatments.slice(0, 5).map(t =>
  `<li><a class="js-treatment-cta" href="${esc(buildTreatmentUrl(t))}" data-treatment-id="${esc(t.id)}" data-cta-location="footer">${esc(t.name)}</a></li>`).join("");
document.querySelectorAll("#footTreatments .js-treatment-cta").forEach(a => a.addEventListener("click", handleTreatmentClick));

// Platform links (login) — base URL + passthrough params
document.querySelectorAll(".js-platform-link").forEach(a => {
  a.href = buildPlatformUrl(a.dataset.path || "/");
  a.addEventListener("click", () => trackEvent("platform_link_click", { cta_location: a.dataset.ctaLocation, destination: a.href }));
});

// Generic in-page CTAs (scroll links) — tracked too
document.querySelectorAll("a[data-cta-location]:not(.js-treatment-cta):not(.js-platform-link)").forEach(a =>
  a.addEventListener("click", () => trackEvent("cta_click", { cta_location: a.dataset.ctaLocation, target: a.getAttribute("href") })));

/* ============================================================================
   FAQ ACCORDION — buttons with aria-expanded / aria-controls, keyboard support
   ============================================================================ */
const faqList = document.getElementById("faqList");
faqList.innerHTML = faqs.map((f, i) => `
  <div class="faq-item">
    <h3><button class="faq-btn" id="faq-b${i}" aria-expanded="false" aria-controls="faq-p${i}">
      <span>${esc(f.q)}</span><span class="faq-icon" aria-hidden="true"><svg><use href="#i-plus"/></svg></span>
    </button></h3>
    <div class="faq-panel" id="faq-p${i}" role="region" aria-labelledby="faq-b${i}" inert><div><p>${esc(f.a)}</p></div></div>
  </div>`).join("");
const faqBtns = [...faqList.querySelectorAll(".faq-btn")];
faqBtns.forEach((btn, i) => {
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    document.getElementById(btn.getAttribute("aria-controls")).toggleAttribute("inert", open);
    if (!open) trackEvent("faq_open", { question: faqs[i].q });
  });
  btn.addEventListener("keydown", e => {
    const k = e.key; let n = null;
    if (k === "ArrowDown") n = faqBtns[(i + 1) % faqBtns.length];
    if (k === "ArrowUp") n = faqBtns[(i - 1 + faqBtns.length) % faqBtns.length];
    if (k === "Home") n = faqBtns[0];
    if (k === "End") n = faqBtns[faqBtns.length - 1];
    if (n) { e.preventDefault(); n.focus(); }
  });
});

/* ============================================================================
   HEADER — sticky shadow + mobile menu
   ============================================================================ */
const header = document.getElementById("header");
const menuBtn = document.getElementById("menuBtn");
const mobileMenu = document.getElementById("mobileMenu");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive:true }); onScroll();

function setMenu(open) {
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.documentElement.style.setProperty("--hdr", header.getBoundingClientRect().bottom + "px");
  mobileMenu.hidden = !open;
  if (open) mobileMenu.querySelector("summary").focus();
  else mobileMenu.querySelector(".treatment-menu").open = false;
}
document.querySelectorAll(".treatment-menu").forEach(menu => {
  document.addEventListener("click", event => {
    if (!menu.contains(event.target) || event.target.closest("a")) menu.open = false;
  });
  menu.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.open) {
      event.stopPropagation();
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
  menu.addEventListener("focusout", event => {
    if (!menu.contains(event.relatedTarget)) menu.open = false;
  });
});
menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
mobileMenu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !mobileMenu.hidden) { setMenu(false); menuBtn.focus(); } });
window.addEventListener("resize", () => { if (window.innerWidth >= 960 && !mobileMenu.hidden) setMenu(false); });

/* ============================================================================
   NEWSLETTER — front-end validation only; connect to your ESP/webhook
   ============================================================================ */
const newsForm = document.getElementById("newsForm");
newsForm.addEventListener("submit", e => {
  e.preventDefault();
  const input = document.getElementById("newsEmail");
  const msg = document.getElementById("newsMsg");
  if (!input.checkValidity()) { msg.textContent = "Please enter a valid email address."; input.focus(); return; }
  // INTEGRATION: POST to your email provider (Klaviyo, Mailchimp…) or webhook here.
  trackEvent("newsletter_submit", { cta_location: "footer-newsletter" });
  msg.textContent = "Thanks! (Demo only — not yet connected to an email provider.)";
  newsForm.reset();
});

/* ============================================================================
   SCROLL REVEAL — IntersectionObserver, disabled for reduced motion
   ============================================================================ */
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealObserver = ("IntersectionObserver" in window && !reduce)
  ? new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); revealObserver.unobserve(en.target); }
    }), { threshold:.12, rootMargin:"0px 0px -40px 0px" })
  : null;
function observeReveals(root = document) {
  root.querySelectorAll(".reveal:not(.is-in)").forEach(el => revealObserver ? revealObserver.observe(el) : el.classList.add("is-in"));
}

document.body.classList.remove("no-js");
document.getElementById("year").textContent = new Date().getFullYear();
renderGrid("All");
observeReveals();
}
