/**
 * Shared Card — frontend module.
 *
 * Loaded in every Home Assistant frontend (via add_extra_js_url) and also used
 * as the sidebar panel module. Defines:
 *   - <shared-card>         the dashboard card: `type: custom:shared-card`
 *   - <shared-card-editor>  visual editor for the card
 *   - <shared-card-panel>  sidebar panel to create/edit shared cards
 */

const WS = "shared_card";
const CARD_TAG = "shared-card";
const CARD_TYPE = `custom:${CARD_TAG}`;
const PANEL_PATH = "/shared-card";

/* ------------------------------------------------------------------ i18n */

const STRINGS = {
  en: {
    card_name: "Shared card",
    card_description: "Renders a card defined once in the Shared Card panel.",
    card_id_required: "Shared card: 'card_id' is required.",
    not_found: "Shared card '{id}' not found.",
    loop: "Shared card loop detected: {chain}",
    not_loaded: "Shared Card integration is not set up.",
    loading: "Loading shared card…",
    editor_select: "Shared card",
    editor_none: "No shared cards yet.",
    editor_manage: "Manage shared cards",
    editor_vars_hint:
      "Tip: switch to the code editor to pass `variables:`. They replace [[name]] in the shared card.",
    panel_title: "Shared Card",
    new_card: "New card",
    search: "Search",
    empty_list: "No cards yet. Create your first one!",
    select_hint: "Select a card on the left or create a new one.",
    name: "Name",
    id: "ID (used in dashboards)",
    id_auto: "Automatic (from the name)",
    id_hint: "Lowercase letters, numbers and _. Changing it updates the dashboards that use this card.",
    confirm_rename: "Change the ID from '{old}' to '{new}'? {count} reference(s) in dashboards will be updated.",
    rename_partial: "ID changed, but some dashboards could not be updated: {error}",
    config: "Card configuration",
    mode_visual: "Visual",
    mode_code: "Code",
    visual_unavailable: "This card has no visual editor, so the code editor is shown.",
    visual_parse_error: "Fix the YAML before switching to the visual editor: {error}",
    visual_load_error: "Could not load the visual editor: {error}",
    preview: "Preview",
    usage: "Use in any dashboard",
    copy: "Copy",
    copied: "Copied!",
    save: "Save",
    create: "Create",
    delete: "Delete",
    duplicate: "Duplicate",
    saved: "Saved",
    confirm_delete: "Delete the card '{name}'? Dashboards using it will show an error.",
    confirm_delete_used:
      "The card '{name}' is used in {count} place(s). Delete it anyway? Those dashboards will show an error.",
    confirm_discard: "Discard unsaved changes?",
    used_in: "Used in",
    not_used: "Not used in any (storage-mode) dashboard.",
    scanning: "Scanning dashboards…",
    rescan: "Rescan",
    copy_suffix: "(copy)",
    default_dashboard: "Overview",
    import: "Import from dashboard",
    import_title: "Import a card from a dashboard",
    import_dashboard: "Dashboard",
    import_pick: "Pick the card to turn into a shared card",
    import_none: "No cards found in this dashboard.",
    import_strategy: "This dashboard is generated automatically. Take control of it (edit → ⋮ → Take control) to import its cards.",
    import_already: "already shared",
    import_replace: "Replace the original card in the dashboard with the shared card",
    import_replace_hint: "Layout options (grid_options, visibility, view_layout) stay on the dashboard card.",
    import_move_vis: "Move the visibility conditions into the shared card (they apply in every dashboard)",
    import_btn: "Import",
    import_changed: "The dashboard changed since it was loaded, so nothing was imported. The list was reloaded: pick the card again.",
    import_partial: "Shared card created, but updating the dashboard failed: {error}",
    import_done: "Imported",
    import_select_first: "Select a card first.",
    import_parent_warn: "This card uses ${…} variables that are filled in by the card around it ({parent}). Imported alone, they stay as plain text.",
    import_parent_btn: "Select the outer card",
    view: "View",
    section: "Section",
    badges: "badges",
  },
  pt: {
    card_name: "Shared card",
    card_description: "Exibe um card definido uma única vez no painel Shared Card.",
    card_id_required: "Shared card: 'card_id' é obrigatório.",
    not_found: "Shared card '{id}' não encontrado.",
    loop: "Loop de shared cards detectado: {chain}",
    not_loaded: "A integração Shared Card não está configurada.",
    loading: "Carregando shared card…",
    editor_select: "Shared card",
    editor_none: "Nenhum shared card ainda.",
    editor_manage: "Gerenciar shared cards",
    editor_vars_hint:
      "Dica: mude para o editor de código para passar `variables:`. Elas substituem [[nome]] no shared card.",
    panel_title: "Shared Card",
    new_card: "Novo card",
    search: "Buscar",
    empty_list: "Nenhum card ainda. Crie o primeiro!",
    select_hint: "Selecione um card à esquerda ou crie um novo.",
    name: "Nome",
    id: "ID (usado nos dashboards)",
    id_auto: "Automático (a partir do nome)",
    id_hint: "Letras minúsculas, números e _. Mudar o ID atualiza os dashboards que usam este card.",
    confirm_rename: "Mudar o ID de '{old}' para '{new}'? {count} referência(s) nos dashboards serão atualizadas.",
    rename_partial: "ID alterado, mas alguns dashboards não puderam ser atualizados: {error}",
    config: "Configuração do card",
    mode_visual: "Visual",
    mode_code: "Código",
    visual_unavailable: "Este card não tem editor visual, por isso o editor de código é mostrado.",
    visual_parse_error: "Corrija o YAML antes de ir para o editor visual: {error}",
    visual_load_error: "Não foi possível carregar o editor visual: {error}",
    preview: "Pré-visualização",
    usage: "Use em qualquer dashboard",
    copy: "Copiar",
    copied: "Copiado!",
    save: "Salvar",
    create: "Criar",
    delete: "Excluir",
    duplicate: "Duplicar",
    saved: "Salvo",
    confirm_delete: "Excluir o card '{name}'? Dashboards que o usam vão mostrar um erro.",
    confirm_delete_used:
      "O card '{name}' é usado em {count} lugar(es). Excluir mesmo assim? Esses dashboards vão mostrar um erro.",
    confirm_discard: "Descartar alterações não salvas?",
    used_in: "Usado em",
    not_used: "Não é usado em nenhum dashboard (modo storage).",
    scanning: "Procurando nos dashboards…",
    rescan: "Procurar de novo",
    copy_suffix: "(cópia)",
    default_dashboard: "Visão geral",
    import: "Importar de um dashboard",
    import_title: "Importar um card de um dashboard",
    import_dashboard: "Dashboard",
    import_pick: "Escolha o card que vai virar shared card",
    import_none: "Nenhum card encontrado neste dashboard.",
    import_strategy: "Este dashboard é gerado automaticamente. Assuma o controle dele (editar → ⋮ → Assumir controle) para importar os cards.",
    import_already: "já é shared",
    import_replace: "Substituir o card original no dashboard pelo shared card",
    import_replace_hint: "Opções de layout (grid_options, visibility, view_layout) ficam no card do dashboard.",
    import_move_vis: "Levar a visibilidade para o shared card (vale em todos os dashboards)",
    import_btn: "Importar",
    import_changed: "O dashboard mudou desde que foi carregado, então nada foi importado. A lista foi recarregada: escolha o card de novo.",
    import_partial: "Shared card criado, mas a atualização do dashboard falhou: {error}",
    import_done: "Importado",
    import_select_first: "Selecione um card primeiro.",
    import_parent_warn: "Este card usa variáveis ${…} que são preenchidas pelo card em volta dele ({parent}). Importado sozinho, elas ficam como texto literal.",
    import_parent_btn: "Selecionar o card de fora",
    view: "Visualização",
    section: "Seção",
    badges: "emblemas",
  },
};

let currentLang = "en";
const setLang = (hass) => {
  const lang = hass?.locale?.language || hass?.language || "en";
  currentLang = lang.toLowerCase().startsWith("pt") ? "pt" : "en";
};
const t = (key, vars = {}) => {
  let s = (STRINGS[currentLang] || STRINGS.en)[key] ?? STRINGS.en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
};

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ------------------------------------------------------- card helpers */

let helpersCache = null;
let helpersPromise = null;

/**
 * window.loadCardHelpers only exists once the Lovelace panel code has been loaded
 * (e.g. not when the Shared Card panel is opened directly). Force-load it through
 * the panel resolver, the same way HA lazy-loads the dashboard panel.
 */
const ensureLovelaceLoaded = async () => {
  if (window.loadCardHelpers) return;
  try {
    await customElements.whenDefined("partial-panel-resolver");
    const ppr = document.createElement("partial-panel-resolver");
    ppr.hass = { panels: [{ url_path: "tmp", component_name: "lovelace" }] };
    ppr._updateRoutes();
    await ppr.routerOptions.routes.tmp.load();
  } catch (e) {
    console.warn("shared-card: could not preload Lovelace", e);
  }
  for (let i = 0; i < 100 && !window.loadCardHelpers; i++) {
    await new Promise((r) => setTimeout(r, 100));
  }
};

