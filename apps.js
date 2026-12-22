// Страница wix: поиск, цена и раздел. Выбор хранится в адресе: wix?q=gift&price=free&need=discounts
const cards = [...document.querySelectorAll(".app")];
const search = document.getElementById("search");

if (search) {
  // Цена — по метке Free, остальные приложения платные
  const isFree = (card) => card.querySelector(".tag.free") !== null;
  const priceTests = { all: () => true, paid: (card) => !isFree(card), free: isFree };
  const priceButtons = [...document.querySelectorAll("[data-filter]")];
  const needButtons = [...document.querySelectorAll("[data-need-filter]")];
  const needs = needButtons.map((button) => button.dataset.needFilter);
  // Ищем по названию, главной фразе и пунктам карточки, без подписей кнопок (так же — в home.js)
  const textOf = (card) => [...card.querySelectorAll(".app-top, .app-copy > p, .app-copy li")].map((el) => el.textContent).join(" ").toLowerCase();
  const texts = new Map(cards.map((card) => [card, textOf(card)]));
  const toolbar = document.querySelector(".toolbar");
  const list = document.querySelector(".apps");

  const params = new URLSearchParams(location.search);
  // Незнакомое значение из адреса — как «все»
  let price = Object.hasOwn(priceTests, params.get("price")) ? params.get("price") : "all";
  let need = needs.includes(params.get("need")) ? params.get("need") : "all";
  search.value = params.get("q") ?? "";

  const apply = () => {
    const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const card of cards) {
      const visible = priceTests[price](card) && (need === "all" || card.dataset.need === need)
        && words.every((word) => texts.get(card).includes(word));
      card.hidden = !visible;
      if (visible) shown += 1;
    }
    for (const button of priceButtons) button.setAttribute("aria-pressed", String(button.dataset.filter === price));
    for (const button of needButtons) button.setAttribute("aria-pressed", String(button.dataset.needFilter === need));
    document.getElementById("result-count").textContent = `${shown} ${shown === 1 ? "app" : "apps"}`;
    document.getElementById("empty").hidden = shown > 0;
  };

  // После действия пользователя: пересчитать список и записать выбор в адрес
  const update = () => {
    apply();
    const next = new URLSearchParams();
    if (search.value.trim()) next.set("q", search.value.trim());
    if (price !== "all") next.set("price", price);
    if (need !== "all") next.set("need", need);
    const address = next.toString();
    history.replaceState(null, "", address ? `?${address}` : location.pathname);
    // Список прокручен под липкую панель — вернуть его начало, иначе виден только конец
    const covered = toolbar.getBoundingClientRect().bottom - list.getBoundingClientRect().top;
    if (covered > 0) scrollBy(0, -covered - 24);
  };

  for (const button of priceButtons) {
    const count = button.querySelector("b");
    if (count) count.textContent = cards.filter(priceTests[button.dataset.filter]).length;
    button.addEventListener("click", () => { price = button.dataset.filter; update(); });
  }
  for (const button of needButtons) button.addEventListener("click", () => { need = button.dataset.needFilter; update(); });
  search.addEventListener("input", update);
  document.getElementById("reset").addEventListener("click", () => {
    search.value = "";
    price = "all";
    need = "all";
    update();
    search.focus();
  });
  apply();
}
