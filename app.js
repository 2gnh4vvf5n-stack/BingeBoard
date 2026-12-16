const STORAGE_KEY = "bingeboard_v1";

const DEFAULT_DATA = {
  version: 1,
  platforms: [
    {
      id: "canal-plus",
      name: "Canal+",
      url: "https://www.canalplus.com",
      searchUrl: "https://www.canalplus.com/recherche/?q=",
      color: "#1a1d24",
      status: "active",
      price: 19.99,
      billingCycle: "monthly",
      renewalDay: 15,
      note: ""
    },
    {
      id: "disney-plus",
      name: "Disney+",
      url: "https://www.disneyplus.com",
      searchUrl: "https://www.disneyplus.com/search?q=",
      color: "#113ccf",
      status: "active",
      price: 9.99,
      billingCycle: "monthly",
      renewalDay: 1,
      note: ""
    },
    {
      id: "netflix",
      name: "Netflix",
      url: "https://www.netflix.com",
      searchUrl: "https://www.netflix.com/search?q=",
      color: "#b81d24",
      status: "paused",
      price: 13.49,
      billingCycle: "monthly",
      renewalDay: 10,
      note: ""
    },
    {
      id: "prime-video",
      name: "Prime Video",
      url: "https://www.primevideo.com",
      searchUrl: "https://www.primevideo.com/search/ref=atv_sr_sug?phrase=",
      color: "#00a8e1",
      status: "active",
      price: 6.99,
      billingCycle: "monthly",
      renewalDay: 5,
      note: ""
    },
    {
      id: "apple-tv",
      name: "Apple TV+",
      url: "https://tv.apple.com",
      searchUrl: "https://tv.apple.com/search?term=",
      color: "#2b303a",
      status: "paused",
      price: 9.99,
      billingCycle: "monthly",
      renewalDay: 20,
      note: ""
    },
    {
      id: "youtube",
      name: "YouTube",
      url: "https://www.youtube.com",
      searchUrl: "https://www.youtube.com/results?search_query=",
      color: "#c4302b",
      status: "active",
      price: 0,
      billingCycle: "monthly",
      renewalDay: 1,
      note: ""
    },
    {
      id: "twitch",
      name: "Twitch",
      url: "https://www.twitch.tv",
      searchUrl: "https://www.twitch.tv/search?term=",
      color: "#6441a5",
      status: "active",
      price: 0,
      billingCycle: "monthly",
      renewalDay: 1,
      note: ""
    }
  ],
  watchlist: [
    {
      id: "item-demo-1",
      title: "Exemple de série en cours",
      platformId: "disney-plus",
      type: "series",
      status: "watching",
      season: 1,
      episode: 1,
      note: ""
    }
  ]
};

let state = loadState();
let currentWatchlistFilter = "all";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = structuredClone(DEFAULT_DATA);
      saveState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    return {
      version: 1,
      platforms: Array.isArray(parsed.platforms) ? parsed.platforms : structuredClone(DEFAULT_DATA.platforms),
      watchlist: Array.isArray(parsed.watchlist) ? parsed.watchlist : []
    };
  } catch (err) {
    console.error("Erreur de lecture localStorage :", err);
    return structuredClone(DEFAULT_DATA);
  }
}

function saveState(nextState = state) {
  state = nextState;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getPlatformById(id) {
  return state.platforms.find((p) => p.id === id);
}

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// --- Navigation par onglets ---
function initTabs() {
  const buttons = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      buttons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", String(isActive));
      });
      panels.forEach((panel) => {
        panel.classList.toggle("active", panel.id === `tab-${target}`);
      });
    });
  });
}