const getHelpers = () => {
  if (helpersCache) return Promise.resolve(helpersCache);
  if (!helpersPromise) {
    helpersPromise = (async () => {
      await ensureLovelaceLoaded();
      if (!window.loadCardHelpers) throw new Error("loadCardHelpers unavailable");
      helpersCache = await window.loadCardHelpers();
      return helpersCache;
    })().catch((e) => {
      helpersPromise = null; // allow a retry later
      throw e;
    });
  }
  return helpersPromise;
};
getHelpers().catch(() => {});

/**
 * Dashboard resources (custom cards from HACS etc.) are only loaded by dashboards.
 * Load them too when the panel is opened directly, like HA's loadLovelaceResources does.
 */
let resourcesPromise = null;
const ensureResources = (hass) => {
  if (!resourcesPromise) {
    resourcesPromise = (async () => {
      let resources = [];
      try {
        resources = await hass.callWS({ type: "lovelace/resources" });
      } catch (e) {
        return;
      }
      const base = location.origin;
      const already = (url) => {
        const abs = new URL(url, base).href;
        return [...document.querySelectorAll("script[src], link[href]")].some((el) => (el.src || el.href) === abs);
      };
      for (const r of resources) {
        if (!r.url || already(r.url)) continue;
        if (r.type === "css") {
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = r.url;
          document.head.appendChild(link);
        } else if (r.type === "module") {
          // Modules are de-duplicated by URL, so a dashboard loading it again later is harmless.
          // Classic "js" resources are skipped: running them twice would re-define their elements.
          const script = document.createElement("script");
          script.type = "module";
          script.src = r.url;
          document.head.appendChild(script);
        }
      }
    })();
  }
  return resourcesPromise;
};

/** Wait (bounded) until a custom card's element is defined, so editors and previews see it. */
const whenCardDefined = (type, ms = 5000) => {
  if (typeof type !== "string" || !type.startsWith("custom:")) return Promise.resolve();
  const tag = type.slice(7);
  if (customElements.get(tag)) return Promise.resolve();
  return Promise.race([customElements.whenDefined(tag), new Promise((r) => setTimeout(r, ms))]);
};

/**
 * Container cards (simple-swipe-card, …) open nested cards in HA's "edit card" dialog, which only
 * dashboards in edit mode load. Get it loaded by asking a detached hui-view to edit a dummy card
 * and keeping only the dialog's import (the dialog itself is never shown).
 */
const ensureEditCardDialog = async (hass) => {
  if (customElements.get("hui-dialog-edit-card") || !customElements.get("hui-view")) return;
  try {
    const view = document.createElement("hui-view");
    view.hass = hass;
    view.index = 0;
    view.lovelace = { config: { views: [{ cards: [{ type: "markdown", content: "" }] }] }, saveConfig: async () => {}, editMode: true };
    let dialogImport = null;
    view.addEventListener("show-dialog", (e) => {
      e.stopPropagation();
      if (e.detail?.dialogTag === "hui-dialog-edit-card") dialogImport = e.detail.dialogImport;
    });
    view.dispatchEvent(new CustomEvent("ll-edit-card", { detail: { path: [0, 0] } }));
    if (dialogImport) await dialogImport();
  } catch (e) {
    /* best effort: nested editors just won't open */
  }
};

/** HA's own card editor (visual + tabs) is lazy-loaded with the stack card editor. */
let cardEditorPromise = null;
const ensureCardEditor = () => {
  if (customElements.get("hui-card-element-editor")) return Promise.resolve();
  if (!cardEditorPromise) {
    cardEditorPromise = (async () => {
      // The editor's labels live in the "lovelace" translation fragment, only loaded by dashboards.
      const hass = document.querySelector("home-assistant")?.hass;
      await hass?.loadFragmentTranslation?.("lovelace");
      const helpers = await getHelpers();
      helpers.createCardElement({ type: "vertical-stack", cards: [] });
      const stack = await customElements.whenDefined("hui-vertical-stack-card");
      await stack.getConfigElement();
      await customElements.whenDefined("hui-card-element-editor");
      await ensureEditCardDialog(hass);
    })().catch((e) => {
      cardEditorPromise = null;
      throw e;
    });
  }
  return cardEditorPromise;
};

const MODE_KEY = "shared-card-editor-mode";

/* -------------------------------------------------------------- store */

/** Single shared subscription to the backend, used by every card + panel. */
class SharedCardStore {
  constructor() {
    this.cards = new Map();
    this.loaded = false;
    this.error = null;
    this._conn = null;
    this._listeners = new Set();
  }

  connect(hass) {
    if (!hass?.connection || this._conn === hass.connection) return;
    this._conn = hass.connection;
    // After HA restarts the frontend reconnects, possibly before this integration
    // is loaded again: resubscribe ourselves (with retries) instead of relying on
    // the library's automatic resubscribe.
    this._conn.addEventListener("ready", () => this._subscribe(0));
    this._subscribe(0);
  }

  _subscribe(attempt) {
    const conn = this._conn;
    clearTimeout(this._retryTimer);
    const old = this._unsubscribe;
    this._unsubscribe = null;
    if (old) Promise.resolve().then(old).catch(() => {});
    conn
      .subscribeMessage((msg) => this._onMessage(msg), { type: `${WS}/subscribe` }, { resubscribe: false })
      .then((unsub) => {
        this._unsubscribe = unsub;
      })
      .catch((err) => {
        if (conn !== this._conn) return;
        const notLoaded = err?.code === "not_loaded" || err?.code === "unknown_command";
        // Keep showing cached cards while retrying; only surface the error if we have none.
        if (!this.cards.size) {
          this.error = notLoaded ? t("not_loaded") : err?.message || String(err);
          this.loaded = true;
          this._emit();
        }
        if (attempt < 60) {
          this._retryTimer = setTimeout(() => this._subscribe(attempt + 1), Math.min(2000 * (attempt + 1), 15000));
        }
      });
  }

  _onMessage(msg) {
    if (msg.action === "init") {
      this.cards = new Map(msg.cards.map((c) => [c.id, c]));
      this.loaded = true;
      this.error = null;
    } else if (msg.action === "deleted") {
      this.cards.delete(msg.card.id);
    } else {
      this.cards.set(msg.card.id, msg.card);
    }
    this._emit(msg);
  }

  _emit(msg) {
    for (const l of [...this._listeners]) {
      try {
        l(msg);
      } catch (e) {
        console.error("shared-card listener error", e);
      }
    }
  }

