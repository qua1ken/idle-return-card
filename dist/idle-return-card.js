const TEXTS = {
  en: {
    notice: (path, minutes) => `Returns to ${path} after ${minutes} min without use`,
    path: "Page to return to",
    after: "Return after (default: 2)",
    triggers: "Open a page when an entity turns on",
    entity: "Entity",
    triggerPath: "Page",
    trigger: (path, entity) => `Opens ${path} when ${entity} turns on`,
  },
  de: {
    notice: (path, minutes) => `Nach ${minutes} Min. ohne Bedienung zurück zu ${path}`,
    path: "Zurück zu dieser Seite",
    after: "Zurück nach (Standard: 2)",
    triggers: "Seite öffnen, wenn eine Entität angeht",
    entity: "Entität",
    triggerPath: "Seite",
    trigger: (path, entity) => `Öffnet ${path}, wenn ${entity} angeht`,
  },
};

const DEFAULT_MINUTES = 2;
const CHECK_INTERVAL = 5000;
const ACTIVITY_EVENTS = ["pointerdown", "touchstart", "touchmove", "wheel", "keydown"];

const STYLES = `
  ha-card { padding:12px 16px; color:var(--secondary-text-color); overflow-wrap:anywhere; }
`;

const isPath = (path) => typeof path === "string" && /^\/(?![/\\])/.test(path);

const languageOf = (hass) => hass?.locale?.language || hass?.language;

const textsFor = (language) => (/^de\b/i.test(language || "") ? TEXTS.de : TEXTS.en);

// The form editor gets no hass object, so its language comes from the page.
const editorTexts = () =>
  textsFor(languageOf(document.querySelector("home-assistant")?.hass) || document.documentElement.lang);

class IdleReturnCard extends HTMLElement {
  constructor() {
    super();
    // Keeps Home Assistant from removing the card, which is invisible outside of the editor.
    this.connectedWhileHidden = true;
    this.attachShadow({ mode: "open" });
    this._onActivity = () => {
      this._lastActivity = Date.now();
    };
  }

  setConfig(config) {
    if (!isPath(config?.path)) {
      throw new Error("'path' must be a page in Home Assistant, such as /lovelace/home");
    }
    const { after, triggers } = config;
    if (after != null && !(typeof after === "number" && Number.isFinite(after) && after > 0)) {
      throw new Error("'after' must be a number of minutes greater than 0");
    }
    if (triggers != null && !(Array.isArray(triggers) && triggers.every((item) => item?.entity && isPath(item.path)))) {
      throw new Error("'triggers' must be a list, and every item needs an 'entity' and a 'path' in Home Assistant");
    }
    this._config = config;
    this._update();
  }

  connectedCallback() {
    this._onActivity();
    this._listen("addEventListener");
    this._timer ??= setInterval(() => this._check(), CHECK_INTERVAL);
    this._update();
  }

  disconnectedCallback() {
    this._listen("removeEventListener");
    clearInterval(this._timer);
    this._timer = null;
  }

  set hass(hass) {
    const previous = this._hass;
    this._hass = hass;
    if (languageOf(previous) !== languageOf(hass)) this._update();
    // Only from off to on, so that a reload or a returning sensor does not count.
    const trigger = this._config?.triggers?.find(
      ({ entity }) => previous?.states?.[entity]?.state === "off" && hass?.states?.[entity]?.state === "on",
    );
    if (trigger && this.isConnected && this._mayNavigate()) this._goTo(trigger.path);
  }

  // Home Assistant sets this while the dashboard is being edited.
  set preview(preview) {
    this._preview = preview;
    this._update();
  }

  get preview() {
    return Boolean(this._preview);
  }

  getCardSize() {
    return 1;
  }

  getGridOptions() {
    return { columns: "full", rows: "auto" };
  }

  _listen(method) {
    const options = { capture: true, passive: true };
    for (const event of ACTIVITY_EVENTS) window[method](event, this._onActivity, options);
    document[method]("visibilitychange", this._onActivity, options);
  }

  _update() {
    if (!this._config) return;
    const visible = this.preview;
    if (this._visible !== visible) {
      this._visible = visible;
      this.toggleAttribute("hidden", !visible);
      this.style.display = visible ? "block" : "none";
      this.dispatchEvent(
        new CustomEvent("card-visibility-changed", { bubbles: true, composed: true, detail: { value: visible } }),
      );
    }
    const style = document.createElement("style");
    style.textContent = STYLES;
    const card = document.createElement("ha-card");
    const texts = textsFor(languageOf(this._hass));
    const { path, after, triggers } = this._config;
    const lines = [
      texts.notice(path, after ?? DEFAULT_MINUTES),
      ...(triggers || []).map((trigger) => texts.trigger(trigger.path, trigger.entity)),
    ];
    for (const line of lines) {
      const node = document.createElement("div");
      node.textContent = line;
      card.append(node);
    }
    this.shadowRoot.replaceChildren(style, card);
  }

  _check() {
    if (!this._config || !this._mayNavigate()) return;
    if (Date.now() - this._lastActivity < (this._config.after ?? DEFAULT_MINUTES) * 60000) return;
    this._goTo(this._config.path);
  }

  _mayNavigate() {
    const editing = this.preview || new URLSearchParams(window.location.search).get("edit") === "1";
    return !editing && !document.hidden;
  }

  _goTo(path) {
    this._onActivity();
    // Closes the details dialog, which would otherwise stay open on the other page.
    this.dispatchEvent(
      new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: null } }),
    );
    const isOpen = () => window.location.pathname === path.split(/[?#]/)[0];
    if (isOpen()) return;
    // Closing the dialog changes the browser history, so that has to finish first.
    setTimeout(() => {
      if (!this.isConnected || isOpen()) return;
      window.history.replaceState(null, "", path);
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: true } }));
    }, 500);
  }

  static getStubConfig() {
    const { pathname } = window.location;
    return { path: pathname.startsWith("/") ? pathname : "/" };
  }

  static getConfigForm() {
    const texts = editorTexts();
    const triggerFields = {
      entity: { label: texts.entity, required: true, selector: { entity: {} } },
      path: { label: texts.triggerPath, required: true, selector: { navigation: {} } },
    };
    return {
      schema: [
        { name: "path", required: true, selector: { navigation: {} } },
        { name: "after", selector: { number: { min: 1, max: 1440, mode: "box", unit_of_measurement: "min" } } },
        {
          name: "triggers",
          selector: {
            object: { multiple: true, label_field: "path", description_field: "entity", fields: triggerFields },
          },
        },
      ],
      computeLabel: ({ name }) => texts[name],
    };
  }
}

if (!customElements.get("idle-return-card")) {
  customElements.define("idle-return-card", IdleReturnCard);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "idle-return-card")) {
  window.customCards.push({
    type: "idle-return-card",
    name: "Idle Return Card",
    description: "Returns to a chosen page when the device has not been used for a while.",
    preview: true,
    documentationURL: "https://github.com/qua1ken/idle-return-card",
  });
}
