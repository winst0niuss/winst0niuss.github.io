// Главная: стена иконок, популярные и бесплатные приложения — из карточек wix.html
// Самые устанавливаемые; первые два — крупно
const POPULAR = ["donation-goal", "holiday-decor", "free-gift-with-purchase", "cookie-banner", "quiz-maker",
  "pdf-flipbook", "related-products", "make-offer-button"];
const byId = (id) => document.getElementById(id);

// Элемент с текстом: разметку из данных не собираем
const make = (tag, text = "") => Object.assign(document.createElement(tag), { textContent: text });

const loadApps = async () => {
  const response = await fetch("wix.html");
  if (!response.ok) throw new Error(`wix.html: ${response.status}`);
  const page = new DOMParser().parseFromString(await response.text(), "text/html");
  // Только приложения, которые уже есть в App Market
  return [...page.querySelectorAll(".app")].filter((card) => card.querySelector(".actions a.cta")).map((card) => ({
    card,
    slug: card.id,
    need: card.dataset.need,
    name: card.querySelector("h2").textContent,
    phrase: card.querySelector(".app-copy > p").textContent,
    icon: card.querySelector(".app-top img").getAttribute("src"),
    free: card.querySelector(".tag.free") !== null,
    // Название, фраза и пункты; подписи кнопок (Live demo, Privacy) в поиск не попадают
    text: [...card.querySelectorAll(".app-top, .app-copy > p, .app-copy li")].map((el) => el.textContent).join(" ").toLowerCase(),
  }));
};

const iconOf = (app) => Object.assign(document.createElement("img"), { src: app.icon, alt: "", width: 128, height: 128 });

const renderWall = (apps) => {
  const search = byId("search");
  const chips = [...document.querySelectorAll("[data-need-filter]")];
  const caption = byId("caption");
  // Раздел уходит на страницу приложений и при отправке формы поиска
  const needField = byId("need");
  let need = "all";

  const tiles = apps.map((app, index) => {
    const item = make("li");
    item.style.setProperty("--i", index);
    const link = Object.assign(make("a"), { href: `wix#${app.slug}`, ariaLabel: `${app.name}. ${app.phrase}` });
    link.append(iconOf(app));
    const show = () => caption.replaceChildren(make("strong", app.name), app.phrase);
    const hide = () => caption.replaceChildren();
    link.addEventListener("mouseenter", show);
    link.addEventListener("focus", show);
    link.addEventListener("mouseleave", hide);
    link.addEventListener("blur", hide);
    item.append(link);
    return item;
  });
  const all = make("li");
  all.className = "all";
  all.style.setProperty("--i", apps.length);
  const allLink = make("a");
  all.append(allLink);
  byId("wall").replaceChildren(...tiles, all);

  const freeCount = apps.filter((app) => app.free).length;
  const apply = () => {
    const query = search.value.trim();
    needField.value = need;
    needField.disabled = need === "all";
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    let found = 0;
    apps.forEach((app, index) => {
      const match = (need === "all" || app.need === need) && words.every((word) => app.text.includes(word));
      tiles[index].classList.toggle("off", !match);
      if (match) found += 1;
    });
    for (const chip of chips) chip.setAttribute("aria-pressed", String(chip.dataset.needFilter === need));

    const filtered = found < apps.length;
    const label = found === 1 ? "1 app" : `${found} apps`;
    let status = `${apps.length} apps, ${freeCount} of them free`;
    if (filtered) status = found ? `${label} for this job` : "No apps found";
    byId("status").textContent = status;
    // Ничего не нашлось — ссылка ведёт на полный список
    const params = new URLSearchParams();
    if (found && query) params.set("q", query);
    if (found && need !== "all") params.set("need", need);
    const address = params.toString();
    allLink.href = address ? `wix?${address}` : "wix";
    allLink.textContent = filtered && found ? `See ${label}` : `See all ${apps.length} apps`;
  };
  for (const chip of chips) chip.addEventListener("click", () => { need = chip.dataset.needFilter; apply(); });
  search.addEventListener("input", apply);
  apply();
};

const renderPopular = (apps) => {
  for (const slug of POPULAR) {
    const app = apps.find((item) => item.slug === slug);
    if (!app) continue;
    const card = document.importNode(app.card, true);
    card.removeAttribute("id");
    card.querySelector("h2").replaceWith(make("h3", app.name));
    byId("popular").append(card);
  }
};

const renderFree = (apps) => {
  for (const app of apps.filter((item) => item.free)) {
    const item = make("li");
    const link = Object.assign(make("a"), { href: `wix#${app.slug}` });
    const icon = iconOf(app);
    icon.loading = "lazy";
    link.append(icon, make("strong", app.name), make("span", app.phrase));
    item.append(link);
    byId("free-list").append(item);
  }
};

const start = async () => {
  const apps = await loadApps();
  renderWall(apps);
  renderPopular(apps);
  renderFree(apps);
};
// Без wix.html остаются заголовок, поиск и ссылки на страницу приложений; ошибка — в консоли
start().catch(console.error);
