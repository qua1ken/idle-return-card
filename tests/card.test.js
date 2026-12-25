import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, mock, test } from "node:test";
import { Window } from "happy-dom";
import { parse } from "yaml";

const window = new Window({ url: "http://ha.local/dash/heizung" });
for (const key of ["HTMLElement", "CustomEvent", "customElements", "document"]) globalThis[key] = window[key];
globalThis.window = window;
await import("../dist/idle-return-card.js");
const Card = customElements.get("idle-return-card");

mock.timers.enable({ apis: ["Date", "setInterval", "setTimeout"], now: 0 });
let hidden = false;
Object.defineProperty(document, "hidden", { get: () => hidden });

// In small steps, because the clock jumps to the end of each tick.
const tick = (seconds) => {
  for (let i = 0; i < seconds; i += 0.5) mock.timers.tick(500);
};
const path = () => window.location.pathname;
const touch = (event) => window.dispatchEvent(new window.Event(event));
const config = { path: "/dash/start" };
function mount(extra = {}, language = "de") {
  const card = document.createElement("idle-return-card");
  card.setConfig({ ...config, ...extra });
  card.hass = { locale: { language } };
  document.body.append(card);
  return card;
}

beforeEach(() => window.history.replaceState(null, "", "/dash/heizung"));
afterEach(() => {
  document.body.replaceChildren();
  hidden = false;
});

test("lehnt ungültige Konfigurationen verständlich ab", () => {
  const set = (value) => () => document.createElement("idle-return-card").setConfig(value);
  for (const value of [undefined, "dash", "https://example.com", "//example.com", "/\\example.com"]) {
    assert.throws(set({ path: value }), /path/);
  }
  for (const after of [0, -1, "2", NaN]) assert.throws(set({ ...config, after }), /after/);
});

test("wechselt nach 2 Minuten ohne Neuladen und schließt den Detaildialog", () => {
  mount();
  let changes = 0;
  let detail;
  window.addEventListener("location-changed", () => changes++, { once: true });
  document.body.addEventListener("hass-more-info", (event) => (detail = event.detail), { once: true });
  tick(119);
  assert.equal(path(), "/dash/heizung");
  assert.equal(detail, undefined);
  tick(2);
  assert.deepEqual(detail, { entityId: null });
  assert.equal(path(), "/dash/start");
  assert.equal(changes, 1);
});

for (const event of ["pointerdown", "touchmove", "wheel", "keydown"]) {
  test(`${event} beginnt die Zeit neu`, () => {
    mount();
    tick(90);
    touch(event);
    tick(119);
    assert.equal(path(), "/dash/heizung");
    tick(7);
    assert.equal(path(), "/dash/start");
  });
}

test("eigene Zeit", () => {
  mount({ after: 1 });
  tick(62);
  assert.equal(path(), "/dash/start");
});

test("im Hintergrund kein Wechsel, danach beginnt die Zeit neu", () => {
  mount();
  hidden = true;
  tick(600);
  hidden = false;
  document.dispatchEvent(new window.Event("visibilitychange"));
  tick(100);
  assert.equal(path(), "/dash/heizung");
  tick(30);
  assert.equal(path(), "/dash/start");
});

test("kein Wechsel beim Bearbeiten, auf der Zielseite und nach dem Entfernen", () => {
  const card = mount();
  window.addEventListener("location-changed", () => assert.fail("gewechselt"));
  window.history.replaceState(null, "", "/dash/heizung?edit=1");
  tick(300);
  window.history.replaceState(null, "", "/dash/heizung");
  card.preview = true;
  tick(300);
  card.preview = false;
  window.history.replaceState(null, "", "/dash/start");
  tick(300);
  card.remove();
  window.history.replaceState(null, "", "/dash/heizung");
  tick(300);
  assert.equal(path(), "/dash/heizung");
});

const bell = { triggers: [{ entity: "binary_sensor.klingel", path: "/dash/tuer" }] };
const state = (value) => ({ locale: { language: "de" }, states: { "binary_sensor.klingel": { state: value } } });
const ring = (card, before = "off") => {
  card.hass = state(before);
  card.hass = state("on");
  mock.timers.tick(500);
};

test("Klingeln öffnet die Seite und beginnt die Zeit bis zur Rückkehr neu", () => {
  const card = mount(bell);
  let detail;
  document.body.addEventListener("hass-more-info", (event) => (detail = event.detail), { once: true });
  tick(90);
  ring(card);
  assert.equal(path(), "/dash/tuer");
  assert.deepEqual(detail, { entityId: null });
  tick(90);
  ring(card);
  tick(115);
  assert.equal(path(), "/dash/tuer");
  tick(12);
  assert.equal(path(), "/dash/start");
});

test("Auslöser wirkt nicht beim Laden, nach Ausfall, im Hintergrund und beim Bearbeiten", () => {
  const card = mount(bell);
  card.hass = state("on");
  mock.timers.tick(500);
  ring(card, "unavailable");
  hidden = true;
  ring(card);
  hidden = false;
  card.hass = state("on");
  mock.timers.tick(500);
  card.preview = true;
  ring(card);
  assert.equal(path(), "/dash/heizung");
});

test("prüft die Auslöser", () => {
  for (const triggers of [{}, [{ entity: "a.a" }], [{ path: "/x" }], [{ entity: "a.a", path: "https://example.com" }]]) {
    assert.throws(() => mount({ triggers }), /triggers/);
  }
});

test("nur beim Bearbeiten sichtbar, deutsch oder englisch", () => {
  const card = mount();
  assert.equal(card.connectedWhileHidden, true);
  assert.equal(card.hasAttribute("hidden"), true);
  card.preview = true;
  assert.equal(card.hasAttribute("hidden"), false);
  const text = () => card.shadowRoot.querySelector("ha-card").textContent;
  assert.equal(text(), "Nach 2 Min. ohne Bedienung zurück zu /dash/start");
  card.hass = { locale: { language: "fr" } };
  assert.equal(text(), "Returns to /dash/start after 2 min without use");
});

test("Kartenauswahl und Editor", () => {
  const [entry] = window.customCards;
  assert.ok(entry.name && entry.description && entry.preview && entry.documentationURL);
  assert.deepEqual(Card.getStubConfig(), { path: "/dash/heizung" });
  const { schema, computeLabel } = Card.getConfigForm();
  assert.deepEqual(schema.map(computeLabel), [
    "Page to return to",
    "Return after (default: 2)",
    "Open a page when an entity turns on",
  ]);
  assert.deepEqual(Object.keys(schema[2].selector.object.fields), ["entity", "path"]);
  document.documentElement.lang = "de";
  assert.equal(Card.getConfigForm().computeLabel(schema[0]), "Zurück zu dieser Seite");
  document.documentElement.lang = "";
});

for (const file of ["README.md", "README.de.md"]) {
  test(`Beispiel in ${file} ist gültig`, () => {
    const readme = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    const examples = [...readme.matchAll(/```yaml\n(.*?)```/gs)].map(([, yaml]) => parse(yaml));
    assert.equal(examples.length, 2);
    for (const { type, ...example } of examples) {
      assert.equal(type, "custom:idle-return-card");
      document.createElement("idle-return-card").setConfig(example);
    }
  });
}
