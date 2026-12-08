// Deploy as Web app (Execute as me, Anyone). All secrets belong in Script Properties.
const HEADERS = [
  "ID",
  "Created UTC",
  "Service",
  "Name",
  "Channel",
  "Contact",
  "Description",
  "Budget AZN",
  "Deadline",
  "Source code",
  "Terms version",
  "Language",
  "UTM source",
  "Status",
  "Email status",
  "Telegram status",
  "Email attempts",
  "Telegram attempts",
  "Project brief JSON",
  "Customer receipt status",
];
const SERVICES = [
  "landing",
  "portfolio",
  "corporate",
  "ecommerce",
  "fullstack",
  "admin",
  "crm",
  "erp",
  "api",
  "telegram",
  "discord",
  "extension",
  "chatbot",
  "automation",
  "realtime",
  "stream",
  "browsergame",
  "3d",
  "payment",
  "database",
  "redesign",
  "bugfix",
  "performance",
  "deployment",
  "maintenance",
  "custom",
];
function cfg() {
  return PropertiesService.getScriptProperties();
}
function sheet() {
  const id = cfg().getProperty("SPREADSHEET_ID");
  if (!id) throw Error("Spreadsheet is not configured");
  const doc = SpreadsheetApp.openById(id);
  let s = doc.getSheetByName("Orders");
  if (!s) {
    s = doc.insertSheet("Orders");
  }
  if (s.getLastRow() === 0) {
    s.appendRow(HEADERS);
    s.setFrozenRows(1);
    s.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  }
  ensureBriefColumns(s);
  return s;
}
// Add only new columns; refuse to overwrite unrelated existing headers.
function ensureBriefColumns(s) {
  const width = HEADERS.length;
  if (s.getMaxColumns() < width)
    s.insertColumnsAfter(s.getMaxColumns(), width - s.getMaxColumns());
  const actual = s.getRange(1, 1, 1, width).getDisplayValues()[0];
  for (let i = 0; i < 18; i++)
    if (actual[i] !== HEADERS[i]) throw Error("HEADERS_MISMATCH");
  for (let i = 18; i < width; i++)
    if (actual[i] && actual[i] !== HEADERS[i])
      throw Error("BRIEF_COLUMN_CONFLICT");
  for (let i = 18; i < width; i++)
    if (!actual[i]) {
      if (
        s.getLastRow() > 1 &&
        s
          .getRange(2, i + 1, s.getLastRow() - 1, 1)
          .getDisplayValues()
          .some((row) => row[0] !== "")
      )
        throw Error("BRIEF_COLUMN_DATA_CONFLICT");
      s.getRange(1, i + 1)
        .setValue(HEADERS[i])
        .setFontWeight("bold");
    }
}
function migrateOrderBrief() {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    sheet();
    SpreadsheetApp.flush();
    console.log("[Orders] BRIEF_SCHEMA_OK");
  } finally {
    lock.releaseLock();
  }
}
function output(v) {
  return ContentService.createTextOutput(JSON.stringify(v)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
function equal(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length)
    return false;
  let n = 0;
  for (let i = 0; i < a.length; i++) n |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return n === 0;
}
// Prefix user-provided strings to prevent spreadsheet formula injection.
function safe(v) {
  return "'" + String(v);
}

const BRIEF_FEATURES = {
  landing: ["contact", "whatsapp", "seo", "analytics", "motion", "3d"],
  portfolio: ["gallery", "motion", "admin", "contact", "seo", "3d"],
  corporate: [
    "pages",
    "catalog",
    "admin",
    "blog",
    "contact",
    "seo",
    "analytics",
  ],
  ecommerce: [
    "catalog",
    "cart",
    "payment",
    "accounts",
    "stock",
    "delivery",
    "discount",
    "admin",
    "search",
  ],
  fullstack: [
    "accounts",
    "roles",
    "reports",
    "data",
    "api",
    "integrations",
    "notify",
    "payment",
  ],
  admin: ["roles", "reports", "search", "import", "audit", "notify", "data"],
  crm: [
    "clients",
    "roles",
    "reports",
    "notify",
    "import",
    "audit",
    "integrations",
  ],
  erp: [
    "stock",
    "clients",
    "roles",
    "reports",
    "import",
    "audit",
    "integrations",
    "automation",
  ],
  api: [
    "accounts",
    "roles",
    "data",
    "integrations",
    "docs",
    "security",
    "deploy",
  ],
  telegram: [
    "automation",
    "notify",
    "accounts",
    "payment",
    "data",
    "integrations",
    "admin",
    "ai",
  ],
  discord: ["automation", "notify", "roles", "data", "integrations", "admin"],
  extension: [
    "browser",
    "automation",
    "accounts",
    "data",
    "integrations",
    "payment",
  ],
  chatbot: ["ai", "knowledge", "handoff", "chat", "integrations", "analytics"],
  automation: [
    "automation",
    "integrations",
    "import",
    "notify",
    "reports",
    "data",
  ],
  realtime: ["chat", "accounts", "notify", "files", "roles", "data"],
  stream: ["obs", "gifts", "game", "scores", "multiplayer", "admin"],
  browsergame: [
    "game",
    "scores",
    "multiplayer",
    "accounts",
    "payment",
    "motion",
  ],
  "3d": ["3d", "motion", "gallery", "responsive", "performance", "contact"],
  payment: [
    "payment",
    "accounts",
    "notify",
    "reports",
    "integrations",
    "security",
  ],
  database: ["data", "migration", "backup", "security", "performance", "docs"],
  redesign: ["responsive", "motion", "seo", "contact", "performance", "admin"],
  bugfix: ["fix", "security", "performance", "integrations", "docs"],
  performance: ["performance", "responsive", "monitor", "data", "seo"],
  deployment: ["deploy", "security", "backup", "monitor", "docs", "migration"],
  maintenance: [
    "monitor",
    "backup",
    "security",
    "fix",
    "performance",
    "deploy",
  ],
  custom: [
    "accounts",
    "admin",
    "api",
    "data",
    "integrations",
    "ai",
    "chat",
    "automation",
    "payment",
    "deploy",
  ],
};
const BRIEF_FEATURE_LABELS = {
  contact: "Əlaqə forması",
  whatsapp: "WhatsApp əlaqəsi",
  seo: "Axtarış sistemləri üçün optimizasiya (SEO)",
  analytics: "Ziyarətçi analitikası",
  motion: "Animasiya və keçidlər",
  "3d": "3D interaktiv elementlər",
  gallery: "Şəkil və video qalereyası",
  admin: "Məzmun idarəetmə paneli",
  blog: "Bloq və xəbər bölməsi",
  pages: "Çoxsaylı səhifələr",
  catalog: "Məhsul / xidmət kataloqu",
  cart: "Səbət və sifarişlər",
  payment: "Onlayn ödəniş",
  accounts: "İstifadəçi hesabları",
  stock: "Anbar və stok nəzarəti",
  delivery: "Çatdırılma idarəetməsi",
  discount: "Endirimlər və kuponlar",
  roles: "Rol və giriş icazələri",
  reports: "Hesabat və statistika",
  clients: "Müştəri və müraciət idarəetməsi",
  notify: "Avtomatik bildirişlər",
  integrations: "Digər sistemlərlə inteqrasiya",
  import: "Excel / məlumat idxalı və ixracı",
  audit: "Əməliyyat tarixçəsi",
  ai: "Süni intellekt funksiyaları",
  chat: "Canlı mesajlaşma",
  files: "Fayl və media idarəetməsi",
  automation: "Təkrarlanan işlərin avtomatlaşdırılması",
  api: "API hazırlanması / inteqrasiyası",
  data: "Məlumatların saxlanılması",
  docs: "Texniki sənədləşdirmə",
  security: "Təhlükəsizlik təkmilləşdirməsi",
  performance: "Sürət və performans",
  backup: "Backup və bərpa",
  deploy: "Yayımlama və konfiqurasiya",
  monitor: "Monitorinq və xəta izləmə",
  responsive: "Mobil uyğunluq",
  game: "Oyun mexanikası və səviyyələr",
  scores: "Xal və liderlər cədvəli",
  multiplayer: "Çoxoyunçulu rejim",
  obs: "OBS və yayım inteqrasiyası",
  gifts: "Hədiyyə və canlı chat hadisələri",
  browser: "Brauzer əməliyyatları",
  search: "Axtarış və filtrlər",
  migration: "Mövcud məlumatların köçürülməsi",
  fix: "Mövcud xətaların düzəldilməsi",
  knowledge: "Məlumat bazasından cavablar",
  handoff: "Operatora yönləndirmə",
};
const BRIEF_OPTIONS = {
  design: {
    unknown: "Müzakirə olunacaq",
    developer: "Fərdi dizayn hazırlansın",
    ready: "Hazır dizayn var",
    redesign: "Mövcud dizayn yenilənsin",
  },
  assets: {
    unknown: "Müzakirə olunacaq",
    ready: "Hamısı hazırdır",
    partial: "Bir hissəsi hazırdır",
    none: "Hazır deyil",
  },
  hosting: {
    unknown: "Müzakirə olunacaq",
    ready: "Mövcuddur",
    need: "Alınması və quraşdırılması lazımdır",
    code: "Yalnız mənbə kodları",
  },
  support: {
    unknown: "Müzakirə olunacaq",
    monthly: "Aylıq texniki dəstək",
    none: "Davamlı dəstək lazım deyil",
  },
  languages: {
    az: "Azərbaycan dili",
    en: "İngilis dili",
    tr: "Türk dili",
    ru: "Rus dili",
    other: "Digər",
  },
};
const SERVICE_LABELS = {
  landing: "Landing Page",
  portfolio: "Portfolio saytı",
  corporate: "Biznes saytı",
  ecommerce: "Onlayn mağaza",
  fullstack: "Full Stack tətbiq",
  admin: "Admin panel",
  crm: "CRM sistemi",
  erp: "ERP sistemi",
  api: "Backend & API",
  telegram: "Telegram bot",
  discord: "Discord bot",
  extension: "Chrome əlavəsi",
  chatbot: "AI chatbot",
  automation: "AI avtomatlaşdırma",
  realtime: "Real-time chat",
  stream: "Yayım oyunları",
  browsergame: "Brauzer oyunları",
  "3d": "3D veb sayt",
  payment: "Ödəniş inteqrasiyası",
  database: "Database dizaynı",
  redesign: "Saytın yenilənməsi",
  bugfix: "Bug fix",
  performance: "Performans optimizasiyası",
  deployment: "Docker & deployment",
  maintenance: "Aylıq texniki dəstək",
  custom: "Xüsusi layihə",
};
function validBrief(b, service, channel) {
  if (b === undefined) return true;
  if (!b || typeof b !== "object" || Array.isArray(b)) return false;
  for (const [key, max] of Object.entries({
    business: 120,
    audience: 120,
    references: 400,
    extra: 400,
  }))
    if (typeof b[key] !== "string" || b[key].length > max) return false;
  for (const key of ["design", "assets", "hosting", "support"])
    if (
      typeof b[key] !== "string" ||
      !Object.prototype.hasOwnProperty.call(BRIEF_OPTIONS[key], b[key])
    )
      return false;
  const validList = (list, allowed) =>
    Array.isArray(list) &&
    list.length <= allowed.length &&
    list.every((x) => typeof x === "string" && allowed.includes(x)) &&
    new Set(list).size === list.length;
  if (
    !validList(b.features, BRIEF_FEATURES[service] || []) ||
    !validList(b.languages, Object.keys(BRIEF_OPTIONS.languages)) ||
    typeof b.receipt !== "boolean" ||
    (b.receipt && channel !== "email")
  )
    return false;
  return Utilities.newBlob(JSON.stringify(b)).getBytes().length <= 4200;
}
function valid(o) {
  return (
    o &&
    typeof o === "object" &&
    typeof o.id === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      o.id,
    ) &&
    SERVICES.includes(o.service) &&
    typeof o.name === "string" &&
    o.name.length >= 2 &&
    o.name.length <= 100 &&
    typeof o.contact === "string" &&
    o.contact.length >= 3 &&
    o.contact.length <= 160 &&
    ["email", "whatsapp", "telegram"].includes(o.channel) &&
    typeof o.description === "string" &&
    o.description.length >= 15 &&
    o.description.length <= 2000 &&
    [
      "unknown",
      "100-300",
      "300-500",
      "500-1000",
      "1000-2000",
      "2000+",
    ].includes(o.budget) &&
    ["flexible", "urgent", "week", "month"].includes(o.deadline) &&
    typeof o.source === "boolean" &&
    o.accepted === true &&
    o.termsVersion === "2026-12-05-v1" &&
    ["az", "en", "tr"].includes(o.lang) &&
    typeof o.utm === "string" &&
    o.utm.length <= 200 &&
    validBrief(o.brief, o.service, o.channel)
  );
}
// Log fixed diagnostic codes only; never log secrets, request bodies or client data.
function rejectOrder(code) {
  console.warn("[Orders] " + code);
  return output({ ok: false });
}
function doPost(e) {
  let lock;
  let stage = "REQUEST";
  try {
    const raw = e && e.postData && e.postData.contents;
    if (!raw || raw.length > 16000) return rejectOrder("INVALID_BODY");
    let p;
    try {
      p = JSON.parse(raw);
    } catch (err) {
      return rejectOrder("INVALID_JSON");
    }
    if (!p || typeof p !== "object") return rejectOrder("INVALID_PAYLOAD");
    stage = "AUTH";
    const c = cfg();
    const secret = c.getProperty("SHARED_SECRET");
    if (!secret || secret.length < 32)
      return rejectOrder("SECRET_NOT_CONFIGURED");
    if (!equal(p.secret, secret)) return rejectOrder("SECRET_MISMATCH");
    stage = "VALIDATION";
    if (!valid(p.order)) return rejectOrder("ORDER_VALIDATION_FAILED");
    const o = p.order;
    stage = "LOCK";
    lock = LockService.getScriptLock();
    if (!lock.tryLock(8000)) return rejectOrder("LOCK_TIMEOUT");
    stage = "SHEET_OPEN";
    const s = sheet();
    stage = "DUPLICATE_CHECK";
    const existing =
      s.getLastRow() > 1
        ? s
            .getRange(2, 1, s.getLastRow() - 1, 1)
            .createTextFinder(o.id)
            .matchEntireCell(true)
            .findNext()
        : null;
    if (existing) {
      console.log("[Orders] ALREADY_STORED");
      return output({ ok: true, id: o.id });
    }
    stage = "SHEET_WRITE";
    s.appendRow([
      o.id,
      new Date(),
      o.service,
      safe(o.name),
      o.channel,
      safe(o.contact),
      safe(o.description),
      o.budget,
      o.deadline,
      o.source ? "yes" : "no",
      o.termsVersion,
      o.lang,
      safe(o.utm),
      "NEW",
      c.getProperty("OWNER_EMAIL") ? "PENDING" : "DISABLED",
      c.getProperty("TELEGRAM_BOT_TOKEN") && c.getProperty("TELEGRAM_CHAT_ID")
        ? "PENDING"
        : "DISABLED",
      0,
      0,
      o.brief ? safe(JSON.stringify(o.brief)) : "",
      o.brief &&
      o.brief.receipt &&
      receiptAddress(o.contact) &&
      c.getProperty("CUSTOMER_RECEIPTS_DISABLED") !== "true"
        ? "PENDING"
        : "DISABLED",
    ]);
    stage = "SHEET_FLUSH";
    SpreadsheetApp.flush();
    console.log("[Orders] STORED");
    return output({ ok: true, id: o.id });
  } catch (err) {
    console.error("[Orders] FAILED_AT_" + stage);
    return output({ ok: false });
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}
// Manual read-only diagnostic. Does not create orders or send notifications.
function checkOrderStorage() {
  const c = cfg();
  const secret = c.getProperty("SHARED_SECRET");
  if (!secret || secret.length < 32) throw Error("SECRET_NOT_CONFIGURED");
  const id = c.getProperty("SPREADSHEET_ID");
  if (!id) throw Error("SPREADSHEET_ID_MISSING");
  const s = SpreadsheetApp.openById(id).getSheetByName("Orders");
  if (!s) throw Error("ORDERS_SHEET_MISSING");
  const actual = s.getRange(1, 1, 1, HEADERS.length).getDisplayValues()[0];
  if (HEADERS.some((h, i) => actual[i] !== h)) throw Error("HEADERS_MISMATCH");
  console.log(
    "[Orders] STORAGE_OK; existing orders: " + Math.max(0, s.getLastRow() - 1),
  );
}
// Run once manually after setting Script Properties. Installs one recurring trigger.
function setup() {
  const c = cfg();
  if (
    !c.getProperty("SPREADSHEET_ID") ||
    !(c.getProperty("SHARED_SECRET") || "").length ||
    c.getProperty("SHARED_SECRET").length < 32
  )
    throw Error("Set SPREADSHEET_ID and a 32+ character SHARED_SECRET");
  if (
    !c.getProperty("OWNER_EMAIL") &&
    !(c.getProperty("TELEGRAM_BOT_TOKEN") && c.getProperty("TELEGRAM_CHAT_ID"))
  )
    throw Error("Configure at least one notification channel");
  sheet();
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === "notifyPending")
    .forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("notifyPending").timeBased().everyMinutes(1).create();
}
// Owner notification: translate machine codes, never interpolate raw HTML.
function htmlEscape(v) {
  return String(v == null ? "" : v).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function receiptAddress(v) {
  return (
    typeof v === "string" &&
    v.length <= 160 &&
    /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(
      v,
    )
  );
}
function readBrief(r) {
  try {
    const b = JSON.parse(String(r[18] || "").replace(/^'/, ""));
    return validBrief(b, r[2], r[4]) ? b : null;
  } catch {
    return null;
  }
}
function orderSections(r) {
  const b = readBrief(r),
    unknown = "Müzakirə olunacaq",
    channel =
      { email: "Email", whatsapp: "WhatsApp", telegram: "Telegram" }[r[4]] ||
      r[4];
  const val = (x) => x || unknown;
  const sections = [
    [
      "Müştəri məlumatları",
      [
        ["Ad / şirkət", r[3]],
        ["Əlaqə üsulu", channel],
        ["Əlaqə məlumatı", r[5]],
        ["Fəaliyyət sahəsi", val(b && b.business)],
        ["Hədəf auditoriya", val(b && b.audience)],
      ],
    ],
    [
      "Layihə məlumatları",
      [
        ["Xidmət", SERVICE_LABELS[r[2]] || r[2]],
        ["Büdcə", r[7] === "unknown" ? "Fərdi qiymət təklifi" : r[7] + " AZN"],
        [
          "Təhvil müddəti",
          {
            flexible: "Razılaşma ilə",
            urgent: "Təcili",
            week: "1 həftə",
            month: "1 ay",
          }[r[8]] || r[8],
        ],
        ["Mənbə kodları", r[9] === "yes" ? "Tələb olunur" : "Qeyd edilməyib"],
        [
          "Müraciət dili",
          { az: "Azərbaycan", en: "İngilis", tr: "Türk" }[r[11]] || r[11],
        ],
        ["Mənbə", r[12] === "direct" ? "Birbaşa giriş" : r[12]],
        ["Şərtlər versiyası", r[10]],
        ["Layihənin məqsədi və təsviri", r[6]],
      ],
    ],
  ];
  if (b) {
    sections.push([
      "Funksiyalar və əlavə tələblər",
      [
        [
          "Funksiyalar",
          b.features.map((id) => BRIEF_FEATURE_LABELS[id] || id).join(", ") ||
            unknown,
        ],
        ["Əlavə qeydlər", val(b.extra)],
        ["Nümunə linkləri", val(b.references)],
      ],
    ]);
    sections.push([
      "Dizayn və təhvil",
      [
        ["Dizayn", BRIEF_OPTIONS.design[b.design]],
        ["Materiallar", BRIEF_OPTIONS.assets[b.assets]],
        [
          "Dillər",
          b.languages.map((id) => BRIEF_OPTIONS.languages[id]).join(", ") ||
            unknown,
        ],
        ["Domen və hostinq", BRIEF_OPTIONS.hosting[b.hosting]],
        ["Texniki dəstək", BRIEF_OPTIONS.support[b.support]],
        ["Müştəriyə email təsdiqi", b.receipt ? "İstənilib" : "İstənilməyib"],
      ],
    ]);
  }
  return sections;
}
function message(r) {
  return [
    "Yeni layihə müraciəti",
    "ID: " + r[0],
    ...orderSections(r).map(
      ([title, rows]) =>
        title + "\n" + rows.map(([k, v]) => k + ": " + v).join("\n"),
    ),
    "Ödəniş: 40% ilkin / 60% yekun. Yekun qiymət hələ razılaşdırılmayıb.",
  ].join("\n\n");
}
function contactLink(r) {
  const x = String(r[5] || "").trim();
  if (r[4] === "email" && receiptAddress(x))
    return ["Email ilə əlaqə", "mailto:" + encodeURIComponent(x)];
  if (r[4] === "telegram" && /^@?[a-zA-Z0-9_]{5,32}$/.test(x))
    return ["Telegram ilə əlaqə", "https://t.me/" + x.replace(/^@/, "")];
  if (r[4] === "whatsapp" && /^\+[\d ()-]{7,25}$/.test(x)) {
    const digits = x.replace(/\D/g, "");
    if (digits.length >= 7 && digits.length <= 15)
      return ["WhatsApp ilə əlaqə", "https://wa.me/" + digits];
  }
  return null;
}
const emailBrandLogo =
  '<table role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="#18181B" style="background-color:#18181B;padding:4px 10px">' +
  '<img src="cid:formLogo" width="44" height="44" alt="" style="display:block;border:0">' +
  "</td></tr></table>";
function emailBrandImages() {
  // The package's 64px dark-background symbol is embedded for the standalone Apps Script.
  const png =
    "iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAABmJLR0QA/wD/AP+gvaeTAAAFMElEQVR4nO2Zb4hUVRjGf+/duffu" +
    "uBHllglZiWFqBWVSFGFkBpJpadR+8UNRSYma/0jSNp0UKfuj7bqmZaAkgbqFleuGXwqCrMiysDCKIvxggoorbjN77p2Ztw/bqunO" +
    "7jk7syvR/cF8mLnPc9/nvHPmzLn3QkJCQkJCQkJCQkJCwv8QuRBFVTWdz5vxIDcXiwwGiiL6pwgHU6lwr4hkL0SufkdVLzHGvBRF" +
    "pi2KjJZ45aLIbM/lctcMRKYBmwFx3HEvyBZVruxNK8LhVCoYJSLt/Z3L6+8CAFEUPaEqn9gMHkBVlgzE4GEAGmCMmQG6CUhZWr7y" +
    "fX/r2R807tan1uzQdOXT9XMD4jg3UYTN2P/UFGS+iGjXB00t+qgoG/1BbMtktOJ5+60BqqeGFIveVsB3sL0bBMHXXW8aW3WswoZ/" +
    "3j5QeysvVDQk/bgIGmN2izDZwdIex/lRNTU1hwE27NEh+Tz7UK46S1Mswvh5U2RvpXL2ywwwxjzsOHhEWNU1+Lf2qZ+PaT5n8ACe" +
    "B5syOzSoVNaKN0BVL/I81jrafk+lgtOe6AhrgLtKaK+vTTOrzwHPoeINiKJoiSrDXDyqLBIRA52LHjCnR71Q39iqF5cR8zQVbUBH" +
    "R8cIERa6ueTTMAw/hPMWvdIOuMwrMLtvKc87V+WIY7NTlWkOloIqY8MwPPDGR3pFVYpvuvndl+K4l2X47LryNkwVmwFxnJvoOHhA" +
    "1odheCCTUa8qxXaHwQPUFgfxtFu9bhKUewIAVU3FcbQfuNHSclKVmUEQvN+16WnapdNV2Aa4rPBH4iwjFtZJzjVzFxWZAXFsZmE/" +
    "+HaQe8IwbD57xzdnquwUWOVYeqg/iCcdPf+i7Aaoai1Ixl7P40EQfNfdsWNZXgZ+doywuLFVQ0fPacpuQByblcBgG60IzWEYNpc6" +
    "nqmTSJXFjhGGoTzm6DmTqa9GAGPMDSJ8j92VXq5QKI5Op9OHehOu26VfItzuEOXQ8SwjM3USOXiAMmeAiDRheZmryqs2gwdQWO4Y" +
    "5eraNDMcPUAZM8AYUyfCdqsinXd4rhORv2zPv65FPwPudoj02/EaRmcmSN7B07cZoKppEVbb62Wpy+AB8Kh3jHVtbZY6R0/fGpDP" +
    "R4uB4Zby/efe4bFh7mT5AtjjZFLqXW+aODcgm80OU+VZW72IN19Eiq51AIrwPKC9Cs8wZvA4HnKp4dyAVKrqdaDGRivCB77vf+5a" +
    "o4t5U+RbhY9dPCLUq6r12ubUgDiO7wQesZRHhYIucTl/dyjUAy4z6Kam3Uy1FVs3QFU91WIDlv8cqjRUV1f/anv+UsybIj8ilNw8" +
    "lWC57SywbkAcxzOBcXZqPRoEgeu+viQCywCXv7db3mxlko3QqgGqeikUV9rX95aJyEl7fc/MuV9+Ad5z8RSVZTY6qwbEcZwBudyy" +
    "9kHf99+x1FqTryIDuGx172ho0Qm9iXptgDFmDKj1TUgRXSDithuzYcF98ofAZhdPFb0/R7CZAWuxfLihSqvvV7ttXhzQAisA65sf" +
    "ChMaW3R8T5oeG2CMmSZit5jQuUi5Xso6MfdBOYzwtotHOjdTJSnZAFUNRHjFodTGMAx/stf3DRVWCZxysExq3KW3lTpYsgH5fLQI" +
    "GGlZpM33/RcdQvWZZybLUVXWu3i8Hi6sum2AavtQVZ6zL6ErROSYS6hyyOdZDbTZ6lWZ2tCi3e5hum1AHAdLgQJwwuL1g++HTt9I" +
    "uSyYLm3Aa5b5TgAnPCr3OC0hISEhISEhISEhISHhv87fHKvq6x1RJHkAAAAASUVORK5CYII=";
  return {
    formLogo: Utilities.newBlob(Utilities.base64Decode(png), "image/png", "form-logo.png"),
  };
}
function ownerHtml(r) {
  const link = contactLink(r);
  const spreadsheet =
    "https://docs.google.com/spreadsheets/d/" +
    encodeURIComponent(cfg().getProperty("SPREADSHEET_ID")) +
    "/edit";
  const button = (label, url) =>
    '<a href="' +
    htmlEscape(url) +
    '" style="display:inline-block;padding:12px 16px;margin:8px 8px 0 0;background:#1D4ED8;color:#FFFFFF;text-decoration:none;border-radius:6px;font-weight:600">' +
    htmlEscape(label) +
    "</a>";
  const sections = orderSections(r)
    .map(
      ([title, rows]) =>
        '<h2 style="font-size:17px;margin:24px 0 8px;color:#18181B">' +
        htmlEscape(title) +
        '</h2><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;table-layout:fixed">' +
        rows
          .map(
            ([k, v]) =>
              '<tr><td style="width:38%;vertical-align:top;color:#52525B;padding:10px 8px 10px 0;border-bottom:1px solid #E4E4E7;overflow-wrap:anywhere">' +
              htmlEscape(k) +
              '</td><td style="vertical-align:top;color:#18181B;padding:10px 0;border-bottom:1px solid #E4E4E7;overflow-wrap:anywhere;word-break:break-word">' +
              htmlEscape(v).replace(/\r?\n/g, "<br>") +
              "</td></tr>",
          )
          .join("") +
        "</table>",
    )
    .join("");
  return (
    '<!doctype html><html lang="az"><body style="margin:0;background:#FAFAF9;color:#18181B;font-family:Arial,sans-serif;font-size:14px;line-height:1.5"><div style="max-width:640px;margin:auto;padding:16px"><div style="background:#18181B;color:#FFFFFF;padding:24px;border-radius:8px">' +
    emailBrandLogo +
    '<div style="font-size:12px;color:#E4E4E7">ELDAR ASLANOV · CLIENT ORDERS</div><h1 style="font-size:24px;margin:8px 0">Yeni layihə müraciəti</h1><div style="overflow-wrap:anywhere">ID: ' +
    htmlEscape(r[0]) +
    '</div></div><div style="background:#FFFFFF;border:1px solid #E4E4E7;padding:20px;margin-top:16px;border-radius:8px">' +
    sections +
    '<p style="background:#FAFAF9;border:1px solid #E4E4E7;padding:12px;margin-top:24px">Ödəniş modeli: <strong>40% ilkin / 60% yekun</strong>. Yekun qiymət hələ razılaşdırılmayıb.</p>' +
    (link ? button(link[0], link[1]) : "") +
    button("Google Sheets-də bax", spreadsheet) +
    "</div></div></body></html>"
  );
}
// Receipts are opt-in, fixed-content, and capped to limit third-party email abuse.
// Reserve before sending; do not retry an uncertain send automatically.
function sendReceipt(s, row, r, c) {
  if (r[19] !== "PENDING") return;
  const cell = s.getRange(row, 20),
    address = String(r[5] || "").trim(),
    b = readBrief(r);
  if (
    c.getProperty("CUSTOMER_RECEIPTS_DISABLED") === "true" ||
    !b ||
    !b.receipt ||
    r[4] !== "email" ||
    !receiptAddress(address)
  ) {
    cell.setValue("DISABLED");
    return;
  }
  if (r[14] === "PENDING") return; // owner message takes priority
  if (MailApp.getRemainingDailyQuota() <= 20) {
    cell.setValue("SKIPPED_QUOTA");
    return;
  }
  const day = Utilities.formatDate(new Date(), "UTC", "yyyy-MM-dd");
  let state;
  try {
    state = JSON.parse(c.getProperty("RECEIPT_LIMIT_STATE") || "{}");
  } catch {
    state = {};
  }
  if (state.day !== day || !Array.isArray(state.hashes))
    state = { day, hashes: [] };
  const normalized = address.toLowerCase();
  const hash = Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, normalized),
  );
  if (state.hashes.length >= 10 || state.hashes.includes(hash)) {
    cell.setValue("SKIPPED_LIMIT");
    return;
  }
  state.hashes.push(hash);
  c.setProperty("RECEIPT_LIMIT_STATE", JSON.stringify(state));
  cell.setValue("SENDING");
  SpreadsheetApp.flush();
  const translations = {
    az: [
      "Müraciətiniz qəbul edildi",
      "Layihə müraciətiniz qəbul edildi. Tələblər qiymətləndirildikdən sonra qeyd etdiyiniz əlaqə vasitəsilə sizinlə əlaqə saxlanılacaq. Bu mərhələdə ödəniş tələb olunmur. Əgər müraciəti siz göndərməmisinizsə, məktuba məhəl qoymayın.",
    ],
    en: [
      "Your request has been received",
      "Your project request has been received. We will contact you after reviewing the requirements. No payment is required at this stage. If you did not submit a request, please ignore this email.",
    ],
    tr: [
      "Talebiniz alındı",
      "Proje talebiniz alındı. İhtiyaçlar değerlendirildikten sonra sizinle iletişime geçilecektir. Bu aşamada ödeme gerekmez. Talebi siz göndermediyseniz bu e-postayı dikkate almayın.",
    ],
  };
  const lang = ["az", "en", "tr"].includes(r[11]) ? r[11] : "az";
  const content = translations[lang];
  const signature = "Eldar Aslanov — Full Stack Developer";
  try {
    MailApp.sendEmail({
      to: address,
      subject: content[0],
      body: content[1] + "\n\n" + signature,
      htmlBody:
        '<!doctype html><html lang="' +
        lang +
        '"><body><div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5">' +
        emailBrandLogo +
        "<p>" + htmlEscape(content[1]) + "</p><p>" +
        htmlEscape(signature) +
        "</p></div></body></html>",
      inlineImages: emailBrandImages(),
      name: "Eldar Aslanov",
    });
    cell.setValue("SENT");
  } catch {
    cell.setValue("FAILED");
    console.warn("[Orders] CUSTOMER_RECEIPT_FAILED");
  }
  SpreadsheetApp.flush();
}
function notifyPending() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const s = sheet(),
      count = s.getLastRow() - 1;
    if (count <= 0) return;
    const rows = s.getRange(2, 1, count, HEADERS.length).getDisplayValues(),
      c = cfg();
    let processed = 0;
    const start = Date.now();
    for (
      let i = 0;
      i < rows.length && processed < 10 && Date.now() - start < 45000;
      i++
    ) {
      const r = rows[i],
        row = i + 2;
      if (r[14] !== "PENDING" && r[15] !== "PENDING" && r[19] !== "PENDING")
        continue;
      processed++;
      const body = message(r);
      if (r[14] === "PENDING" && MailApp.getRemainingDailyQuota() > 0) {
        const n = Number(r[16] || 0) + 1;
        try {
          MailApp.sendEmail({
            to: c.getProperty("OWNER_EMAIL"),
            subject:
              "Yeni sifariş · " +
              (SERVICE_LABELS[r[2]] || r[2]) +
              " · " +
              r[0].slice(0, 8),
            body,
            htmlBody: ownerHtml(r),
            inlineImages: emailBrandImages(),
            name: "Eldar Aslanov — Client Orders",
          });
          s.getRange(row, 15).setValue("SENT");
          r[14] = "SENT";
        } catch {
          if (n >= 10) {
            s.getRange(row, 15).setValue("FAILED");
            r[14] = "FAILED";
          }
          console.warn("[Orders] OWNER_EMAIL_FAILED");
        }
        s.getRange(row, 17).setValue(n);
        SpreadsheetApp.flush();
      }
      if (r[15] === "PENDING") {
        const n = Number(r[17] || 0) + 1;
        try {
          const res = UrlFetchApp.fetch(
            "https://api.telegram.org/bot" +
              c.getProperty("TELEGRAM_BOT_TOKEN") +
              "/sendMessage",
            {
              method: "post",
              contentType: "application/json",
              payload: JSON.stringify({
                chat_id: c.getProperty("TELEGRAM_CHAT_ID"),
                text: body.slice(0, 4000),
              }),
              muteHttpExceptions: true,
            },
          );
          const result = JSON.parse(res.getContentText());
          if (res.getResponseCode() !== 200 || !result.ok)
            throw Error("Telegram send failed");
          s.getRange(row, 16).setValue("SENT");
        } catch {
          if (n >= 10) s.getRange(row, 16).setValue("FAILED");
          console.warn("[Orders] TELEGRAM_SEND_FAILED");
        }
        s.getRange(row, 18).setValue(n);
        SpreadsheetApp.flush();
      }
      sendReceipt(s, row, r, c);
    }
  } finally {
    lock.releaseLock();
  }
}
// Send /start to your bot first; then run this manually. Inspect execution log for chat ID only.
function findTelegramChatId() {
  const token = cfg().getProperty("TELEGRAM_BOT_TOKEN");
  if (!token) throw Error("Missing token");
  const response = UrlFetchApp.fetch(
    "https://api.telegram.org/bot" + token + "/getUpdates",
    { muteHttpExceptions: true },
  );
  const data = JSON.parse(response.getContentText());
  if (!data.ok) throw Error("Telegram getUpdates failed");
  data.result.forEach((x) => {
    if (x.message && x.message.chat)
      console.log("Chat ID: " + x.message.chat.id);
  });
}
