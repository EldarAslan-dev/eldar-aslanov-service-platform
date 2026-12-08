import {
  emptyBrief,
  briefLabels,
  briefOptions,
  featureLabels,
  serviceFeatures,
  type ProjectBrief,
} from "../shared/brief.js";
import { icon } from "./icons.js";
import { projects } from "./projects.js";
import { profile } from "./profile.js";
import {
  services,
  categories,
  local,
  terms,
  termsVersion,
  langs,
  type Lang,
  type Category,
} from "../shared/catalog.js";
import {
  validateOrder,
  budgets,
  deadlines,
  type Order,
} from "../shared/order.js";
import { copy } from "./i18n.js";
import { delivery, featured, scope } from "./offers.js";
import { refreshViewport, reveal, stopReveals, trackPage } from "./motion.js";
const $ = <T extends HTMLElement = HTMLElement>(s: string) =>
  document.querySelector<T>(s)!;
const escape = (s: unknown) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
let lang: Lang = "az";
try {
  const saved = localStorage.getItem("language");
  if (langs.includes(saved as Lang)) lang = saved as Lang;
} catch {}
const t = (key: keyof typeof copy) => local(copy[key], lang);
const text = (key: keyof typeof copy) => escape(t(key));
let category: Category | "all" = "all",
  expanded = false,
  config: { mode: "demo" | "live" | "disabled"; siteKey?: string } = {
    mode: "disabled",
  },
  busy = false,
  token = "",
  widget: string | undefined;
let order: Order;
let step = 0;
let done = false;
let submittedId = "";
let error = "";
let menuOpen = false;
let configLoaded = false;
let firstRender = true;
const newOrder = (service = "custom"): Order => ({
  id: crypto.randomUUID(),
  service,
  name: "",
  channel: "email",
  contact: "",
  description: "",
  budget: "unknown",
  deadline: "flexible",
  source: false,
  accepted: true,
  termsVersion,
  lang,
  utm: (
    new URLSearchParams(location.search).get("utm_source") ?? "direct"
  ).slice(0, 200),
  brief: emptyBrief(),
});
order = newOrder();
let accepted = false;
const price = (s: (typeof services)[number]) =>
  s.price === null
    ? t("quote")
    : `${s.price.toLocaleString(lang === "en" ? "en-US" : lang === "tr" ? "tr-TR" : "az-AZ")} AZN${s.unit ? t("month") : ""}`;
const duration = (id: string, monthly: boolean) => {
  const days = delivery[id];
  return days ? `${days[0]}–${days[1]} ${t("days")}` : t(monthly ? "monthlyService" : "timelineQuote");
};
const termsHtml = () =>
  terms
    .map(
      ([h, d], i) =>
        `<article class="term"><span class="num">${String(i + 1).padStart(2, "0")}</span><div><h3>${escape(local(h, lang))}</h3><p>${escape(local(d, lang))}</p></div></article>`,
    )
    .join("");
const btn = (service: string, label: string, cls = "button") =>
  `<button type="button" class="${cls}" data-order="${service}" aria-label="${escape(label)}: ${escape(local(services.find((item) => item.id === service)!.name, lang))}">${escape(label)} ${icon("arrow")}</button>`;
