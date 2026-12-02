(() => {
  const storageKey = "gerardo-economia-demo-v1";
  const screens = [...document.querySelectorAll("[data-screen]")];
  const screenLinks = [...document.querySelectorAll("[data-screen-link]")];
  const nav = document.getElementById("site-nav");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileViewport = window.matchMedia("(max-width: 760px)");
  const announcement = document.getElementById("announcements");
  const currency = new Intl.NumberFormat("es-VE", { style: "currency", currency: "USD" });
  const dateFormatter = new Intl.DateTimeFormat("es", { month: "long", year: "numeric" });
  let month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let state = {
    availableMinor: 1245000,
    transactions: [
      { description: "Compra del mercado", category: "Comida", amountMinor: -8625, date: "Hoy" },
      { description: "Servicio de internet", category: "Vivienda", amountMinor: -4900, date: "Ayer" },
      { description: "Ingreso mensual", category: "Ingreso", amountMinor: 2162000, date: "Este mes" }
    ],
    goals: [
      { name: "Fondo de tranquilidad", type: "Ahorro", description: "Un respaldo para imprevistos.", targetMinor: 150000, savedMinor: 102000, symbol: "◉" },
      { name: "Viaje de fin de año", type: "Ahorro", description: "Un descanso que ya empieza a tomar forma.", targetMinor: 90000, savedMinor: 54000, symbol: "↗" },
      { name: "Pago de deuda", type: "Deuda", description: "Cada abono te acerca a una meta más ligera.", targetMinor: 260000, savedMinor: 130000, symbol: "↓" }
    ]
  };

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Number.isInteger(parsed.availableMinor) && Array.isArray(parsed.transactions) && Array.isArray(parsed.goals)) {
        state = parsed;
      }
    }
  } catch (error) {
    console.warn("No se pudo leer el estado local de la demo.", error);
  }

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (error) {
      console.warn("No se pudo guardar el estado local de la demo.", error);
      announce("No se pudieron guardar los cambios en este navegador.");
    }
  }

  function formatMoney(minor, showSign = false) {
    const value = currency.format(Math.abs(minor) / 100);
    if (!showSign) return value;
    return `${minor < 0 ? "−" : "+"}${value}`;
  }

  function announce(message) {
    announcement.textContent = "";
    window.setTimeout(() => { announcement.textContent = message; }, 20);
  }

  function syncNavigation() {
    nav.hidden = mobileViewport.matches;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.querySelector(".sr-only").textContent = "Abrir navegación";
  }

  function setScreen(name) {
    const target = screens.find((screen) => screen.dataset.screen === name);
    if (!target) return;
    screens.forEach((screen) => { screen.hidden = screen !== target; });
    screenLinks.forEach((link) => {
      if (link.matches(".nav-link")) {
        if (link.dataset.screenLink === name) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      }
    });
    nav.hidden = mobileViewport.matches;
    menuToggle.setAttribute("aria-expanded", "false");
    const label = menuToggle.querySelector(".sr-only");
    label.textContent = "Abrir navegación";
    history.replaceState(null, "", `#${name}`);
    target.scrollIntoView({ block: "start" });
    if (name === "presupuesto") renderTransactions();
    if (name === "metas") renderGoals();
  }

  function renderMonth() {
    const label = document.getElementById("month-label");
    label.textContent = dateFormatter.format(month);
    label.setAttribute("aria-live", "polite");
  }

  function createTransactionItem(item) {
    const li = document.createElement("li");
    li.className = "transaction-item";
    const symbol = document.createElement("span");
    symbol.className = "transaction-symbol";
    symbol.setAttribute("aria-hidden", "true");
    symbol.textContent = item.amountMinor > 0 ? "↗" : "↘";
    const text = document.createElement("span");
    const description = document.createElement("span");
    description.className = "transaction-description";
    description.textContent = item.description;
    const category = document.createElement("span");
    category.className = "transaction-category";
    category.textContent = `${item.category} · ${item.date}`;
    text.append(description, category);
    const amount = document.createElement("span");
    amount.className = `transaction-amount ${item.amountMinor > 0 ? "amount-income" : "amount-expense"}`;
    amount.textContent = formatMoney(item.amountMinor, true);
    li.append(symbol, text, amount);
    return li;
  }

  function renderTransactions() {
    const list = document.getElementById("transaction-list");
    list.replaceChildren(...state.transactions.slice(0, 5).map(createTransactionItem));
    document.getElementById("available-total").textContent = formatMoney(state.availableMinor);
  }

  function renderGoals() {
    const grid = document.getElementById("goal-grid");
    const cards = state.goals.map((goal) => {
      const progress = goal.targetMinor > 0 ? Math.min(100, Math.round(goal.savedMinor / goal.targetMinor * 100)) : 0;
      const card = document.createElement("article");
      card.className = "goal-card";
      const top = document.createElement("div");
      top.className = "goal-card-top";
      const icon = document.createElement("span");
      icon.className = "goal-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = goal.symbol || "✦";
      const type = document.createElement("span");
      type.className = "goal-type";
      type.textContent = goal.type;
      top.append(icon, type);
      const title = document.createElement("h2");
      title.textContent = goal.name;
      const description = document.createElement("p");
      description.className = "goal-description";
      description.textContent = goal.description || "Un objetivo personal para avanzar a tu ritmo.";
      const track = document.createElement("div");
      track.className = "progress-track";
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", `Avance de ${goal.name}`);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");
      track.setAttribute("aria-valuenow", String(progress));
      const fill = document.createElement("span");
      fill.style.width = `${progress}%`;
      track.append(fill);
      const values = document.createElement("div");
      values.className = "goal-values";
      const saved = document.createElement("strong");
      saved.textContent = formatMoney(goal.savedMinor);
      const target = document.createElement("span");
      target.textContent = `${progress}% · ${formatMoney(goal.targetMinor)}`;
      values.append(saved, target);
      card.append(top, title, description, track, values);
      return card;
    });
    grid.replaceChildren(...cards);
  }

  function openDialog(id) {
    const dialog = document.getElementById(id);
    if (!dialog.open) dialog.showModal();
  }

  screenLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      setScreen(link.dataset.screenLink);
    });
  });

  mobileViewport.addEventListener("change", syncNavigation);
  syncNavigation();
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    nav.hidden = expanded;
    menuToggle.querySelector(".sr-only").textContent = expanded ? "Abrir navegación" : "Cerrar navegación";
  });

  document.getElementById("month-previous").addEventListener("click", () => {
    month = new Date(month.getFullYear(), month.getMonth() - 1, 1);
    renderMonth();
  });
  document.getElementById("month-next").addEventListener("click", () => {
    month = new Date(month.getFullYear(), month.getMonth() + 1, 1);
    renderMonth();
  });

  document.getElementById("open-transaction").addEventListener("click", () => openDialog("transaction-dialog"));
  document.getElementById("open-transaction-link").addEventListener("click", () => openDialog("transaction-dialog"));
  document.getElementById("open-goal").addEventListener("click", () => openDialog("goal-dialog"));
  document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () => button.closest("dialog").close());
  });

  document.getElementById("transaction-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const cents = Math.round(Number(data.get("amount")) * 100);
    const amountMinor = data.get("kind") === "income" ? cents : -cents;
    if (!Number.isSafeInteger(cents) || cents <= 0) return;
    state.availableMinor += amountMinor;
    state.transactions.unshift({
      description: String(data.get("description")).trim(),
      category: String(data.get("category")),
      amountMinor,
      date: "Hoy"
    });
    persist();
    renderTransactions();
    form.reset();
    document.getElementById("transaction-dialog").close();
    announce("Movimiento guardado en esta demo.");
  });

  document.getElementById("goal-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const targetMinor = Math.round(Number(data.get("target")) * 100);
    const savedMinor = Math.round(Number(data.get("saved")) * 100);
    if (!Number.isSafeInteger(targetMinor) || !Number.isSafeInteger(savedMinor) || targetMinor <= 0 || savedMinor < 0) return;
    state.goals.unshift({
      name: String(data.get("name")).trim(),
      type: "Ahorro",
      description: "Una meta creada por ti para avanzar a tu ritmo.",
      targetMinor,
      savedMinor: Math.min(savedMinor, targetMinor),
      symbol: "✦"
    });
    persist();
    renderGoals();
    form.reset();
    document.getElementById("goal-dialog").close();
    announce("Meta añadida a tu demo.");
  });

  const initialScreen = location.hash.slice(1);
  renderMonth();
  renderTransactions();
  renderGoals();
  if (screens.some((screen) => screen.dataset.screen === initialScreen)) {
    screens.forEach((screen) => { screen.hidden = screen.dataset.screen !== initialScreen; });
    screenLinks.forEach((link) => {
      if (link.matches(".nav-link") && link.dataset.screenLink === initialScreen) link.setAttribute("aria-current", "page");
      else if (link.matches(".nav-link")) link.removeAttribute("aria-current");
    });
  }
})();
