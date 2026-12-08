import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import {
  emptyBrief,
  validateBrief,
  serviceFeatures,
  featureLabels,
  briefOptions,
} from "../dist/shared/brief.js";
import { validateOrder } from "../dist/shared/order.js";
import { services, termsVersion } from "../dist/shared/catalog.js";
const original = {
  id: "f51a4185-1889-4c8b-9ccf-9c9516da7742",
  service: "landing",
  name: "Test User",
  channel: "email",
  contact: "test@example.com",
  description: "A test project description.",
  budget: "unknown",
  deadline: "flexible",
  source: false,
  accepted: true,
  termsVersion,
  lang: "az",
  utm: "instagram",
};
const brief = {
  ...emptyBrief(),
  business: "Restoran",
  audience: "Müştərilər",
  features: ["contact", "motion"],
  languages: ["az", "en"],
  references: "https://example.com",
  receipt: true,
};
const cfg = {
  getProperty: (k) => (k === "SPREADSHEET_ID" ? "test-sheet" : null),
};
const gas = vm.createContext({
  Utilities: {
    base64Decode: (v) => Buffer.from(v, "base64"),
    newBlob: (v, type) => ({ getBytes: () => Buffer.from(v), type }),
  },
  PropertiesService: { getScriptProperties: () => cfg },
  console,
});
vm.runInContext(
  readFileSync(
    new URL("../google-apps-script/Code.gs", import.meta.url),
    "utf8",
  ),
  gas,
);
const plain = (v) => JSON.parse(JSON.stringify(v));
test("all services have valid, translated feature options", () => {
  assert.equal(Object.keys(serviceFeatures).length, 26);
  for (const s of services) {
    assert.ok(serviceFeatures[s.id].length);
    for (const id of serviceFeatures[s.id])
      assert.equal(featureLabels[id].length, 3);
  }
});
test("optional brief preserved by order validation; legacy unchanged", () => {
  assert.deepEqual(validateOrder(original), original);
  assert.deepEqual(validateOrder({ ...original, brief })?.brief, brief);
});
test("reject wrong-service features, duplicates, malformed enums and excessive text", () => {
  for (const b of [
    { ...brief, features: ["stock"] },
    { ...brief, features: ["contact", "contact"] },
    { ...brief, hosting: "arbitrary" },
    { ...brief, business: "x".repeat(121) },
    { ...brief, languages: ["fr"] },
  ]) {
    assert.equal(validateBrief(b, "landing", "email"), null);
    assert.equal(gas.validBrief(b, "landing", "email"), false);
  }
});
test("receipt requires email channel and single recipient", () => {
  assert.equal(
    validateOrder({
      ...original,
      channel: "whatsapp",
      contact: "+994501234567",
      brief,
    }),
    null,
  );
  assert.equal(
    validateOrder({ ...original, contact: "x,y@example.com", brief }),
    null,
  );
  assert.equal(gas.receiptAddress("x,y@example.com"), false);
  assert.equal(gas.receiptAddress("test@example.com"), true);
});
test("GAS and TS allowlists match", () => {
  assert.deepEqual(
    plain(vm.runInContext("BRIEF_FEATURES", gas)),
    serviceFeatures,
  );
  for (const [k, opts] of Object.entries(briefOptions))
    assert.deepEqual(
      Object.keys(plain(vm.runInContext("BRIEF_OPTIONS", gas))[k]),
      Object.keys(opts),
    );
  assert.equal(gas.valid({ ...original, brief }), true);
  assert.equal(gas.valid(original), true);
});
const row = [
  original.id,
  "date",
  "landing",
  "<script>alert(1)</script>",
  "whatsapp",
  "+994501234567",
  "<img src=x onerror=alert(1)>",
  "300-500",
  "urgent",
  "no",
  termsVersion,
  "az",
  "direct",
  "NEW",
  "PENDING",
  "DISABLED",
  "0",
  "0",
  JSON.stringify({ ...brief, receipt: false }),
  "DISABLED",
];
test("HTML owner email escapes client input, translates codes and links contact safely", () => {
  const html = gas.ownerHtml(row);
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(!html.includes("<img src=x"));
  assert.ok(html.includes("https://wa.me/994501234567"));
  assert.ok(html.includes("300-500 AZN"));
  assert.ok(html.includes("Təcili"));
  assert.ok(
    html.includes("https://docs.google.com/spreadsheets/d/test-sheet/edit"),
  );
  assert.ok(html.includes("Restoran"));
  assert.ok(html.includes("Əlaqə forması"));
});
test("legacy email render without brief", () => {
  const html = gas.ownerHtml(row.slice(0, 18));
  assert.ok(html.includes("Yeni layihə müraciəti"));
  assert.ok(!html.includes("undefined"));
  assert.match(html, /<img src="cid:formLogo"/);
});
test("migration preserves existing headers and row data", () => {
  const headers = plain(vm.runInContext("HEADERS", gas));
  const cells = [headers.slice(0, 18), row.slice(0, 18)];
  const sheet = {
    getMaxColumns: () => 26,
    getLastRow: () => 2,
    getRange: (r, c, h = 1, w = 1) => ({
      getDisplayValues: () =>
        Array.from({ length: h }, (_, i) =>
          Array.from(
            { length: w },
            (_, j) => cells[r + i - 1]?.[c + j - 1] ?? "",
          ),
        ),
      setValue: (v) => {
        cells[r - 1][c - 1] = v;
        return { setFontWeight: () => {} };
      },
    }),
  };
  gas.ensureBriefColumns(sheet);
  assert.deepEqual(cells[0], headers);
  assert.deepEqual(cells[1], row.slice(0, 18));
  gas.ensureBriefColumns(sheet);
  cells[0][18] = "Other data";
  assert.throws(() => gas.ensureBriefColumns(sheet), /BRIEF_COLUMN_CONFLICT/);
});
test("receipt is capped, opt-in, fixed-content and does not send to multiple recipients", () => {
  const props = new Map(),
    sent = [],
    statuses = [];
  const conf = {
    getProperty: (k) => props.get(k) || null,
    setProperty: (k, v) => props.set(k, v),
  };
  gas.Utilities.formatDate = () => "2026-12-07";
  gas.Utilities.DigestAlgorithm = { SHA_256: "SHA_256" };
  gas.Utilities.computeDigest = (_alg, v) => Buffer.from(v);
  gas.Utilities.base64EncodeWebSafe = (v) =>
    Buffer.from(v).toString("base64url");
  gas.MailApp = {
    getRemainingDailyQuota: () => 100,
    sendEmail: (o) => sent.push(o),
  };
  gas.SpreadsheetApp = { flush: () => {} };
  const sheet = { getRange: () => ({ setValue: (v) => statuses.push(v) }) };
  const r = [...row];
  r[4] = "email";
  r[5] = "test@example.com";
  r[14] = "SENT";
  r[18] = JSON.stringify(brief);
  r[19] = "PENDING";
  gas.sendReceipt(sheet, 2, r, conf);
  assert.equal(sent.length, 1);
  assert.equal(statuses.at(-1), "SENT");
  assert.ok(!sent[0].body.includes("Restoran"));
  assert.ok(!sent[0].htmlBody.includes("Restoran"));
  assert.match(sent[0].htmlBody, /<img src="cid:formLogo"/);
  assert.equal(sent[0].inlineImages.formLogo.type, "image/png");
  assert.deepEqual(
    sent[0].inlineImages.formLogo.getBytes(),
    readFileSync(new URL("../logo/gray-48 (1).png", import.meta.url)),
  );
  assert.equal(sent[0].to, "test@example.com");
  gas.sendReceipt(sheet, 2, r, conf);
  assert.equal(statuses.at(-1), "SKIPPED_LIMIT");
  assert.equal(sent.length, 1);
  for (let i = 0; i < 9; i++) {
    r[5] = `test${i}@example.com`;
    gas.sendReceipt(sheet, 2, r, conf);
  }
  assert.equal(sent.length, 10);
  r[5] = "last@example.com";
  gas.sendReceipt(sheet, 2, r, conf);
  assert.equal(statuses.at(-1), "SKIPPED_LIMIT");
  assert.equal(sent.length, 10);
  r[5] = "one,two@example.com";
  gas.sendReceipt(sheet, 2, r, conf);
  assert.equal(statuses.at(-1), "DISABLED");
  assert.equal(sent.length, 10);
});