const brandMark = '<span class="brand-mark" aria-hidden="true"></span>';
function render() {
  document.documentElement.lang = lang;
  document.title = t("seoTitle");
  $("meta[name=description]").setAttribute("content", t("seo"));
  $("meta[property='og:title']").setAttribute("content", document.title);
  $("meta[property='og:description']").setAttribute("content", t("seo"));
  $("meta[property='og:locale']").setAttribute("content", { az: "az_AZ", en: "en_US", tr: "tr_TR" }[lang]);
  const nav = (
    [
      ["services", "services"],
      ["portfolio", "portfolio"],
      ["process", "how"],
      ["about", "about"],
      ["terms", "terms"],
    ] as const
  )
    .map(([id, key]) => `<a href="#${id}">${text(key)}</a>`)
    .join("");
  const contactLinks = `<a href="${profile.instagram}" target="_blank" rel="noopener noreferrer">Instagram ${icon("external")}</a><a href="${profile.github}" target="_blank" rel="noopener noreferrer">GitHub ${icon("external")}</a>${profile.email ? `<a href="mailto:${escape(profile.email)}">Email</a>` : ""}${profile.whatsapp ? `<a href="https://wa.me/${escape(profile.whatsapp.replace(/\D/g, ""))}">WhatsApp</a>` : ""}`;
  const languageOptions = langs
    .map((l) => `<option ${l === lang ? "selected" : ""} value="${l}">${l.toUpperCase()}</option>`)
    .join("");
  const dark = document.documentElement.dataset.theme === "dark";
  $("#app").innerHTML =
    `<a class="skip" href="#top">${text("skip")}</a>
 <header class="header">
  <div class="wrap nav">
   <a class="brand" href="#top">${brandMark}<span class="brand-copy">${escape(profile.name)}<small>${text("role")}</small></span></a>
   <nav id="navLinks" aria-label="${text("navigation")}" ${menuOpen ? "data-open" : ""}>${nav}</nav>
   <div class="nav-actions">
    <div class="nav-language">
     <label class="sr-only" for="language">${text("language")}</label>
     <select id="language" ${busy ? "disabled" : ""}>${languageOptions}</select>${icon("chevron")}
    </div>
    <button class="theme" id="theme" type="button" aria-label="${text("theme")}" aria-pressed="${dark}">${icon(dark ? "sun" : "moon")}</button>
    <a class="button small nav-cta" href="#order">${text("order")}</a>
    <button class="menu" id="menu" type="button" aria-label="${text("navigation")}" aria-controls="navLinks" aria-expanded="${menuOpen}">${icon("menu")}</button>
   </div>
  </div>
 </header>
 <main id="top" tabindex="-1"><div class="hero-band"><section class="hero wrap" ${firstRender ? "data-intro" : ""}><div class="hero-copy"><p class="eyebrow"><span class="status-dot" aria-hidden="true"></span>${text("heroTag")}</p><h1><span>${text("heroA")}</span> <span>${text("heroB")}</span></h1><p class="hero-description">${text("heroDesc")}</p><div class="actions"><a class="button" href="#order">${text("order")} ${icon("arrow")}</a><a class="button secondary" href="#services">${text("browse")} ${icon("arrow")}</a></div><p class="trust">${icon("check")} ${text("free")}</p></div><aside class="hero-aside"><div class="hero-signature">${brandMark}</div><h2>${text("offerTitle")}</h2><div class="offer-list">${(
   [
     ["web", "offerWeb"],
     ["systems", "offerSystems"],
     ["automation", "offerBots"],
     ["support", "offerSupport"],
   ] as const
 )
   .map(
     ([i, k]) =>
       `<a href="#services" data-offer="${i}">${icon(i)}<span>${text(k)}</span>${icon("arrow")}</a>`,
   )
   .join(
     "",
   )}</div><a class="text-link" href="#terms">${text("termsTitle")} ${icon("arrow")}</a></aside></section></div>
 <section class="wrap section" id="services"><div class="section-head"><div><p class="eyebrow">${text("services")}</p><h2>${text("catalogTitle")}</h2><p class="muted">${text("catalogDesc")}</p></div></div><div id="filters" class="filters"></div><div id="cards" class="cards"></div><div id="more" class="more"></div><p class="catalog-note"><a href="#terms">${text("scopeTerms")}</a></p><div class="custom-banner"><div><h3>${text("customTitle")}</h3><p>${text("customDesc")}</p></div>${btn("custom", t("quote"))}</div></section>
 <div class="section-band"><section class="wrap section" id="portfolio"><p class="eyebrow">${text("portfolio")}</p><h2>${text("workTitle")}</h2><p class="muted">${text("workDesc")}</p><div class="project-grid">${projects.map((p, i) => `<article class="project" data-reveal="${i * 50}">${p.image ? `<img class="project-image" src="${escape(p.image)}" alt="${escape(p.imageAlt ? local(p.imageAlt, lang) : p.name)}" loading="lazy" width="640" height="360">` : ""}<p class="eyebrow">${escape(local(p.type, lang))}</p><h3>${escape(p.name)}</h3><dl><dt>${text("problem")}</dt><dd>${escape(local(p.problem, lang))}</dd><dt>${text("solution")}</dt><dd>${escape(local(p.solution, lang))}</dd></dl><div class="tags">${p.tech.map((v) => `<span>${escape(v)}</span>`).join("")}</div><div class="project-links">${p.urls.map(({ kind, url }) => `<a class="text-link" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${text(kind === "github" ? "sourceCodeLink" : "visitSite")} ${icon("external")}</a>`).join("")}</div></article>`).join("")}</div></section></div>
 <section class="wrap section" id="process"><p class="eyebrow">${text("how")}</p><h2>${text("stepsTitle")}</h2><div class="process">${(
   [
     ["step1", "step1d"],
     ["step2", "step2d"],
     ["advance", "advanceDesc"],
     ["step3", "step3d"],
     ["demoTitle", "demoDesc"],
     ["step4", "step4d"],
   ] as const
 )
   .map(
     ([h, d], i) =>
       `<article data-reveal="${(i % 3) * 45}"><span class="num">${String(i + 1).padStart(2, "0")}</span><div><h3>${text(h)}</h3><p>${text(d)}</p></div></article>`,
   )
   .join("")}</div>${payment()}<div class="process-cta"><a class="button" href="#order">${text("order")} ${icon("arrow")}</a></div></section>
 <div class="section-band"><section class="wrap section" id="about"><p class="eyebrow">${text("about")}</p><div class="about-grid"><div><h2>${profile.name}</h2><p class="role">${text("role")}</p><p class="muted">${escape(local(profile.bio, lang))}</p><div class="contact-links">${contactLinks}</div></div><div class="skill-grid">${profile.skills.map((g, i) => `<div data-reveal="${i * 45}"><h3>${g.name}</h3><div class="tags">${g.items.map((v) => `<span>${escape(v)}</span>`).join("")}</div></div>`).join("")}</div></div></section></div>
 <section class="wrap section" id="terms"><p class="eyebrow">${text("terms")}</p><h2>${text("termsTitle")}</h2><p class="muted">${text("termsDesc")}</p><div class="terms-grid">${termsHtml()}</div></section>
 <section class="wrap section" id="faq"><h2>${text("faq")}</h2><div class="faq-list">${(
   [
     ["faq1", "faq1a"],
     ["faq2", "faq2a"],
     ["faq3", "faq3a"],
   ] as const
 )
   .map(
     ([h, d]) =>
       `<details><summary>${text(h)}</summary><p>${text(d)}</p></details>`,
   )
   .join("")}</div></section>
 <div class="section-band"><section class="wrap section order-section" id="order" tabindex="-1"><div class="order-intro"><p class="eyebrow">${text("order")}</p><h2>${text("orderTitle")}</h2><p class="muted">${text("orderIntro")}</p><p class="trust">${icon("check")} ${text("noPay")}</p><a class="text-link" href="#terms">${text("termsTitle")} ${icon("arrow")}</a><div class="order-contact"><h3>${text("contactUs")}</h3><div class="contact-links">${contactLinks}</div></div></div><div class="order-panel" id="orderDialog"><div id="dialogContent"></div></div></section></div></main>
 <footer class="footer"><div class="wrap footer-inner"><div><div class="footer-brand">${brandMark}<div><strong>${profile.name}</strong><p class="muted">${text("role")}</p></div></div><small>© ${new Date().getFullYear()} ${profile.name}</small></div><div class="contact-links">${contactLinks}<a href="#terms">${text("privacy")}</a></div></div></footer><div class="mobile-order" hidden><a class="button" href="#order">${text("order")} ${icon("arrow")}</a></div>`;
  $("#language").addEventListener("change", (e) => {
    if (busy) return;
    lang = (e.target as HTMLSelectElement).value as Lang;
    try {
      localStorage.setItem("language", lang);
    } catch {}
    render();
    $("#language").focus();
  });
  $("#theme").addEventListener("click", () => {
    const next =
      document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    $("#theme").innerHTML = icon(next === "dark" ? "sun" : "moon");
    $("#theme").setAttribute("aria-pressed", String(next === "dark"));
    updateThemeColor();
    try {
      localStorage.setItem("theme", next);
    } catch {}
  });
  $("#menu").addEventListener("click", () => {
    setMenu(!menuOpen);
  });
  $("#navLinks").addEventListener("click", () => setMenu(false));
  $(".offer-list").addEventListener("click", (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>("[data-offer]");
    if (!link) return;
    category = link.dataset.offer as Category;
    renderCatalog();
  });
  updateThemeColor();
  reveal(document, true);
  renderCatalog();
  renderDialog();
  trackPage();
  firstRender = false;
}
function updateThemeColor() {
  $("meta[name=theme-color]").setAttribute("content", document.documentElement.dataset.theme === "dark" ? "#18181B" : "#FAFAF9");
}
function setMenu(open: boolean) {
  menuOpen = open;
  $("#navLinks").toggleAttribute("data-open", open);
  $("#menu").setAttribute("aria-expanded", String(open));
  refreshViewport();
}
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuOpen) {
    setMenu(false);
    $("#menu").focus();
  }
});
function renderCatalog() {
  const entries = services.filter(
    (s) => s.id !== "custom" && (category === "all" || s.category === category),
  );
  const shown = category === "all" && !expanded
    ? featured.map((id) => entries.find((service) => service.id === id)!)
    : entries;
  $("#filters").innerHTML = [
    ["all", t("all")],
    ...Object.entries(categories).map(([k, v]) => [k, local(v, lang)]),
  ]
    .map(
      ([k, v]) =>
        `<button class="chip ${k === category ? "active" : ""}" aria-pressed="${k === category}" data-category="${k}">${escape(v)}</button>`,
    )
    .join("");
  stopReveals($("#cards"));
  $("#cards").innerHTML = shown
    .map(
      (s, i) =>
        `<article class="service" data-category-tone="${s.category}" data-reveal="${(i % 3) * 45}"><div class="service-top"><span class="service-icon">${icon(s.category)}</span><small>${escape(local(categories[s.category], lang))}</small></div><h3>${escape(local(s.name, lang))}</h3><p>${escape(local(s.description, lang))}</p><div class="service-estimate"><div>${s.price !== null ? `<small>${text("from")}</small>` : ""}<strong class="price">${escape(price(s))}</strong></div><small class="estimate-time">${escape(duration(s.id, Boolean(s.unit)))}</small></div><div class="service-features"><strong>${text("included")}</strong><ul>${local(
          scope[s.id] ?? s.features,
          lang,
        )
          .split(" · ")
          .map((f) => `<li>${icon("check")}<span>${escape(f)}</span></li>`)
          .join(
            "",
          )}</ul></div><div class="service-bottom">${btn(s.id, t("choose"), "select-button")}</div></article>`,
    )
    .join("");
  reveal($("#cards"));
  $("#more").innerHTML =
    category === "all"
      ? `<button id="expand" class="button secondary" aria-controls="cards" aria-expanded="${expanded}">${expanded ? text("less") : text("showAll")} ${icon("chevron")}</button>`
      : "";
}
function payment() {
  return `<div class="payment"><div><strong>40%</strong><h3>${text("advance")}</h3><p>${text("after")}</p></div><div><strong>60%</strong><h3>${text("final")}</h3><p>${text("before")}</p></div></div>`;
}
function showOrder(service: string) {
  if (busy) return;
  if (done) order = newOrder(service);
  else
    order = {
      ...order,
      service,
      brief: {
        ...(order.brief ?? emptyBrief()),
        features:
          order.service === service ? (order.brief?.features ?? []) : [],
      },
    };
  step = 0;
  done = false;
  error = "";
  accepted = false;
  renderDialog();
  $("#order").scrollIntoView({ block: "start" });
  $("#dialogTitle").focus({ preventScroll: true });
}
const option = (v: string, label: string, selected: string) =>
  `<option value="${escape(v)}" ${v === selected ? "selected" : ""}>${escape(label)}</option>`;
