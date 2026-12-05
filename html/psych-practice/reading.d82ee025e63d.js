var __defProp = Object.defineProperty;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
(async () => {
  "use strict";
  var _a;
  const get = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const bookId = params.get("book");
  const printMode = params.get("print") === "1";
  const api = "https://psych-api.47-77-191-166.sslip.io/api";
  const sessionKey = "psych-practice-session-v1";
  const read = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (e) {
      return null;
    }
  };
  const write = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
    }
  };
  const session = read(sessionKey);
  const signedIn = (session == null ? void 0 : session.username) === "hanjingli" && (session == null ? void 0 : session.token);
  const storageKey = "psych-reading-v1:" + (signedIn ? "account:hanjingli:" : "guest:") + bookId;
  async function json(url, options = {}) {
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    let timer2;
    try {
      const response = await Promise.race([
        fetch(url, __spreadValues(__spreadValues({}, options), controller ? { signal: controller.signal } : {})),
        new Promise((_, reject) => {
          timer2 = setTimeout(() => {
            if (controller) controller.abort();
            reject(new Error("连接超时"));
          }, 15e3);
        })
      ]);
      const value = await response.json();
      if (!response.ok) throw Object.assign(new Error(value.error || "暂时无法保存"), { status: response.status });
      return value;
    } finally {
      clearTimeout(timer2);
    }
  }
  const manifest = await json(get("reading-runtime").getAttribute("data-manifest") || "reading-manifest.json");
  const entry = manifest.books.find((book2) => book2.id === bookId);
  if (!entry) throw new Error("未找到这本手册，请返回书架重新打开。");
  const [book, remote] = await Promise.all([
    json(entry.file),
    signedIn && !printMode ? json(api + "/reading-position", { headers: { Authorization: "Bearer " + session.token } }).catch(() => null) : null
  ]);
  document.title = book.title;
  get("book-title").textContent = book.title;
  if (entry.pdf) {
    get("download-book").hidden = false;
    get("download-book").href = entry.pdf;
    get("download-book").download = book.title + ".pdf";
    get("download-book").setAttribute("aria-label", "下载本册PDF");
  }
  let state = read(storageKey);
  const cloud = (_a = remote == null ? void 0 : remote.positions) == null ? void 0 : _a[bookId];
  if (cloud && (!state || cloud.updatedAt >= (state.updatedAt || 0))) state = cloud;
  let index = book.pages.findIndex((page) => page.point === (state == null ? void 0 : state.point) && page.part === (state == null ? void 0 : state.page));
  if (index < 0) index = 0;
  let timer, saving = false, pending = false;
  function paper(page, point, heading) {
    const article = document.createElement("section");
    article.className = "paper";
    const chapter = document.createElement("p");
    chapter.className = "chapter";
    chapter.textContent = point.chapter;
    const title = document.createElement("h1");
    title.className = "point-heading";
    title.textContent = heading;
    const stars = document.createElement("span");
    stars.className = "stars";
    stars.textContent = "★".repeat(point.stars);
    stars.setAttribute("aria-label", point.stars + "星");
    title.appendChild(stars);
    if (point.exam) {
      const exam = document.createElement("span");
      exam.className = "continuation";
      exam.textContent = point.exam;
      title.appendChild(exam);
    }
    if (page && page.parts > 1) {
      const continuation = document.createElement("span");
      continuation.className = "continuation";
      continuation.textContent = "（" + (page.part + 1) + "/" + page.parts + "）";
      title.appendChild(continuation);
    }
    const body = document.createElement("div");
    body.className = "reading-body";
    for (const block of page ? page.blocks : point.blocks) {
      const element = document.createElement(["h2", "h3"].includes(block.kind) ? block.kind : "p");
      element.textContent = block.text;
      if (block.kind === "p" && (/^(?:[（(]\d+[)）]|[①-⑳]|\d+[.．、])/.test(block.text) || block.continued)) element.className = "numbered";
      body.appendChild(element);
    }
    const source = document.createElement("p");
    source.className = "source-page";
    source.textContent = "原书 PDF 第 " + point.sourcePages.join("、") + " 页";
    article.append(chapter, title, body, source);
    return article;
  }
  async function save() {
    if (!signedIn || printMode) return;
    if (saving) {
      pending = true;
      return;
    }
    saving = true;
    const snapshot = state;
    try {
      const result = await json(api + "/reading-position/" + bookId, {
        method: "POST",
        headers: { Authorization: "Bearer " + session.token, "Content-Type": "application/json" },
        body: JSON.stringify({ point: snapshot.point, page: snapshot.page })
      });
      if (state === snapshot) {
        state = result.position;
        write(storageKey, state);
      }
      get("reading-status").textContent = "阅读位置已同步";
    } catch (error) {
      get("reading-status").textContent = error.status === 401 ? "登录已过期，阅读位置已保存在本机。" : "阅读位置已保存在本机，联网后可同步。";
    } finally {
      saving = false;
      if (pending) {
        pending = false;
        save();
      }
    }
  }
  function remember() {
    const page = book.pages[index];
    state = { point: page.point, page: page.part, updatedAt: Date.now() / 1e3 };
    write(storageKey, state);
    get("reading-status").textContent = "已记住阅读位置";
    clearTimeout(timer);
    timer = setTimeout(save, 350);
  }
  function render(rememberPosition = true) {
    const page = book.pages[index];
    const point = book.points.find((point2) => point2.id === page.point);
    const target = get("reading-page");
    target.textContent = "";
    target.appendChild(paper(page, point, "考点" + point.number + " " + point.title));
    get("page-position").textContent = index + 1 + " / " + book.pages.length + " 页";
    get("previous-page").disabled = index === 0;
    get("next-page").disabled = index === book.pages.length - 1;
    for (const button of get("contents-list").querySelectorAll("button")) {
      if (button.dataset.point === page.point) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
    if (rememberPosition) remember();
    window.scrollTo(0, 0);
  }
  const dialog = get("reading-toc");
  if (typeof dialog.showModal !== "function") {
    dialog.classList.add("fallback-dialog");
    dialog.showModal = () => dialog.setAttribute("open", "");
    dialog.close = () => dialog.removeAttribute("open");
  }
  get("contents-button").addEventListener("click", () => dialog.showModal());
  get("close-contents").addEventListener("click", () => dialog.close());
  let priorChapter = "";
  for (const point of book.points) {
    if (point.chapter !== priorChapter) {
      const title = document.createElement("h3");
      title.textContent = point.chapter;
      get("contents-list").appendChild(title);
      priorChapter = point.chapter;
    }
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.point = point.id;
    button.textContent = "考点" + point.number + " " + point.title + " " + "★".repeat(point.stars);
    button.addEventListener("click", () => {
      index = book.pages.findIndex((page) => page.point === point.id);
      dialog.close();
      render();
    });
    get("contents-list").appendChild(button);
  }
  get("previous-page").addEventListener("click", () => {
    if (index > 0) {
      index--;
      render();
    }
  });
  get("next-page").addEventListener("click", () => {
    if (index < book.pages.length - 1) {
      index++;
      render();
    }
  });
  window.addEventListener("online", save);
  window.addEventListener("storage", (event) => {
    if (event.key === sessionKey) location.reload();
  });
  document.addEventListener("keydown", (event) => {
    if (dialog.hasAttribute("open") || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    if (event.key === "ArrowRight") get("next-page").click();
    if (event.key === "ArrowLeft") get("previous-page").click();
  });
  get("loading").hidden = true;
  get("reading-page").hidden = false;
  if (printMode) {
    const target = get("reading-page");
    target.textContent = "";
    for (const point of book.points) target.appendChild(paper(null, point, "考点" + point.number + " " + point.title));
  } else {
    get("reader-nav").hidden = false;
    render(false);
  }
  window.ReaderReady = { book: book.id, points: book.points.length, pages: book.pages.length, printMode };
})().catch((error) => {
  document.querySelector("#loading h1").textContent = "手册暂时未能打开";
  document.querySelector("#loading p").textContent = error.message || "请检查网络后重试。";
  const retry = document.getElementById("retry");
  retry.hidden = false;
  retry.onclick = () => location.reload();
});