  listen(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  list() {
    return [...this.cards.values()].sort((a, b) => a.name.localeCompare(b.name));
  }
}

const store = (window.__sharedCardStore ||= new SharedCardStore());

// Connect early (before any card gets hass) so configs are ready at first render.
(async () => {
  for (let i = 0; i < 100; i++) {
    const hass = document.querySelector("home-assistant")?.hass;
    if (hass?.connection) {
      setLang(hass);
      store.connect(hass);
      return;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
})();

/* -------------------------------------------------- config processing */

/** Replace [[var]] placeholders. A string that is exactly "[[var]]" takes the raw value. */
const applyVariables = (value, vars) => {
  if (!vars || typeof vars !== "object" || !Object.keys(vars).length) return value;
  const walk = (v) => {
    if (typeof v === "string") {
      const whole = v.match(/^\s*\[\[\s*([\w.-]+)\s*\]\]\s*$/);
      if (whole && whole[1] in vars) return structuredClone(vars[whole[1]]);
      return v.replace(/\[\[\s*([\w.-]+)\s*\]\]/g, (m, name) =>
        name in vars ? (typeof vars[name] === "object" ? JSON.stringify(vars[name]) : String(vars[name])) : m
      );
    }
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(value);
};

/** Mark nested shared cards with the chain of ids, to detect loops. */
const tagNested = (value, chain) => {
  if (Array.isArray(value)) return value.map((v) => tagNested(v, chain));
  if (value && typeof value === "object") {
    const out = Object.fromEntries(Object.entries(value).map(([k, v]) => [k, tagNested(v, chain)]));
    if (out.type === CARD_TYPE) out.__shared_chain = chain;
    return out;
  }
  return value;
};

/** `visibility:` in a shared card's definition becomes a conditional wrapper (createCardElement ignores it). */
const wrapVisibility = (config) => {
  if (!config || !Array.isArray(config.visibility) || !config.visibility.length) return config;
  const { visibility, ...card } = config;
  return { type: "conditional", conditions: visibility, card };
};

const buildInnerConfig = (outer, shared) => {
  const chain = [...(outer.__shared_chain || []), shared.id];
  return tagNested(wrapVisibility(applyVariables(shared.config, outer.variables)), chain);
};

/* --------------------------------------------------------------- card */

class SharedCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement(`${CARD_TAG}-editor`);
  }

  static getStubConfig() {
    return { card_id: store.list()[0]?.id || "" };
  }

  constructor() {
    super();
    this._config = null;
    this._hass = null;
    this._card = null;
    this._key = null;
    // Mirror the inner card's visibility (e.g. a conditional) so the dashboard hides our slot too.
    // Runs before the parent's listener on this element, which then reads our `hidden`.
    this.addEventListener("card-visibility-changed", (ev) => {
      if (ev.target !== this) this._syncHidden(false);
    });
    this._editMode = false;
    this._preview = false;
    this._unsub = null;
  }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error(t("card_id_required"));
    if (!config.card_id) throw new Error(t("card_id_required"));
    this._config = config;
    this._key = null;
    this._update();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    setLang(hass);
    store.connect(hass);
    if (this._card) this._card.hass = hass;
    else if (first) this._update();
  }

  get hass() {
    return this._hass;
  }

  set editMode(v) {
    this._editMode = v;
    if (this._card) this._card.editMode = v;
  }

  set preview(v) {
    this._preview = v;
    if (this._card) this._card.preview = v;
  }

  set layout(v) {
    this._layout = v;
    if (this._card) this._card.layout = v;
  }

  connectedCallback() {
    this.style.display = "block";
    this.style.height = "100%";
    if (!this._unsub) this._unsub = store.listen(() => this._update());
    this._update();
  }

  disconnectedCallback() {
    this._unsub?.();
    this._unsub = null;
  }

  _showMessage(message, kind = "error") {
    const key = `msg:${kind}:${message}`;
    if (this._key === key) return;
    this._key = key;
    this._card = null;
    const card = document.createElement("ha-card");
    const color = kind === "error" ? "var(--error-color, #db4437)" : "var(--secondary-text-color)";
    card.innerHTML = `<div style="padding:16px;color:${color};${kind === "error" ? `border-left:4px solid ${color};` : ""}">${esc(message)}</div>`;
    this.replaceChildren(card);    this._syncHidden(true);
  }

  _update() {
    if (!this._config) return;
    if (!store.loaded) {
      if (!this._card) this._showMessage(t("loading"), "info");
      return;
    }
    if (store.error) return this._showMessage(store.error);

    const shared = store.cards.get(this._config.card_id);
    if (!shared) return this._showMessage(t("not_found", { id: this._config.card_id }));

    const chain = this._config.__shared_chain || [];
    if (chain.includes(shared.id)) {
      return this._showMessage(t("loop", { chain: [...chain, shared.id].join(" → ") }));
    }

    const cfg = buildInnerConfig(this._config, shared);
    const key = JSON.stringify(cfg);
    if (key === this._key && this._card) return;
    this._key = key;

    if (helpersCache) this._build(cfg);
    else
      getHelpers()
        .then(() => this._key === key && this._build(cfg))
        .catch((e) => this._showMessage(String(e?.message || e)));
  }

  _build(cfg) {
    const el = helpersCache.createCardElement(cfg);
    if (this._hass) el.hass = this._hass;
    el.editMode = this._editMode;
    el.preview = this._preview;
    if (this._layout) el.layout = this._layout;
    // createCardElement returns a placeholder for not-yet-loaded custom cards and fires
    // ll-rebuild once they are defined: rebuild ourselves instead of the parent.
    el.addEventListener("ll-rebuild", (ev) => {
      ev.stopPropagation();
      this._key = null;
      this._update();
    });
    this._card = el;
    this.replaceChildren(el);
    this._syncHidden(true);
  }

  _syncHidden(notify) {
    const hidden = Boolean(this._card?.hidden);
    if (hidden === this.hidden) return;
    this.hidden = hidden;
    this.style.display = hidden ? "none" : "";
    if (notify) this.dispatchEvent(new CustomEvent("card-visibility-changed", { detail: { value: !hidden }, bubbles: true, composed: true }));
  }

  getCardSize() {
    return this._card?.getCardSize ? this._card.getCardSize() : 3;
  }

  getGridOptions() {
    const shared = this._config && store.cards.get(this._config.card_id);
    return { ...(this._card?.getGridOptions?.() || {}), ...(shared?.config?.grid_options || {}) };
  }
}

/* ------------------------------------------------------------- editor */

class SharedCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._unsub = null;
  }

  setConfig(config) {
    this._config = config || {};
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    setLang(hass);
    store.connect(hass);
    if (!this._rendered) this._render();
  }

  connectedCallback() {
    if (!this._unsub) this._unsub = store.listen(() => this._render());
  }

  disconnectedCallback() {
    this._unsub?.();
    this._unsub = null;
  }

  _render() {
    this._rendered = true;
    const cards = store.list();
    const current = this._config.card_id || "";
    const options = cards
      .map((c) => `<option value="${esc(c.id)}" ${c.id === current ? "selected" : ""}>${esc(c.name)} (${esc(c.id)})</option>`)
      .join("");
    const missing = current && !store.cards.has(current) ? `<option value="${esc(current)}" selected>${esc(current)} ⚠</option>` : "";
    this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; }
        label { display:block; font-weight:500; margin-bottom:6px; color:var(--primary-text-color); }
        select { width:100%; padding:10px; font-size:16px; border-radius:4px;
          border:1px solid var(--divider-color); background:var(--card-background-color);
          color:var(--primary-text-color); }
        .hint { color:var(--secondary-text-color); font-size:13px; margin-top:12px; line-height:1.4; }
        a { color:var(--primary-color); }
      </style>
      <label for="sel">${t("editor_select")}</label>
      ${
        cards.length || missing
          ? `<select id="sel">${current ? "" : `<option value="" selected disabled>—</option>`}${missing}${options}</select>`
          : `<div class="hint">${t("editor_none")}</div>`
      }
      <div class="hint">${esc(t("editor_vars_hint"))}</div>
      <div class="hint"><a href="${PANEL_PATH}" target="_top">${t("editor_manage")} →</a></div>
    `;
    this.shadowRoot.getElementById("sel")?.addEventListener("change", (ev) => {
      this._config = { ...this._config, card_id: ev.target.value };
      this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
    });
  }
}

/* -------------------------------------------------------------- panel */

const PANEL_CSS = `
  :host { display:block; height:100%; min-height:100vh; container-type:inline-size; background:var(--primary-background-color); color:var(--primary-text-color);
    font-family:var(--paper-font-body1_-_font-family, var(--ha-font-family-body, Roboto, sans-serif)); }
  * { box-sizing:border-box; }
  .toolbar { display:flex; align-items:center; height:var(--header-height, 56px); padding:0 12px; gap:8px;
    background:var(--app-header-background-color, var(--primary-color)); color:var(--app-header-text-color, #fff);
    border-bottom:var(--app-header-border-bottom, none); }
  .toolbar .title { font-size:20px; font-weight:400; margin-left:4px; }
  .layout { display:flex; height:calc(100vh - var(--header-height, 56px)); }
  aside { width:300px; flex-shrink:0; border-right:1px solid var(--divider-color); display:flex; flex-direction:column;
    background:var(--card-background-color); }
  aside .top { padding:12px; display:flex; flex-direction:column; gap:8px; }
  aside ul { list-style:none; margin:0; padding:0 0 12px; overflow:auto; flex:1; }
  aside li { padding:10px 16px; cursor:pointer; border-left:3px solid transparent; }
  aside li:hover { background:var(--secondary-background-color); }
  aside li.active { border-left-color:var(--primary-color); background:var(--secondary-background-color); }
  aside li .n { font-weight:500; }
  aside li .i { font-size:12px; color:var(--secondary-text-color); font-family:monospace; }
  aside .empty { padding:16px; color:var(--secondary-text-color); }
  main { flex:1; overflow:auto; padding:16px 24px 48px; }
  .grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(320px, 1fr)); gap:24px; align-items:start; }
  .placeholder { color:var(--secondary-text-color); padding:48px; text-align:center; }
  .field { margin-bottom:16px; }
  .field label { display:block; font-size:13px; font-weight:500; margin-bottom:6px; color:var(--secondary-text-color); }
  input, textarea { width:100%; font:inherit; padding:10px 12px; border-radius:6px; border:1px solid var(--divider-color);
    background:var(--card-background-color); color:var(--primary-text-color); }
  input:focus, textarea:focus { outline:2px solid var(--primary-color); outline-offset:-1px; }
  input[readonly] { opacity:.7; }
  textarea { font-family:var(--code-font-family, monospace); font-size:14px; min-height:360px; resize:vertical; tab-size:2; }
  .code { border:1px solid var(--divider-color); border-radius:6px; overflow:hidden; background:var(--card-background-color); }
  .code ha-code-editor { --code-mirror-max-height: 70vh; }
  .cfg-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px; }
  .cfg-head label { margin:0; }
  .seg { display:inline-flex; border:1px solid var(--divider-color); border-radius:6px; overflow:hidden; }
  .seg button { background:none; border:none; padding:4px 12px; font-size:13px; cursor:pointer; color:var(--primary-text-color); border-radius:0; }
  .seg button.on { background:var(--primary-color); color:var(--text-primary-color, #fff); }
  .visual.invalid { border-color:var(--error-color, #db4437); box-shadow:0 0 0 1px var(--error-color, #db4437); }
  .visual { border:1px solid var(--divider-color); border-radius:6px; padding:12px; background:var(--card-background-color); }
  .note { font-size:13px; color:var(--secondary-text-color); margin-bottom:6px; }
  .error { color:var(--error-color, #db4437); font-size:14px; margin-top:8px; white-space:pre-wrap; }
  .ok { color:var(--success-color, #43a047); font-size:14px; }
  .actions { display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin:16px 0; }
  .topbar { position:sticky; top:-16px; z-index:2; margin:-16px -24px 16px; padding:12px 24px;
    background:var(--primary-background-color); border-bottom:1px solid var(--divider-color); }
  .topbar .actions { margin:0; }
  .topbar .error:empty { display:none; }
  .topbar .error { margin-top:8px; }
  button { font:inherit; font-weight:500; padding:8px 16px; border-radius:18px; cursor:pointer; border:1px solid transparent; }
  button.primary { background:var(--primary-color); color:var(--text-primary-color, #fff); }
  button.primary:disabled { opacity:.5; cursor:default; }
  button.secondary { background:transparent; color:var(--primary-color); border-color:var(--divider-color); }
  button.danger { background:transparent; color:var(--error-color, #db4437); border-color:var(--divider-color); }
  .spacer { flex:1; }
  h3 { font-size:14px; font-weight:500; color:var(--secondary-text-color); margin:0 0 8px; text-transform:uppercase; letter-spacing:.04em; }
  .preview { min-height:80px; }
  .side { position:sticky; top:60px; display:flex; flex-direction:column; gap:24px; }
  pre.snippet { margin:0; padding:12px; border-radius:6px; background:var(--secondary-background-color);
    font-family:var(--code-font-family, monospace); font-size:13px; overflow:auto; }
  .snip-wrap { position:relative; }
  .snip-wrap button { position:absolute; top:6px; right:6px; padding:4px 10px; font-size:12px; }
  .usages { font-size:14px; }
  .usages ul { margin:4px 0; padding-left:18px; }
  .usages a { color:var(--primary-color); }
  .muted { color:var(--secondary-text-color); font-size:14px; }
  .imp-title { font-size:20px; font-weight:400; margin:0 0 16px; }
  select { width:100%; font:inherit; padding:10px 12px; border-radius:6px; border:1px solid var(--divider-color);
    background:var(--card-background-color); color:var(--primary-text-color); }
  .pick { border:1px solid var(--divider-color); border-radius:6px; max-height:45vh; overflow:auto; background:var(--card-background-color); }
  .pick-group { padding:8px 12px 4px; font-size:12px; font-weight:500; color:var(--secondary-text-color);
    text-transform:uppercase; letter-spacing:.04em; border-top:1px solid var(--divider-color); }
  .pick-group:first-child { border-top:none; }
  .pick-item { padding:8px 12px; cursor:pointer; font-size:14px; border-left:3px solid transparent;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .pick-item:hover { background:var(--secondary-background-color); }
  .pick-item.active { border-left-color:var(--primary-color); background:var(--secondary-background-color); }
  .pick-item.disabled { cursor:default; opacity:.55; }
  .warn { margin:-4px 0 16px; padding:10px 12px; font-size:13px; border-left:3px solid var(--warning-color, #ffa600);
    background:var(--secondary-background-color); display:flex; flex-direction:column; gap:8px; align-items:flex-start; }
  .check { display:flex; gap:8px; align-items:center; font-size:14px; cursor:pointer; }
  .check input { width:auto; }
  .small { font-size:12px; margin:4px 0 0 26px; }
  .hint { font-size:12px; margin-top:4px; color:var(--secondary-text-color); }
  .linkbtn { background:none; border:none; color:var(--primary-color); padding:0; font-size:13px; cursor:pointer; }
  @container (max-width: 760px) {
    .layout { flex-direction:column; height:auto; }
    aside { width:auto; border-right:none; border-bottom:1px solid var(--divider-color); max-height:40vh; }
    main { padding:16px; }
    .topbar { margin:-16px -16px 16px; padding:12px 16px; }
  }
`;

/** Storage-mode dashboards (the only ones we can read and write). */
async function listDashboards(hass) {
  let dashboards = [];
  try {
    dashboards = await hass.callWS({ type: "lovelace/dashboards/list" });
  } catch (e) {
    /* ignore */
  }
  const targets = dashboards.filter((d) => d.mode !== "yaml");
  // Older HA versions don't list the default dashboard; newer ones list it as "lovelace".
  if (!dashboards.some((d) => d.url_path === "lovelace")) {
    targets.unshift({ url_path: null, title: t("default_dashboard") });
  }
  return targets;
}

/** Keys that describe where/how a card sits in a dashboard, not the card itself. */
const LAYOUT_KEYS = ["grid_options", "layout_options", "view_layout", "visibility"];

const cardSummary = (c) => {
  const bits = [c.type];
  const label = c.title || c.name || c.heading || c.entity || c.camera_image;
  if (label && typeof label === "string") bits.push(label);
  else if (Array.isArray(c.entities)) bits.push(`${c.entities.length} entities`);
  else if (Array.isArray(c.cards)) bits.push(`${c.cards.length} cards`);
  else if (typeof c.content === "string") bits.push(c.content.slice(0, 40));
  return bits.join(" · ");
};

/** Best-effort human name for a card: its title, an entity's name, a nested card's title… */
function suggestName(c, hass, depth = 0) {
  if (!c || typeof c !== "object" || depth > 4) return "";
  for (const k of ["title", "name", "heading"]) {
    if (typeof c[k] === "string" && c[k].trim() && !c[k].includes("{{")) return c[k].trim();
  }
  if (c.type === CARD_TYPE && c.card_id) return store.cards.get(c.card_id)?.name || "";
  const entityName = (id) => (typeof id === "string" ? hass?.states?.[id]?.attributes?.friendly_name || id : "");
  if (c.entity) return entityName(c.entity);
  if (c.card) {
    const n = suggestName(c.card, hass, depth + 1);
    if (n) return n;
  }
  if (Array.isArray(c.cards)) {
    for (const child of c.cards) {
      const n = suggestName(child, hass, depth + 1);
      if (n) return n;
    }
  }
  if (Array.isArray(c.entities) && c.entities.length === 1) {
    const e = c.entities[0];
    return entityName(typeof e === "string" ? e : e?.name || e?.entity);
  }
  if (typeof c.content === "string" && depth === 0) {
    const line = c.content.split("\n").map((l) => l.replace(/^[#>*\-\s]+/, "").trim()).find((l) => l && !l.includes("{{"));
    if (line) return line.slice(0, 40);
  }
  if (depth) return "";
  const type = String(c.type || "card").replace(/^custom:/, "").replace(/[-_]/g, " ");
  return type.charAt(0).toUpperCase() + type.slice(1);
}

/** Flatten every card of a dashboard config with its JSON path and nesting depth. */
function collectCards(config) {
  const out = [];
  const walkCard = (card, path, depth, group, parent = null) => {
    if (!card || typeof card !== "object" || !card.type) return;
    const index = out.length;
    out.push({ config: card, path, depth, group, parent });
    if (Array.isArray(card.cards)) card.cards.forEach((c, i) => walkCard(c, [...path, "cards", i], depth + 1, group, index));
    if (card.card && typeof card.card === "object") walkCard(card.card, [...path, "card"], depth + 1, group, index);
  };
  (config?.views || []).forEach((view, vi) => {
    const viewName = `${t("view")}: ${view.title || view.path || vi + 1}`;
    (view.cards || []).forEach((c, i) => walkCard(c, ["views", vi, "cards", i], 0, viewName));
    (view.sections || []).forEach((sec, si) => {
      const secName = `${viewName} › ${t("section")} ${si + 1}`;
      (sec.cards || []).forEach((c, i) => walkCard(c, ["views", vi, "sections", si, "cards", i], 0, secName));
    });
  });
  return out;
}

/** Turn free text into a valid card ID (same rules as HA's slugify, roughly). */
const slugifyId = (text, trimEdges = true) => {
  let out = String(text || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/_+/g, "_");
  if (trimEdges) out = out.replace(/^_|_$/g, "");
  return out;
};

/** Deep-replace references to a shared card ID. Returns true if anything changed. */
function replaceCardRefs(value, oldId, newId) {
  let changed = false;
  const walk = (v) => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== "object") return;
    if (v.type === CARD_TYPE && v.card_id === oldId) {
      v.card_id = newId;
      changed = true;
    }
    Object.values(v).forEach(walk);
  };
  walk(value);
  return changed;
}

/** Point every dashboard reference of oldId to newId. Returns a list of errors. */
async function renameInDashboards(hass, oldId, newId) {
  const errors = [];
  for (const d of await listDashboards(hass)) {
    try {
      const config = await hass.callWS({ type: "lovelace/config", url_path: d.url_path });
      if (config && !config.strategy && replaceCardRefs(config, oldId, newId)) {
        await hass.callWS({ type: "lovelace/config/save", url_path: d.url_path, config });
      }
    } catch (e) {
      if (e?.code === "config_not_found") continue;
      errors.push(`${d.title || d.url_path || "lovelace"}: ${e?.message || e}`);
    }
  }
  return errors;
}

const getAt = (obj, path) => path.reduce((o, k) => (o == null ? undefined : o[k]), obj);
const setAt = (obj, path, value) => {
  const parent = getAt(obj, path.slice(0, -1));
  parent[path[path.length - 1]] = value;
};

/** Walk every storage-mode dashboard and find where each shared card is used. */
async function scanUsages(hass) {
  const usages = {};
  const targets = await listDashboards(hass);
  await Promise.all(
    targets.map(async (d) => {
      let config;
      try {
        config = await hass.callWS({ type: "lovelace/config", url_path: d.url_path });
      } catch (e) {
        return;
      }
      (config?.views || []).forEach((view, idx) => {
        const walk = (v) => {
          if (Array.isArray(v)) return v.forEach(walk);
          if (!v || typeof v !== "object") return;
          if (v.type === CARD_TYPE && v.card_id) {
            const path = `/${d.url_path || "lovelace"}/${view.path || idx}`;
            const label = `${d.title || d.url_path} › ${view.title || view.path || idx + 1}`;
            const list = (usages[v.card_id] ||= []);
            if (!list.some((u) => u.path === path)) list.push({ path, label, count: 0 });
            list.find((u) => u.path === path).count++;
          }
          Object.values(v).forEach(walk);
        };
        walk(view);
      });
    })
  );
  // Shared cards that embed other shared cards.
  for (const card of store.list()) {
    const walk = (v) => {
      if (Array.isArray(v)) return v.forEach(walk);
      if (!v || typeof v !== "object") return;
      if (v.type === CARD_TYPE && v.card_id) {
        const path = `${PANEL_PATH}#${card.id}`;
        const list = (usages[v.card_id] ||= []);
        if (!list.some((u) => u.path === path)) list.push({ path, label: `Shared card › ${card.name}`, count: 0, shared: card.id });
        list.find((u) => u.path === path).count++;
      }
      Object.values(v).forEach(walk);
    };
    walk(card.config);
  }
  return usages;
}

class SharedCardPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._selected = null; // card id, "__new__" or null
    this._draft = null; // { name, card_id, yaml }
    this._dirty = false;
    this._filter = "";
    this._usages = null;
    this._previewTimer = null;
    this._previewSeq = 0;
    this._unsub = null;
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    setLang(hass);
    store.connect(hass);
    if (first) {
      ensureResources(hass);
      this._renderShell();
      this._refreshUsages();
    }
    const menu = this.shadowRoot.querySelector("ha-menu-button");
    if (menu) menu.hass = hass;
    if (this._previewCard) this._previewCard.hass = hass;
    if (this._codeEditor && "hass" in this._codeEditor) this._codeEditor.hass = hass;
    if (this._visualEditor) this._visualEditor.hass = hass;
  }

  set narrow(v) {
    this._narrow = v;
    const menu = this.shadowRoot.querySelector("ha-menu-button");
    if (menu) menu.narrow = v;
  }

  set panel(v) {
    this._panel = v;
  }

  set route(v) {
    this._route = v;
  }

  connectedCallback() {
    if (!this._unsub) this._unsub = store.listen((msg) => this._onStoreChange(msg));
    this._beforeUnload = (e) => {
      if (this._dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", this._beforeUnload);
    // Some container cards (simple-swipe-card, …) open nested editors in a hui-dialog-edit-card
    // appended to <body>, outside <home-assistant>: there its pickers get no translations and stay
    // blank. Adopt such dialogs into the panel so they live inside the app again.
    this._dialogObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.localName !== "hui-dialog-edit-card" || node.parentNode !== document.body) continue;
          this.shadowRoot.appendChild(node);
          node.addEventListener("dialog-closed", () => setTimeout(() => node.remove(), 500), { once: true });
        }
      }
    });
    this._dialogObserver.observe(document.body, { childList: true });
  }

  disconnectedCallback() {
    this._unsub?.();
    this._unsub = null;
    window.removeEventListener("beforeunload", this._beforeUnload);
    this._dialogObserver?.disconnect();
    this._dialogObserver = null;
  }

  _onStoreChange(msg) {
    if (!this._hass) return;
    this._renderList();
    if (!msg || msg.action === "init") {
      if (!this._draft) this._renderEditor();
      return;
    }
    if (msg.card?.id !== this._selected) return;
    if (msg.action === "deleted" && this._renaming === msg.card.id) return;
    if (msg.action === "deleted") {
      this._select(null, true);
    } else if (!this._dirty && (msg.card.yaml !== this._draft?.yaml || msg.card.name !== this._draft?.name)) {
      this._loadDraft(this._selected);
      this._renderEditor();
    }
  }

  /* ---- layout */

  _renderShell() {
    this.shadowRoot.innerHTML = `
      <style>${PANEL_CSS}</style>
      <div class="toolbar">
        <ha-menu-button></ha-menu-button>
        <div class="title">${t("panel_title")}</div>
      </div>
      <div class="layout">
        <aside>
          <div class="top">
            <button class="primary" id="new">+ ${t("new_card")}</button>
            <button class="secondary" id="import">⇣ ${t("import")}</button>
            <input id="search" type="search" placeholder="${t("search")}">
          </div>
          <ul id="list"></ul>
        </aside>
        <main id="main"></main>
      </div>
    `;
    const menu = this.shadowRoot.querySelector("ha-menu-button");
    menu.hass = this._hass;
    menu.narrow = this._narrow;
    this.shadowRoot.getElementById("new").addEventListener("click", () => this._select("__new__"));
    this.shadowRoot.getElementById("import").addEventListener("click", () => this._select("__import__"));
    this.shadowRoot.getElementById("search").addEventListener("input", (e) => {
      this._filter = e.target.value.toLowerCase();
      this._renderList();
    });
    this._renderList();
    this._renderEditor();
  }

  _renderList() {
    const ul = this.shadowRoot.getElementById("list");
    if (!ul) return;
    const cards = store.list().filter((c) => !this._filter || c.name.toLowerCase().includes(this._filter) || c.id.includes(this._filter));
    if (!store.list().length) {
      ul.innerHTML = `<div class="empty">${store.error ? esc(store.error) : t("empty_list")}</div>`;
      return;
    }
    ul.innerHTML = cards
      .map(
        (c) => `<li data-id="${esc(c.id)}" class="${c.id === this._selected ? "active" : ""}">
          <div class="n">${esc(c.name)}</div><div class="i">${esc(c.id)} · ${esc(c.config?.type || "")}</div></li>`
      )
      .join("");
    ul.querySelectorAll("li").forEach((li) => li.addEventListener("click", () => this._select(li.dataset.id)));
  }

  _select(id, force = false) {
    if (id === this._selected && !force) return;
    if (this._dirty && !force && !confirm(t("confirm_discard"))) return;
    this._selected = id;
    this._dirty = false;
    this._loadDraft(id);
    this._renderList();
    this._renderEditor();
  }

  _loadDraft(id) {
    this._modeOverride = null;
    if (id === "__import__") {
      this._draft = { import: true };
      if (!this._imp) this._imp = { dashboards: null, dash: null, config: null, cards: [], index: null, name: "", card_id: "", replace: true, moveVis: true };
    } else if (id === "__new__") {
      this._draft = { name: "", card_id: "", yaml: "type: entities\nentities:\n  - sun.sun\n" };
    } else if (id && store.cards.has(id)) {
      const c = store.cards.get(id);
      this._draft = { name: c.name, card_id: c.id, yaml: c.yaml };
    } else {
      this._draft = null;
      this._selected = null;
    }
  }

  /* ---- editor */

  _renderEditor() {
    const main = this.shadowRoot.getElementById("main");
    if (!main) return;
    this._previewCard = null;
    this._codeEditor = null;
    this._visualEditor = null;
    if (!this._draft) {
      main.innerHTML = `<div class="placeholder">${store.loaded ? t("select_hint") : t("loading")}</div>`;
      return;
    }
    if (this._selected === "__import__") return this._renderImport(main);
    const isNew = this._selected === "__new__";
    main.innerHTML = `
      <div class="topbar">
        <div class="actions">
          <button class="primary" id="save">${isNew ? t("create") : t("save")}</button>
          ${isNew ? "" : `<button class="secondary" id="dup">${t("duplicate")}</button>`}
          <span class="ok" id="status"></span>
          <span class="spacer"></span>
          ${isNew ? "" : `<button class="danger" id="del">${t("delete")}</button>`}
        </div>
        <div class="error" id="save-error"></div>
      </div>
      <div class="grid">
        <div>
          <div class="field">
            <label for="name">${t("name")}</label>
            <input id="name" value="${esc(this._draft.name)}" autocomplete="off">
          </div>
          <div class="field">
            <label for="cid">${t("id")}</label>
            <input id="cid" value="${esc(this._draft.card_id)}" ${isNew ? `placeholder="${esc(slugifyId(this._draft.name) || t("id_auto"))}"` : ""} autocomplete="off" spellcheck="false">
            <div class="hint">${t("id_hint")}</div>
          </div>
          <div class="field">
            <div class="cfg-head">
              <label>${t("config")}</label>
              <div class="seg" id="mode">
                <button data-mode="visual">${t("mode_visual")}</button>
                <button data-mode="code">${t("mode_code")}</button>
              </div>
            </div>
            <div class="note" id="editor-note"></div>
            <div id="editor-box"></div>
            <div class="error" id="yaml-error"></div>
          </div>
        </div>
        <div class="side">
          ${
            isNew
              ? ""
              : `<div>
            <h3>${t("usage")}</h3>
            <div class="snip-wrap"><pre class="snippet" id="snippet"></pre><button class="secondary" id="copy">${t("copy")}</button></div>
          </div>`
          }
          <div>
            <h3>${t("preview")}</h3>
            <div class="preview" id="preview"></div>
          </div>
          ${isNew ? "" : `<div class="usages" id="usages"></div>`}
        </div>
      </div>
    `;

    const $ = (id) => this.shadowRoot.getElementById(id);
    $("name").addEventListener("input", (e) => {
      this._draft.name = e.target.value;
      if (isNew) $("cid").placeholder = slugifyId(e.target.value) || t("id_auto");
      this._markDirty();
    });
    $("cid").addEventListener("input", (e) => {
      const clean = slugifyId(e.target.value, false);
      if (clean !== e.target.value) e.target.value = clean;
      this._draft.card_id = clean;
      this._markDirty();
    });
    $("cid").addEventListener("change", (e) => {
      e.target.value = this._draft.card_id = slugifyId(e.target.value);
    });
    $("save").addEventListener("click", () => this._save());
    $("dup")?.addEventListener("click", () => this._duplicate());
    $("del")?.addEventListener("click", () => this._delete());
    $("copy")?.addEventListener("click", () => {
      navigator.clipboard?.writeText($("snippet").textContent);
      $("copy").textContent = t("copied");
      setTimeout(() => $("copy") && ($("copy").textContent = t("copy")), 1500);
    });
    if (!isNew) {
      $("snippet").textContent = `type: ${CARD_TYPE}\ncard_id: ${this._draft.card_id}`;
      this._renderUsages();
    }

    $("mode").querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => this._setMode(b.dataset.mode, true))
    );
    this._mountEditor();
    this._schedulePreview(0);
  }

  get _mode() {
    return this._modeOverride || localStorage.getItem(MODE_KEY) || "visual";
  }

  /** Switch between the visual editor and the code editor, converting the draft as needed. */
  async _setMode(mode, remember) {
    if (remember) {
      localStorage.setItem(MODE_KEY, mode);
      this._modeOverride = null;
    }
    if (mode === "code" && this._draft?.config && this._draft.yamlStale) {
      try {
        const { yaml } = await this._hass.callWS({ type: `${WS}/dump_yaml`, config: this._draft.config });
        this._draft.yaml = yaml;
        this._draft.yamlStale = false;
      } catch (e) {
        this._setNote(String(e?.message || e));
        return;
      }
    }
    if (!remember) this._modeOverride = mode;
    this._mountEditor();
  }

  /**
   * Show a config error under the editor. In the code editor, a YAML syntax error with a position
   * is also marked on its line (red dot in the gutter + underline), like HA's own YAML editors;
   * the visual editor gets a red outline instead.
   */
  _setYamlError(text, mark = null) {
    const err = this.shadowRoot.getElementById("yaml-error");
    if (err) err.textContent = text || "";
    const box = this.shadowRoot.querySelector("#editor-box > div");
    box?.classList.toggle("invalid", Boolean(text) && box.classList.contains("visual"));
    const ed = this._codeEditor;
    if (ed && "error" in ed) ed.error = Boolean(text); // HA's red border around the text area
    if (!ed?.setYamlError) return;
    if (!text || !mark) return ed.setYamlError(null);
    const lines = (this._draft?.yaml || "").split("\n");
    let position = 0;
    for (let i = 0; i < Math.min(mark.line, lines.length); i++) position += lines[i].length + 1;
    position += Math.min(mark.column, (lines[mark.line] || "").length);
    const reason = String(text).split("\n")[0];
    ed.setYamlError({ reason, mark: { position, line: mark.line, column: mark.column } });
  }

  _setNote(text) {
    const n = this.shadowRoot.getElementById("editor-note");
    if (n) n.textContent = text || "";
  }

  _mountEditor() {
    const box = this.shadowRoot.getElementById("editor-box");
    if (!box || !this._draft) return;
    const mode = this._mode;
    this.shadowRoot
      .querySelectorAll("#mode button")
      .forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
    this._setNote("");
    this._codeEditor = null;
    this._visualEditor = null;
    const container = document.createElement("div");
    box.replaceChildren(container);
    container.classList.toggle(
      "invalid",
      mode === "visual" && Boolean(this.shadowRoot.getElementById("yaml-error")?.textContent)
    );
    if (mode === "visual") this._mountVisualEditor(container);
    else {
      this._draft.config = null; // the code is the source of truth from now on
      container.classList.add("code");
      this._mountCodeEditor(container);
    }
  }

  async _mountVisualEditor(container) {
    container.classList.add("visual");
    container.innerHTML = `<span class="muted">${t("loading")}</span>`;
    const draft = this._draft;
    if (!draft.config) {
      try {
        ({ config: draft.config } = await this._hass.callWS({ type: `${WS}/parse_yaml`, yaml: draft.yaml }));
        draft.yamlStale = false;
      } catch (e) {
        if (this._draft !== draft) return;
        await this._setMode("code", false);
        return this._setNote(t("visual_parse_error", { error: e?.message || e }));
      }
    }
    try {
      await ensureCardEditor();
      await whenCardDefined(draft.config?.type);
    } catch (e) {
      if (this._draft !== draft) return;
      await this._setMode("code", false);
      return this._setNote(t("visual_load_error", { error: e?.message || e }));
    }
    if (this._draft !== draft || !container.isConnected) return;
    const ed = document.createElement("hui-card-element-editor");
    ed.hass = this._hass;
    ed.lovelace = { views: [] }; // a dashboard config; editors only peek at it
    ed.showVisibilityTab = true;
    ed.value = draft.config;
    ed.addEventListener("config-changed", (e) => {
      e.stopPropagation();
      const err = this.shadowRoot.getElementById("yaml-error");
      if (e.detail.error) {
        this._setYamlError(String(e.detail.error));
        return;
      }
      this._setYamlError("");
      const config = e.detail.config;
      if (JSON.stringify(config) === JSON.stringify(draft.config)) return;
      draft.config = config;
      draft.yamlStale = true;
      ed.value = config;
      this._markDirty();
      this._schedulePreview(150);
    });
    ed.addEventListener("GUImode-changed", (e) => {
      e.stopPropagation();
      if (e.detail.guiModeAvailable === false && this._draft === draft) {
        this._setMode("code", false).then(() => this._setNote(t("visual_unavailable")));
      }
    });
    container.replaceChildren(ed);
    this._visualEditor = ed;
  }

  _mountCodeEditor(container) {
    const onChange = (value) => {
      if (value === this._draft.yaml) return;
      this._draft.yaml = value;
      this._draft.config = null;
      this._markDirty();
      this._schedulePreview();
    };
    if (customElements.get("ha-code-editor")) {
      const ed = document.createElement("ha-code-editor");
      ed.mode = "yaml";
      ed.lint = true; // gutter for the error markers set by _setYamlError
      ed.hass = this._hass;
      ed.autocompleteEntities = true;
      ed.autocompleteIcons = true;
      ed.value = this._draft.yaml;
      ed.addEventListener("value-changed", (e) => {
        e.stopPropagation();
        onChange(e.detail.value);
      });
      container.appendChild(ed);
      this._codeEditor = ed;
    } else {
      const ta = document.createElement("textarea");
      ta.spellcheck = false;
      ta.value = this._draft.yaml;
      ta.addEventListener("input", () => onChange(ta.value));
      ta.addEventListener("keydown", (e) => {
        if (e.key === "Tab") {
          e.preventDefault();
          ta.setRangeText("  ", ta.selectionStart, ta.selectionEnd, "end");
          onChange(ta.value);
        }
      });
      container.style.border = "none";
      container.appendChild(ta);
      this._codeEditor = ta;
    }
  }

  _markDirty() {
    this._dirty = true;
    const s = this.shadowRoot.getElementById("status");
    if (s) s.textContent = "";
  }

  _schedulePreview(delay = 500) {
    clearTimeout(this._previewTimer);
    this._previewTimer = setTimeout(() => this._updatePreview(), delay);
  }

  async _updatePreview() {
    const seq = ++this._previewSeq;
    const box = this.shadowRoot.getElementById("preview");
    const err = this.shadowRoot.getElementById("yaml-error");
    if (!box || !this._draft) return;
    let config = this._draft.config;
    try {
      if (!config) {
        const res = await this._hass.callWS({ type: `${WS}/parse_yaml`, yaml: this._draft.yaml, details: true });
        if (res.error) {
          if (seq === this._previewSeq) this._setYamlError(res.error.message, res.error.mark);
          return;
        }
        config = res.config;
      }
    } catch (e) {
      if (seq === this._previewSeq) this._setYamlError(e.message || String(e));
      return;
    }
    if (seq !== this._previewSeq) return;
    if (!config.type) {
      this._setYamlError("type: ?");
      return;
    }
    this._setYamlError("");
    let helpers;
    try {
      helpers = await getHelpers();
    } catch (e) {
      if (seq === this._previewSeq) err.textContent = String(e?.message || e);
      return;
    }
    if (seq !== this._previewSeq) return;
    const cfg = tagNested(wrapVisibility(config), this._selected && this._selected !== "__new__" ? [this._selected] : []);
    const el = helpers.createCardElement(cfg);
    el.hass = this._hass;
    el.preview = true;
    el.addEventListener("ll-rebuild", (ev) => {
      ev.stopPropagation();
      this._schedulePreview(0);
    });
    this._previewCard = el;
    box.replaceChildren(el);
  }

  async _refreshUsages() {
    this._usages = null;
    this._renderUsages();
    try {
      this._usages = await scanUsages(this._hass);
    } catch (e) {
      this._usages = {};
    }
    this._renderUsages();
  }

  _renderUsages() {
    const box = this.shadowRoot.getElementById("usages");
    if (!box || !this._draft) return;
    if (this._usages === null) {
      box.innerHTML = `<span class="muted">${t("scanning")}</span>`;
      return;
    }
    const list = this._usages[this._draft.card_id] || [];
    box.innerHTML = `
      <h3>${t("used_in")}</h3>
      ${
        list.length
          ? `<ul>${list.map((u) => `<li><a href="${esc(u.path)}" ${u.shared ? `data-shared="${esc(u.shared)}"` : `target="_top"`}>${esc(u.label)}</a>${u.count > 1 ? ` ×${u.count}` : ""}</li>`).join("")}</ul>`
          : `<div class="muted">${t("not_used")}</div>`
      }
      <button class="linkbtn" id="rescan">${t("rescan")}</button>
    `;
    box.querySelector("#rescan").addEventListener("click", () => this._refreshUsages());
    box.querySelectorAll("a[data-shared]").forEach((el) =>
      el.addEventListener("click", (e) => {
        e.preventDefault();
        this._select(el.dataset.shared);
      })
    );
  }

  /* ---- import from dashboard */

  async _renderImport(main) {
    const imp = this._imp;
    if (!imp.dashboards) {
      main.innerHTML = `<div class="placeholder">${t("loading")}</div>`;
      imp.dashboards = await listDashboards(this._hass);
      for (const d of imp.dashboards) {
        await this._loadImportDashboard(d.url_path ?? "");
        if (imp.cards.length) break;
      }
      if (!imp.cards.length && imp.dashboards.length) await this._loadImportDashboard(imp.dashboards[0].url_path ?? "");
      if (this._selected === "__import__") this._renderImport(main);
      return;
    }
    const dashOptions = imp.dashboards
      .map((d) => {
        const key = d.url_path ?? "";
        return `<option value="${esc(key)}" ${key === imp.dash ? "selected" : ""}>${esc(d.title || d.url_path)}</option>`;
      })
      .join("");

    let listHtml;
    if (imp.config?.strategy) {
      listHtml = `<div class="muted">${t("import_strategy")}</div>`;
    } else if (!imp.cards.length) {
      listHtml = `<div class="muted">${t("import_none")}</div>`;
    } else {
      let lastGroup = null;
      listHtml = `<div class="pick">${imp.cards
        .map((c, i) => {
          const header = c.group !== lastGroup ? `<div class="pick-group">${esc(c.group)}</div>` : "";
          lastGroup = c.group;
          const shared = c.config.type === CARD_TYPE;
          const label = shared ? `Shared card › ${store.cards.get(c.config.card_id)?.name || c.config.card_id}` : cardSummary(c.config);
          return `${header}<div class="pick-item ${i === imp.index ? "active" : ""} ${shared ? "disabled" : ""}" data-i="${i}"
            style="padding-left:${12 + c.depth * 20}px">${c.depth ? "↳ " : ""}${esc(label)}${
              shared ? ` <span class="muted">(${t("import_already")})</span>` : ""
            }</div>`;
        })
        .join("")}</div>`;
    }

    main.innerHTML = `
      <div class="grid">
        <div>
          <h2 class="imp-title">${t("import_title")}</h2>
          <div class="field">
            <label for="dash">${t("import_dashboard")}</label>
            <select id="dash">${dashOptions}</select>
          </div>
          <div class="field">
            <label>${t("import_pick")}</label>
            ${listHtml}
          </div>
          <div class="warn" id="parent-warn" style="display:none"></div>
          <div class="field">
            <label for="iname">${t("name")}</label>
            <input id="iname" value="${esc(imp.name)}" autocomplete="off">
          </div>
          <div class="field">
            <label for="icid">${t("id")}</label>
            <input id="icid" value="${esc(imp.card_id)}" placeholder="${esc(slugifyId(imp.name) || t("id_auto"))}" autocomplete="off" spellcheck="false">
          </div>
          <label class="check"><input type="checkbox" id="replace" ${imp.replace ? "checked" : ""}> ${t("import_replace")}</label>
          <div class="muted small">${t("import_replace_hint")}</div>
          <label class="check" id="move-vis-row" style="margin-top:8px;${this._importHasVis() ? "" : "display:none"}"><input type="checkbox" id="move-vis" ${imp.moveVis ? "checked" : ""}> ${t("import_move_vis")}</label>
          <div class="actions">
            <button class="primary" id="do-import" ${imp.index === null ? "disabled" : ""}>${t("import_btn")}</button>
          </div>
          <div class="error" id="save-error"></div>
        </div>
        <div class="side">
          <div>
            <h3>${t("preview")}</h3>
            <div class="preview" id="preview"></div>
          </div>
        </div>
      </div>
    `;
    const $ = (id) => this.shadowRoot.getElementById(id);
    $("dash").addEventListener("change", async (e) => {
      await this._loadImportDashboard(e.target.value);
      this._renderImport(main);
    });
    const pick = (i) => {
        const el = main.querySelector(`.pick-item[data-i="${i}"]`);
        imp.index = i;
        const c = imp.cards[imp.index].config;
        imp.name = suggestName(c, this._hass);
        main.querySelectorAll(".pick-item.active").forEach((x) => x.classList.remove("active"));
        el?.classList.add("active");
        el?.scrollIntoView({ block: "nearest" });
        const warn = $("parent-warn");
        const parentIdx = this._importTemplateParent(i);
        if (parentIdx !== null) {
          const parentType = String(imp.cards[parentIdx].config.type).replace(/^custom:/, "");
          warn.innerHTML = `<div>${esc(t("import_parent_warn", { parent: parentType }))}</div>
            <button class="secondary" id="pick-parent">${t("import_parent_btn")}</button>`;
          warn.style.display = "";
          warn.querySelector("#pick-parent").addEventListener("click", () => pick(parentIdx));
        } else {
          warn.style.display = "none";
          warn.innerHTML = "";
        }
        $("iname").value = imp.name;
        $("move-vis-row").style.display = this._importHasVis() ? "" : "none";
        imp.card_id = "";
        $("icid").value = "";
        $("icid").placeholder = slugifyId(imp.name) || t("id_auto");
        $("do-import").disabled = false;
        this._renderImportPreview();
    };
    main.querySelectorAll(".pick-item:not(.disabled)").forEach((el) =>
      el.addEventListener("click", () => pick(Number(el.dataset.i)))
    );
    $("iname").addEventListener("input", (e) => {
      imp.name = e.target.value;
      $("icid").placeholder = slugifyId(imp.name) || t("id_auto");
    });
    $("icid").addEventListener("input", (e) => {
      const clean = slugifyId(e.target.value, false);
      if (clean !== e.target.value) e.target.value = clean;
      imp.card_id = clean;
    });
    $("replace").addEventListener("change", (e) => (imp.replace = e.target.checked));
    $("move-vis").addEventListener("change", (e) => (imp.moveVis = e.target.checked));
    $("do-import").addEventListener("click", () => this._doImport());
    this._renderImportPreview();
  }

  /** If the card at index i uses ${…} placeholders filled in by an outer card, return that card's index. */
  _importTemplateParent(i) {
    const cards = this._imp.cards;
    const card = cards[i];
    if (card.parent === null || !JSON.stringify(card.config).includes("${")) return null;
    // Prefer the nearest ancestor that defines variables (config-template-card & co.), else the direct parent.
    for (let p = card.parent; p !== null; p = cards[p].parent) {
      if (cards[p].config.variables) return p;
    }
    return card.parent;
  }

  _importHasVis() {
    const imp = this._imp;
    const v = imp?.index !== null && imp?.index !== undefined ? imp.cards[imp.index]?.config?.visibility : null;
    return Array.isArray(v) && v.length > 0;
  }

  async _loadImportDashboard(key) {
    const imp = this._imp;
    imp.dash = key;
    imp.index = null;
    imp.name = "";
    imp.card_id = "";
    try {
      imp.config = await this._hass.callWS({ type: "lovelace/config", url_path: key || null });
    } catch (e) {
      imp.config = null;
    }
    imp.cards = imp.config && !imp.config.strategy ? collectCards(imp.config) : [];
  }

  async _renderImportPreview() {
    const box = this.shadowRoot.getElementById("preview");
    const imp = this._imp;
    if (!box || imp.index === null) return;
    const cfg = { ...imp.cards[imp.index].config };
    LAYOUT_KEYS.forEach((k) => delete cfg[k]);
    let helpers;
    try {
      helpers = await getHelpers();
    } catch (e) {
      return;
    }
    const el = helpers.createCardElement(cfg);
    el.hass = this._hass;
    el.preview = true;
    el.addEventListener("ll-rebuild", (ev) => {
      ev.stopPropagation();
      this._renderImportPreview();
    });
    this._previewCard = el;
    box.replaceChildren(el);
  }

  async _doImport() {
    const imp = this._imp;
    this._showSaveError(null);
    if (imp.index === null) return this._showSaveError(t("import_select_first"));
    const src = imp.cards[imp.index];
    const inner = structuredClone(src.config);
    const outer = {};
    const keepVis = imp.moveVis && this._importHasVis();
    for (const k of LAYOUT_KEYS) {
      if (k === "visibility" && keepVis) continue;
      if (k in inner) {
        outer[k] = inner[k];
        delete inner[k];
      }
    }
    const btn = this.shadowRoot.getElementById("do-import");
    btn.disabled = true;
    const urlPath = imp.dash || null;
    let fresh = null;
    if (imp.replace) {
      // Check for concurrent edits before creating anything.
      try {
        fresh = await this._hass.callWS({ type: "lovelace/config", url_path: urlPath });
      } catch (e) {
        btn.disabled = false;
        return this._showSaveError(e);
      }
      if (JSON.stringify(getAt(fresh, src.path)) !== JSON.stringify(src.config)) {
        await this._loadImportDashboard(imp.dash);
        this._renderImport(this.shadowRoot.getElementById("main"));
        return this._showSaveError(t("import_changed"));
      }
    }
    let card;
    try {
      const msg = { type: `${WS}/create`, name: imp.name || cardSummary(inner), config: inner };
      const id = slugifyId(imp.card_id);
      if (id) msg.card_id = id;
      card = await this._hass.callWS(msg);
      store.cards.set(card.id, card);
    } catch (e) {
      btn.disabled = false;
      return this._showSaveError(e);
    }
    let warning = null;
    if (fresh) {
      try {
        setAt(fresh, src.path, { type: CARD_TYPE, card_id: card.id, ...outer });
        await this._hass.callWS({ type: "lovelace/config/save", url_path: urlPath, config: fresh });
      } catch (e) {
        warning = t("import_partial", { error: e?.message || String(e) });
      }
    }
    // Reset the import state so the next import reloads the (now changed) dashboard.
    this._imp = null;
    this._dirty = false;
    this._selected = card.id;
    this._loadDraft(card.id);
    this._renderList();
    this._renderEditor();
    this._refreshUsages();
    const s = this.shadowRoot.getElementById("status");
    if (s) s.textContent = `✓ ${t("import_done")}`;
    if (warning) this._showSaveError(warning);
  }

  /* ---- actions */

  _showSaveError(e) {
    const el = this.shadowRoot.getElementById("save-error");
    if (el) el.textContent = e ? e.message || String(e) : "";
  }

  _draftPayload() {
    return this._draft.config ? { config: this._draft.config } : { yaml: this._draft.yaml };
  }

  async _save() {
    this._showSaveError(null);
    let renameWarning = null;
    const btn = this.shadowRoot.getElementById("save");
    btn.disabled = true;
    try {
      let card;
      if (this._selected === "__new__") {
        const msg = { type: `${WS}/create`, name: this._draft.name, ...this._draftPayload() };
        const id = slugifyId(this._draft.card_id);
        if (id) msg.card_id = id;
        card = await this._hass.callWS(msg);
      } else {
        const oldId = this._selected;
        const newId = slugifyId(this._draft.card_id);
        const msg = { type: `${WS}/update`, card_id: oldId, name: this._draft.name, ...this._draftPayload() };
        if (newId && newId !== oldId) {
          if (this._usages === null) this._usages = await scanUsages(this._hass);
          const count = (this._usages[oldId] || []).filter((u) => !u.shared).reduce((n, u) => n + u.count, 0);
          if (count && !confirm(t("confirm_rename", { old: oldId, new: newId, count }))) return;
          msg.new_card_id = newId;
          this._renaming = oldId;
        }
        try {
          card = await this._hass.callWS(msg);
        } finally {
          this._renaming = null;
        }
        if (msg.new_card_id) {
          store.cards.delete(oldId);
          const errors = await renameInDashboards(this._hass, oldId, card.id);
          if (errors.length) renameWarning = t("rename_partial", { error: errors.join("; ") });
        }
      }
      // Make sure the store has it before switching (the event may arrive later).
      store.cards.set(card.id, card);
      this._dirty = false;
      this._selected = card.id;
      this._loadDraft(card.id);
      this._renderList();
      this._renderEditor();
      const s = this.shadowRoot.getElementById("status");
      if (s) s.textContent = `✓ ${t("saved")}`;
      if (renameWarning) this._showSaveError(renameWarning);
      this._refreshUsages();
    } catch (e) {
      this._showSaveError(e);
    } finally {
      const b = this.shadowRoot.getElementById("save");
      if (b) b.disabled = false;
    }
  }

  _duplicate() {
    if (this._dirty && !confirm(t("confirm_discard"))) return;
    const src = store.cards.get(this._selected);
    if (!src) return;
    this._selected = "__new__";
    this._draft = { name: `${src.name} ${t("copy_suffix")}`, card_id: "", yaml: src.yaml };
    this._dirty = true;
    this._renderList();
    this._renderEditor();
  }

  async _delete() {
    const card = store.cards.get(this._selected);
    if (!card) return;
    const used = (this._usages?.[card.id] || []).reduce((n, u) => n + u.count, 0);
    const question = used ? t("confirm_delete_used", { name: card.name, count: used }) : t("confirm_delete", { name: card.name });
    if (!confirm(question)) return;
    try {
      await this._hass.callWS({ type: `${WS}/delete`, card_id: card.id });
      store.cards.delete(card.id);
      this._select(null, true);
    } catch (e) {
      this._showSaveError(e);
    }
  }
}

/* ---------------------------------------------------------- register */

const define = (tag, cls) => {
  if (customElements.get(tag)) return;
  try {
    customElements.define(tag, cls);
  } catch (e) {
    console.warn(`shared-card: could not define <${tag}>`, e);
  }
};
const defineAll = () => {
  define(CARD_TAG, SharedCard);
  define(`${CARD_TAG}-editor`, SharedCardEditor);
  define("shared-card-panel", SharedCardPanel);
};

// Extra modules can run before the HA app boots, and the app may swap
// window.customElements for a (scoped-registry) polyfill while booting, which
// drops anything defined earlier. Wait for the app element before defining.
(async () => {
  for (let i = 0; i < 300 && !customElements.get("home-assistant"); i++) {
    await new Promise((r) => setTimeout(r, 50));
  }
  defineAll();
  // Safety net: if the registry was replaced after all, define again.
  const registry = window.customElements;
  setTimeout(() => {
    if (window.customElements !== registry || !customElements.get(CARD_TAG)) defineAll();
  }, 5000);
})();

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === CARD_TAG)) {
  window.customCards.push({
    type: CARD_TAG,
    name: t("card_name"),
    description: t("card_description"),
    preview: false,
    documentationURL: "https://github.com/diogocaseca/ha-shared-card",
  });
}

console.info("%c SHARED-CARD %c loaded ", "background:#03a9f4;color:#fff;border-radius:3px 0 0 3px", "background:#555;color:#fff;border-radius:0 3px 3px 0");