const bLabel = (key: keyof typeof briefLabels) => local(briefLabels[key], lang);
const featureLabel = (key: string) =>
  local(featureLabels[key as keyof typeof featureLabels], lang);
function briefChoices(service: string, selected: string[]) {
  return (serviceFeatures[service] ?? [])
    .map(
      (id) =>
        `<label class="check"><input type="checkbox" name="briefFeature" value="${escape(id)}" ${selected.includes(id) ? "checked" : ""}>${escape(featureLabel(id))}</label>`,
    )
    .join("");
}
function briefSelect(
  key: "design" | "assets" | "hosting" | "support",
  b: ProjectBrief,
) {
  return `<label>${escape(bLabel(key))}<select name="brief_${key}">${Object.entries(
    briefOptions[key],
  )
    .map(([id, label]) => option(id, local(label, lang), b[key]))
    .join("")}</select></label>`;
}
function briefHtml() {
  const b = order.brief ?? emptyBrief();
  return `<section class="brief-section"><h4>${escape(bLabel("features"))}</h4><p class="muted">${escape(bLabel("featuresHint"))}</p><div class="brief-options" id="briefFeatures">${briefChoices(order.service, b.features)}</div></section><details class="brief-details" ${[b.business, b.audience, b.references, b.extra].some(Boolean) || b.languages.length || [b.design, b.assets, b.hosting, b.support].some((x) => x !== "unknown") ? "open" : ""}><summary>${escape(bLabel("more"))}</summary><div class="brief-fields"><div class="form-grid"><label>${escape(bLabel("business"))}<input name="brief_business" maxlength="120" value="${escape(b.business)}"></label><label>${escape(bLabel("audience"))}<input name="brief_audience" maxlength="120" value="${escape(b.audience)}"></label></div><div class="form-grid">${briefSelect("design", b)}${briefSelect("assets", b)}</div><fieldset><legend>${escape(bLabel("languages"))}</legend><div class="brief-options">${Object.entries(
    briefOptions.languages,
  )
    .map(
      ([id, label]) =>
        `<label class="check"><input type="checkbox" name="briefLanguage" value="${id}" ${b.languages.includes(id) ? "checked" : ""}>${escape(local(label, lang))}</label>`,
    )
    .join(
      "",
    )}</div></fieldset><label>${escape(bLabel("references"))}<textarea name="brief_references" rows="2" maxlength="400">${escape(b.references)}</textarea></label><div class="form-grid">${briefSelect("hosting", b)}${briefSelect("support", b)}</div><label>${escape(bLabel("extra"))}<textarea name="brief_extra" rows="3" maxlength="400">${escape(b.extra)}</textarea></label></div></details>`;
}
function readBrief(
  d: FormData,
  service: string,
  channel: string,
): ProjectBrief {
  const get = (k: string) => String(d.get("brief_" + k) ?? "");
  return {
    business: get("business"),
    audience: get("audience"),
    features: d
      .getAll("briefFeature")
      .map(String)
      .filter((x) => (serviceFeatures[service] ?? []).includes(x)),
    references: get("references"),
    extra: get("extra"),
    design: get("design"),
    assets: get("assets"),
    languages: d.getAll("briefLanguage").map(String),
    hosting: get("hosting"),
    support: get("support"),
    receipt: channel === "email" && d.has("briefReceipt"),
  };
}
function briefReview(): [string, string][] {
  const b = order.brief;
  if (!b) return [];
  const rows: [string, string][] = [
    [
      bLabel("features"),
      b.features.map(featureLabel).join(", ") || bLabel("unknown"),
    ],
  ];
  for (const key of ["business", "audience", "references", "extra"] as const)
    if (b[key].trim()) rows.push([bLabel(key), b[key]]);
  for (const key of ["design", "assets", "hosting", "support"] as const)
    if (b[key] !== "unknown") {
      const opts = briefOptions[key] as Record<
        string,
        readonly [string, string, string]
      >;
      rows.push([bLabel(key), local(opts[b[key]]!, lang)]);
    }
  if (b.languages.length)
    rows.push([
      bLabel("languages"),
      b.languages
        .map((x) =>
          local(
            briefOptions.languages[x as keyof typeof briefOptions.languages],
            lang,
          ),
        )
        .join(", "),
    ]);
  if (b.receipt) rows.push([bLabel("receipt"), t("yes")]);
  return rows;
}
function renderDialog() {
  destroyWidget();
  const service = services.find((s) => s.id === order.service)!;
  const title = done
    ? t(config.mode === "demo" ? "demoSuccess" : "success")
    : ([t("details"), t("termsTitle"), t("review")][step] ?? t("order"));
  $("#dialogContent").innerHTML =
    `<div class="dialog-head"><h3 id="dialogTitle" tabindex="-1">${escape(title)}</h3></div><div class="notice demo-notice" role="status">${config.mode === "demo" ? text("demo") : configLoaded && config.mode === "disabled" ? text("unavailable") : ""}</div>${done ? `<div class="done" role="status"><span class="done-icon">${icon("check")}</span>${config.mode === "live" ? `<p>${text("successDesc")}</p>` : ""}<div class="receipt-id"><small>${text("orderId")}</small><code>${escape(submittedId)}</code></div><button class="button" data-close>${text("newRequest")}</button></div>` : `<div class="progress">${[t("details"), t("terms"), t("review")].map((label, i) => `<span ${i === step ? 'aria-current="step"' : ""} class="${i <= step ? "current" : ""}">${i + 1}. ${escape(label)}</span>`).join("")}</div><div class="selected"><div><small>${text("selected")}</small><strong>${escape(local(service.name, lang))}</strong></div><strong>${escape(price(service))}</strong></div>${step === 0 ? `<form id="detailsForm"><p class="field-hint">${text("requiredHint")}</p><label>${text("selected")}<select name="service">${services.map((s) => option(s.id, local(s.name, lang), order.service)).join("")}</select></label><label>${text("name")} *<input name="name" required minlength="2" maxlength="100" value="${escape(order.name)}" autocomplete="name"></label><div class="form-grid"><label>${text("channel")}<select name="channel">${["email", "whatsapp", "telegram"].map((v) => option(v, ({ email: "Email", whatsapp: "WhatsApp", telegram: "Telegram" } as Record<string, string>)[v]!, order.channel)).join("")}</select></label><label>${text("contact")} *<input name="contact" required maxlength="160" value="${escape(order.contact)}" placeholder="${order.channel === "email" ? "name@example.com" : order.channel === "whatsapp" ? "+994…" : "@username"}"></label></div><label>${escape(bLabel("goal"))} *<textarea name="description" required minlength="15" maxlength="2000" rows="5" placeholder="${text("descPlaceholder")}">${escape(order.description)}</textarea></label><small class="muted">${text("noSensitive")}</small>${briefHtml()}<div class="form-grid"><label>${text("budget")}<select name="budget">${budgets.map((v) => option(v, v === "unknown" ? t("unknown") : v + " AZN", order.budget)).join("")}</select></label><label>${text("deadline")}<select name="deadline">${deadlines.map((v) => option(v, t(v === "month" ? "monthDeadline" : (v as "flexible" | "urgent" | "week")), order.deadline)).join("")}</select></label></div><label class="check"><input type="checkbox" name="source" ${order.source ? "checked" : ""}>${text("source")}</label><label class="check brief-receipt" id="briefReceiptWrap" ${order.channel === "email" ? "" : "hidden"}><input type="checkbox" name="briefReceipt" ${order.brief?.receipt ? "checked" : ""}>${escape(bLabel("receipt"))}</label><button class="button full" type="submit">${text("next")} ${icon("arrow")}</button></form>` : step === 1 ? `${payment()}<details class="dialog-terms"><summary>${text("termsTitle")}</summary><div>${termsHtml()}</div></details><label class="check"><input id="accept" type="checkbox" ${accepted ? "checked" : ""}>${text("accept")}</label><div class="dialog-actions"><button class="button secondary" data-back>${text("back")}</button><button class="button" id="review" ${accepted ? "" : "disabled"}>${text("review")} ${icon("arrow")}</button></div>` : `<div class="review">${[[t("name"), order.name], [t("channel"), { email: "Email", whatsapp: "WhatsApp", telegram: "Telegram" }[order.channel]], [t("contact"), order.contact], [t("budget"), order.budget === "unknown" ? t("unknown") : order.budget + " AZN"], [t("deadline"), t(order.deadline === "month" ? "monthDeadline" : (order.deadline as "flexible" | "urgent" | "week"))], [t("source"), t(order.source ? "yes" : "no")], [bLabel("goal"), order.description], ...briefReview()].map(([k, v]) => `<div><small>${escape(k)}</small><span>${escape(v)}</span></div>`).join("")}</div><div class="notice">${text("noPay")} · ${text("free")}</div>${config.mode === "live" ? `<div id="order-turnstile-widget"></div><p id="securityStatus" class="notice" role="status" aria-live="polite"></p><button type="button" id="securityRetry" class="button secondary" hidden></button>` : config.mode === "disabled" ? `<div class="notice">${text("unavailable")}</div>` : ""}<div class="dialog-actions"><button class="button secondary" data-back ${busy ? "disabled" : ""}>${text("back")}</button><button class="button" id="send" ${busy || config.mode !== "demo" ? "disabled" : ""}>${busy ? text("sending") : text("send")} ${icon("arrow")}</button></div>`}<p class="error" role="alert" tabindex="-1" id="error">${escape(error)}</p>`}`;
  if (!done && step === 0) {
    const f = $<HTMLFormElement>("#detailsForm");
    const capture = () => {
      const d = new FormData(f);
      order = {
        ...order,
        service: String(d.get("service")),
        name: String(d.get("name") ?? ""),
        channel: String(d.get("channel")) as Order["channel"],
        contact: String(d.get("contact") ?? ""),
        description: String(d.get("description") ?? ""),
        budget: String(d.get("budget")),
        deadline: String(d.get("deadline")),
        source: d.has("source"),
        brief: readBrief(d, String(d.get("service")), String(d.get("channel"))),
      };
      const receipt = f.elements.namedItem("briefReceipt") as HTMLInputElement;
      receipt.disabled = order.channel !== "email";
      if (receipt.disabled) receipt.checked = false;
      $("#briefReceiptWrap").hidden = receipt.disabled;
      const c = f.elements.namedItem("contact") as HTMLInputElement;
      c.placeholder =
        order.channel === "email"
          ? "name@example.com"
          : order.channel === "whatsapp"
            ? "+994…"
            : "@username";
      c.type =
        order.channel === "email"
          ? "email"
          : order.channel === "whatsapp"
            ? "tel"
            : "text";
      c.autocomplete =
        order.channel === "email"
          ? "email"
          : order.channel === "whatsapp"
            ? "tel"
            : "off";
      c.setCustomValidity("");
    };
    capture();
    f.addEventListener("input", capture);
    f.addEventListener("change", (e) => {
      capture();
      if ((e.target as HTMLElement).getAttribute("name") === "service") {
        $("#briefFeatures").innerHTML = briefChoices(
          order.service,
          order.brief?.features ?? [],
        );
        const s = services.find((v) => v.id === order.service)!;
        const selected = $(".selected");
        selected.innerHTML = `<div><small>${text("selected")}</small><strong>${escape(local(s.name, lang))}</strong></div><strong>${escape(price(s))}</strong>`;
      }
    });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      capture();
      if (!validateOrder({ ...order, lang })) {
        const probe = validateOrder({
          ...order,
          brief: undefined,
          lang,
          name: "Test",
          description: "Test description for validation",
        });
        if (!probe) {
          const c = f.elements.namedItem("contact") as HTMLInputElement;
          c.setCustomValidity(t("invalidContact"));
          c.reportValidity();
        } else {
          setError(t("invalid"));
          $("#error").focus();
        }
        return;
      }
      step = 1;
      error = "";
      renderDialog();
      $("#dialogTitle").focus();
    });
  }
  if (!done && step === 1) {
    $<HTMLInputElement>("#accept").addEventListener("change", (e) => {
      accepted = (e.target as HTMLInputElement).checked;
      $<HTMLButtonElement>("#review").disabled = !accepted;
    });
    $("#review").addEventListener("click", () => {
      if (!accepted) return;
      step = 2;
      error = "";
      renderDialog();
      $("#dialogTitle").focus();
    });
  }
  if (!done && step === 2) {
    $("#send").addEventListener("click", submit);
    if (config.mode === "live") void mountWidget();
  }
}
function setError(s: string) {
  error = s;
  const el = document.querySelector<HTMLElement>("#error");
  if (el) {
    el.textContent = s;
    el.focus();
  }
}
// Turnstile is loaded lazily, with one shared readiness promise.
// Each form render owns a generation: callbacks from removed widgets are ignored.
type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  remove: (id: string) => void;
  reset: (id: string) => void;
  isExpired?: (id: string) => boolean;
};
const win = window as Window & {
  turnstile?: unknown;
  onOrderTurnstileLoad?: () => void;
};
// Named DOM properties can appear on window; verify the actual API shape.
function getTurnstile(): Turnstile | undefined {
  const api = win.turnstile as Partial<Turnstile> | undefined;
  return api &&
    typeof api.render === "function" &&
    typeof api.remove === "function" &&
    typeof api.reset === "function"
    ? (api as Turnstile)
    : undefined;
}
let scriptPromise: Promise<Turnstile> | undefined;
let widgetGeneration = 0;
let securityTimer: ReturnType<typeof setTimeout> | undefined;
let widgetSizeObserver: ResizeObserver | undefined;
let tokenExpiresAt = 0;
const securityCopy = {
  loading: [
    "Təhlükəsizlik yoxlaması yüklənir…",
    "Loading security verification…",
    "Güvenlik doğrulaması yükleniyor…",
  ],
  checking: [
    "Təhlükəsizlik yoxlamasını tamamlayın.",
    "Complete the security verification.",
    "Güvenlik doğrulamasını tamamlayın.",
  ],
  verified: [
    "Təhlükəsizlik yoxlaması tamamlandı.",
    "Security verification completed.",
    "Güvenlik doğrulaması tamamlandı.",
  ],
  retrying: [
    "Yoxlama yenilənir…",
    "Refreshing verification…",
    "Doğrulama yenileniyor…",
  ],
  failed: [
    "Təhlükəsizlik yoxlaması alınmadı. Yenidən cəhd edin.",
    "Security verification failed. Please retry.",
    "Güvenlik doğrulaması başarısız oldu. Tekrar deneyin.",
  ],
  unavailable: [
    "Təhlükəsizlik xidməti yüklənmədi. Bağlantınızı yoxlayın və yenidən cəhd edin.",
    "Security service could not load. Check your connection and retry.",
    "Güvenlik hizmeti yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.",
  ],
  retry: ["Yoxlamanı yenilə", "Retry verification", "Doğrulamayı yenile"],
  config: [
    "Təhlükəsizlik xidməti düzgün konfiqurasiya edilməyib. Birbaşa əlaqə saxlayın.",
    "Security service is not configured correctly. Please contact me directly.",
    "Güvenlik hizmeti doğru yapılandırılmamış. Doğrudan iletişime geçin.",
  ],
} satisfies Record<string, [string, string, string]>;
function clearSecurityTimer() {
  if (securityTimer !== undefined) {
    clearTimeout(securityTimer);
    securityTimer = undefined;
  }
}
function setSecurityStatus(
  key: keyof typeof securityCopy,
  retry = false,
  code?: string,
) {
  const status = document.querySelector<HTMLElement>("#securityStatus");
  if (status) {
    status.dataset.state = key;
    status.textContent = local(securityCopy[key], lang) + (code ? " (" + code + ")" : "");
  }
  const retryButton =
    document.querySelector<HTMLButtonElement>("#securityRetry");
  if (retryButton) {
    retryButton.textContent = local(securityCopy.retry, lang);
    retryButton.hidden = !retry;
    retryButton.disabled = busy;
  }
  const send = document.querySelector<HTMLButtonElement>("#send");
  if (send)
    send.disabled =
      busy || config.mode === "disabled" || (config.mode === "live" && !token);
}
function clearToken() {
  token = "";
  tokenExpiresAt = 0;
}
function destroyWidget() {
  ++widgetGeneration;
  clearSecurityTimer();
  clearToken();
  widgetSizeObserver?.disconnect();
  widgetSizeObserver = undefined;
  const old = widget;
  widget = undefined;
  if (old !== undefined) {
    try {
      getTurnstile()?.remove(old);
    } catch (err) {
      console.warn("[Turnstile] Widget cleanup failed", err);
    }
  }
}
// Use Cloudflare's explicit onload callback as the only readiness signal.
// An async script may expose a partial API before initialization completes.
let initializedTurnstile: Turnstile | undefined;
function loadTurnstile(): Promise<Turnstile> {
  if (initializedTurnstile) return Promise.resolve(initializedTurnstile);
  if (scriptPromise) return scriptPromise;
  const promise = new Promise<Turnstile>((resolve, reject) => {
    let settled = false;
    const script = document.createElement("script");
    const timeout = setTimeout(
      () => fail(new Error("Turnstile initialization timed out")),
      15000,
    );
    function fail(err: Error) {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      script.onerror = null;
      script.remove();
      reject(err);
    }
    // Register before inserting the script. Keep the callback defined even after
    // timeout/success so a late Cloudflare callback never encounters undefined.
    win.onOrderTurnstileLoad = () => {
      const api = getTurnstile();
      if (!api) {
        fail(new Error("Turnstile API unavailable after Cloudflare callback"));
        return;
      }
      initializedTurnstile = api;
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      script.onerror = null;
      resolve(api);
    };
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onOrderTurnstileLoad";
    script.async = true;
    // Native script.onload is not the Cloudflare API readiness notification.
    // Do not call turnstile.ready() with async/defer loading.
    script.onerror = () =>
      fail(new Error("Turnstile script blocked or unavailable"));
    try {
      document.head.append(script);
    } catch (err) {
      fail(
        err instanceof Error
          ? err
          : new Error("Turnstile script insertion failed"),
      );
    }
  });
  scriptPromise = promise;
  void promise.catch(() => {
    if (scriptPromise === promise) scriptPromise = undefined;
  });
  return promise;
}
async function mountWidget() {
  destroyWidget();
  const generation = widgetGeneration;
  const el = document.querySelector<HTMLElement>("#order-turnstile-widget");
  if (!el || step !== 2 || done || config.mode !== "live") return;
  const active = () =>
    generation === widgetGeneration &&
    el.isConnected &&
    step === 2 &&
    !done &&
    config.mode === "live";
  const retryButton =
    document.querySelector<HTMLButtonElement>("#securityRetry");
  if (retryButton)
    retryButton.onclick = () => {
      if (!busy && active()) void mountWidget();
    };
  const compact = matchMedia("(max-width: 560px)").matches || el.clientWidth < 300;
  el.toggleAttribute("data-compact", compact);
  setSecurityStatus("loading");
  const siteKey = config.siteKey?.trim();
  if (!siteKey) {
    console.error("[Turnstile] Missing site key");
    setSecurityStatus("config");
    return;
  }
  let attemptErrors = 0;
  const pending = () => {
    if (!active() || busy) return;
    clearSecurityTimer();
    securityTimer = setTimeout(() => {
      if (!active() || busy || token) return;
      console.warn("[Turnstile] No token received within 30 seconds");
      setSecurityStatus("failed", true);
    }, 30000);
  };
  try {
    const api = await loadTurnstile();
    if (!active()) return;
    setSecurityStatus("checking");
    pending();
    widget = api.render(el, {
      sitekey: siteKey,
      action: "order",
      theme: "auto",
      size: compact ? "compact" : "flexible",
      appearance: "always",
      retry: "auto",
      "retry-interval": 8000,
      "refresh-expired": "auto",
      "refresh-timeout": "auto",
      callback: (value: string) => {
        if (!active() || busy) return;
        if (typeof value !== "string" || !value || value.length > 2048) {
          clearToken();
          clearSecurityTimer();
          setSecurityStatus("failed", true);
          return;
        }
        token = value;
        tokenExpiresAt = Date.now() + 300000;
        attemptErrors = 0;
        clearSecurityTimer();
        setSecurityStatus("verified");
      },
      "expired-callback": () => {
        if (!active() || busy) return;
        clearToken();
        setSecurityStatus("retrying", true);
        pending();
      },
      "timeout-callback": () => {
        if (!active() || busy) return;
        clearToken();
        setSecurityStatus("retrying", true);
        pending();
      },
      "error-callback": (raw: unknown) => {
        if (!active() || busy) return;
        clearToken();
        clearSecurityTimer();
        attemptErrors++;
        const code =
          String(raw ?? "unknown")
            .replace(/[^a-zA-Z0-9_-]/g, "")
            .slice(0, 24) || "unknown";
        console.error("[Turnstile] Challenge error:", code);
        const permanent = [
          "110100",
          "110110",
          "110200",
          "400020",
          "400070",
        ].includes(code);
        setSecurityStatus(permanent ? "config" : "failed", true, code);
        if (!permanent && attemptErrors < 3) pending();
        // Falsy return allows Cloudflare's documented automatic retry.
      },
      "unsupported-callback": () => {
        if (!active() || busy) return;
        clearToken();
        clearSecurityTimer();
        setSecurityStatus("failed", true);
        console.warn("[Turnstile] Unsupported browser");
      },
    });
    if (!compact && "ResizeObserver" in window) {
      widgetSizeObserver = new ResizeObserver(() => {
        if (active() && !busy && el.clientWidth < 300) void mountWidget();
      });
      widgetSizeObserver.observe(el);
    }
  } catch (err) {
    if (!active()) return;
    clearToken();
    clearSecurityTimer();
    console.error("[Turnstile] Initialization failed:", err);
    setSecurityStatus("unavailable", true);
  }
}
async function submit() {
  if (busy || !accepted || config.mode === "disabled") return;
  const valid = validateOrder({ ...order, lang });
  if (!valid) {
    setError(t("invalid"));
    return;
  }
  if (config.mode === "live" && (!token || Date.now() >= tokenExpiresAt)) {
    clearToken();
    setError(t("verify"));
    void mountWidget();
    return;
  }
  const requestToken = token;
  busy = true;
  clearSecurityTimer();
  const retryButton =
    document.querySelector<HTMLButtonElement>("#securityRetry");
  if (retryButton) retryButton.disabled = true;
  error = "";
  $<HTMLSelectElement>("#language").disabled = true;
  const send = $<HTMLButtonElement>("#send");
  send.disabled = true;
  send.textContent = t("sending");
  send.setAttribute("aria-busy", "true");
  document
    .querySelectorAll<HTMLButtonElement>("[data-back],[data-close]")
    .forEach((b) => (b.disabled = true));
  try {
    const r = await fetch("/api/order", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ order: valid, token: requestToken }),
      signal: AbortSignal.timeout(45000),
    });
    const result = (await r.json()) as {
      ok?: boolean;
      id?: string;
      demo?: boolean;
    };
    if (!r.ok) console.warn("[Orders] Request failed:", r.status);
    if (
      !r.ok ||
      !result.ok ||
      !result.id ||
      result.id !== valid.id ||
      result.demo !== (config.mode === "demo")
    )
      throw new Error("submit");
    submittedId = result.id;
    done = true;
  } catch {
    error = t("error");
  } finally {
    busy = false;
    $<HTMLSelectElement>("#language").disabled = false;
    renderDialog();
    if (done) $("#dialogTitle").focus();
    else $("#error").focus();
  }
}
document.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("button");
  if (!el) return;
  if (el.dataset.order) showOrder(el.dataset.order);
  if (el.dataset.category) {
    category = el.dataset.category as Category | "all";
    renderCatalog();
    $(`#filters [data-category="${category}"]`).focus({ preventScroll: true });
  }
  if (el.id === "expand") {
    expanded = !expanded;
    renderCatalog();
    if (expanded) $(".service:nth-child(7) button").focus();
    else $("#expand").focus();
  }
  if (el.hasAttribute("data-close") && !busy) {
    order = newOrder();
    done = false;
    step = 0;
    accepted = false;
    error = "";
    renderDialog();
    $("#dialogTitle").focus();
  }
  if (el.hasAttribute("data-back") && !busy) {
    step = Math.max(0, step - 1);
    error = "";
    renderDialog();
    $("#dialogTitle").focus();
  }
});
render();
void fetch("/api/config", { cache: "no-store" })
  .then((r) => (r.ok ? r.json() : null))
  .then((v) => {
    configLoaded = true;
    if (v && ["live", "demo", "disabled"].includes(v.mode)) config = v;
    if (step === 2 && !busy) renderDialog();
    else $(".demo-notice").textContent = config.mode === "demo" ? t("demo") : config.mode === "disabled" ? t("unavailable") : "";
  })
  .catch(() => {
    configLoaded = true;
    const notice = document.querySelector<HTMLElement>(".demo-notice");
    if (notice) notice.textContent = t("unavailable");
  });