// --- Onglet 1 : Hub ---
function renderHub() {
  const grid = document.getElementById("hub-grid");
  const query = (document.getElementById("quick-search")?.value || "").trim();

  grid.innerHTML = state.platforms
    .map((platform) => {
      const isActive = platform.status === "active";
      const targetUrl = query && platform.searchUrl
        ? `${platform.searchUrl}${encodeURIComponent(query)}`
        : platform.url;

      return `
        <article class="summary-box" style="margin-bottom:0; opacity:${isActive ? "1" : "0.6"}; border-left:4px solid ${escapeHtml(platform.color || "#6c8cff")};">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
            <strong>${escapeHtml(platform.name)}</strong>
            <span class="subtitle">${isActive ? "Actif" : "En pause"}</span>
          </div>
          <a class="btn btn-primary" href="${escapeHtml(targetUrl)}" target="_blank" rel="noopener noreferrer" style="width:100%;">
            ${query ? `Chercher « ${escapeHtml(query)} »` : "Ouvrir"}
          </a>
        </article>
      `;
    })
    .join("");
}

// --- Onglet 2 : Suivi ---
function renderWatchlist() {
  const container = document.getElementById("watchlist-container");
  const items = state.watchlist.filter((item) =>
    currentWatchlistFilter === "all" ? true : item.status === currentWatchlistFilter
  );

  if (!items.length) {
    container.innerHTML = `<div class="summary-box"><span class="subtitle">Aucun titre dans cette catégorie pour le moment.</span></div>`;
    return;
  }

  container.innerHTML = items
    .map((item) => {
      const platform = getPlatformById(item.platformId);
      const progressText = item.type === "series"
        ? `S${String(item.season || 1).padStart(2, "0")} · E${String(item.episode || 1).padStart(2, "0")}`
        : item.type === "movie" ? "Film" : "Titre";

      return `
        <article class="summary-box" style="margin-bottom:0; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <div><strong>${escapeHtml(item.title)}</strong></div>
            <div class="subtitle">
              ${platform ? escapeHtml(platform.name) : "Plateforme non précisée"} · ${escapeHtml(progressText)} · ${escapeHtml(item.status)}
            </div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${item.type === "series" ? `<button type="button" class="btn btn-secondary" data-action="inc-ep" data-id="${escapeHtml(item.id)}">+1 ep</button>` : ""}
            ${platform ? `<a class="btn btn-primary" href="${escapeHtml(platform.url)}" target="_blank" rel="noopener noreferrer">Lancer</a>` : ""}
            <button type="button" class="btn btn-secondary" data-action="delete-media" data-id="${escapeHtml(item.id)}">Suppr.</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function setupWatchlistActions() {
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentWatchlistFilter = btn.dataset.status;
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderWatchlist();
    });
  });

  document.getElementById("add-media-btn")?.addEventListener("click", () => {
    const title = prompt("Titre du film ou de la série :");
    if (!title || !title.trim()) return;

    const typeInput = prompt('Type ("series" ou "movie") :', "series");
    const type = typeInput === "movie" ? "movie" : "series";

    const statusInput = prompt('Statut ("watching", "wishlist" ou "watched") :', "watching");
    const status = ["watching", "wishlist", "watched"].includes(statusInput) ? statusInput : "watching";

    const platformChoices = state.platforms.map((p) => p.id).join(", ");
    const platformId = prompt(`ID plateforme (${platformChoices}) :`, "disney-plus") || state.platforms[0]?.id || "";

    const season = type === "series" ? Math.max(1, Number(prompt("Saison :", "1") || 1)) : 1;
    const episode = type === "series" ? Math.max(1, Number(prompt("Épisode :", "1") || 1)) : 1;

    state.watchlist.unshift({
      id: `item-${Date.now()}`,
      title: title.trim(),
      platformId: platformId.trim(),
      type,
      status,
      season,
      episode,
      note: ""
    });

    saveState();
    renderWatchlist();
  });

  document.getElementById("watchlist-container")?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;
    const item = state.watchlist.find((entry) => entry.id === id);
    if (!item) return;

    if (action === "inc-ep") {
      item.episode = (Number(item.episode) || 0) + 1;
      saveState();
      renderWatchlist();
    } else if (action === "delete-media") {
      state.watchlist = state.watchlist.filter((entry) => entry.id !== id);
      saveState();
      renderWatchlist();
    }
  });
}

// --- Onglet 3 : Abonnements ---
function renderSubscriptions() {
  const summaryEl = document.getElementById("budget-summary");
  const listEl = document.getElementById("subscriptions-list");

  const activeSubs = state.platforms.filter((p) => p.status === "active");
  const pausedSubs = state.platforms.filter((p) => p.status !== "active");

  const monthlyActive = activeSubs.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
  const monthlyPaused = pausedSubs.reduce((sum, p) => sum + (Number(p.price) || 0), 0);

  summaryEl.innerHTML = `
    <div><strong>Total mensuel actif :</strong> ${monthlyActive.toFixed(2)} € <span class="subtitle" style="display:inline;">(${(monthlyActive * 12).toFixed(2)} € / an)</span></div>
    <div class="subtitle" style="margin-top:4px;">En pause / non facturé : ${monthlyPaused.toFixed(2)} € / mois · ${activeSubs.length} service(s) actif(s)</div>
  `;

  listEl.innerHTML = state.platforms
    .map((p) => {
      const price = Number(p.price) || 0;
      return `
        <article class="summary-box" style="margin-bottom:0; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <div><strong>${escapeHtml(p.name)}</strong> · ${price.toFixed(2)} € / mois</div>
            <div class="subtitle">Statut : ${p.status === "active" ? "Actif" : "En pause"}${p.renewalDay ? ` · Renouvellement le ${escapeHtml(p.renewalDay)}` : ""}</div>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn btn-secondary" data-action="toggle-sub" data-id="${escapeHtml(p.id)}">
              ${p.status === "active" ? "Mettre en pause" : "Activer"}
            </button>
            <button type="button" class="btn btn-secondary" data-action="edit-price" data-id="${escapeHtml(p.id)}">Tarif</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function setupSubscriptionActions() {
  document.getElementById("add-sub-btn")?.addEventListener("click", () => {
    const name = prompt("Nom de la plateforme ou du service :");
    if (!name || !name.trim()) return;
    const url = prompt("URL d'accueil (https://...) :", "https://") || "https://";
    const price = Math.max(0, Number(prompt("Tarif mensuel (€) :", "0") || 0));
    const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;

    state.platforms.push({
      id,
      name: name.trim(),
      url: url.trim(),
      searchUrl: "",
      color: "#6c8cff",
      status: "active",
      price,
      billingCycle: "monthly",
      renewalDay: 1,
      note: ""
    });

    saveState();
    renderAll();
  });

  document.getElementById("subscriptions-list")?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;
    const platform = getPlatformById(id);
    if (!platform) return;

    if (action === "toggle-sub") {
      platform.status = platform.status === "active" ? "paused" : "active";
      saveState();
      renderAll();
    } else if (action === "edit-price") {
      const nextPrice = prompt(`Nouveau tarif mensuel (€) pour ${platform.name} :`, String(platform.price || 0));
      if (nextPrice === null) return;
      platform.price = Math.max(0, Number(nextPrice) || 0);
      saveState();
      renderSubscriptions();
    }
  });
}

// --- Export / Import JSON ---
function setupExportImport() {
  document.getElementById("export-btn")?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bingeboard-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("import-input")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed.platforms) || !Array.isArray(parsed.watchlist)) {
        alert("Fichier JSON invalide pour BingeBoard.");
        return;
      }
      saveState({
        version: 1,
        platforms: parsed.platforms,
        watchlist: parsed.watchlist
      });
      renderAll();
      alert("Données importées avec succès.");
    } catch (err) {
      alert("Impossible de lire ce fichier JSON.");
    } finally {
      e.target.value = "";
    }
  });
}

function renderAll() {
  renderHub();
  renderWatchlist();
  renderSubscriptions();
}

document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  setupWatchlistActions();
  setupSubscriptionActions();
  setupExportImport();
  document.getElementById("quick-search")?.addEventListener("input", renderHub);
  renderAll();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.error("Erreur Service Worker :", err);
    });
  });
}