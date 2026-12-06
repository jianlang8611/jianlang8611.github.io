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
  if (location.protocol === "http:" && ["jianlang.org", "www.jianlang.org", "jianlang8611.github.io"].includes(location.hostname)) {
    location.replace("https://" + location.host + location.pathname + location.search + location.hash);
    return;
  }
  const get = (id) => document.getElementById(id);
  const letters = "ABCDEFGH";
  const typeName = { single: "单选", multi: "多选" };
  const chineseDigits = "〇一二三四五六七八九";
  const prefix = "psych-practice-books-v1:";
  const legacyKey = "psych-education-research-methods-practice-v1";
  function chapterNumber(number) {
    if (number < 10) return chineseDigits[number];
    if (number < 20) return "十" + (number === 10 ? "" : chineseDigits[number - 10]);
    if (number < 100) return chineseDigits[Math.floor(number / 10)] + "十" + (number % 10 === 0 ? "" : chineseDigits[number % 10]);
    return String(number);
  }
  function fetchWithTimeout(url, options = {}, milliseconds = 2e4) {
    return new Promise((resolve, reject) => {
      const controller = typeof AbortController === "function" ? new AbortController() : null;
      const timer = setTimeout(() => {
        reject(new Error("连接超时，请重新加载"));
        if (controller) controller.abort();
      }, milliseconds);
      fetch(url, __spreadValues(__spreadValues({}, options), controller ? { signal: controller.signal } : {})).then(
        (response) => {
          clearTimeout(timer);
          resolve(response);
        },
        (error) => {
          clearTimeout(timer);
          reject(error);
        }
      );
    });
  }
  const embedded = get("exercise-data");
  let bookList;
  if (embedded) bookList = JSON.parse(embedded.textContent);
  else {
    const response = await fetchWithTimeout(get("practice-app").getAttribute("data-questions"));
    if (!response.ok) throw new Error("题目暂时未能加载");
    bookList = await response.json();
  }
  if (!Array.isArray(bookList) || !bookList.length || bookList.some((book) => {
    var _a;
    return !((_a = book.groups) == null ? void 0 : _a.length);
  })) {
    throw new Error("题目数据未加载完整");
  }
  function replaceChildren(node, ...children) {
    while (node.firstChild) node.removeChild(node.firstChild);
    for (const child of children) node.appendChild(child);
  }
  for (const id of ["login-dialog", "map-dialog", "scan-dialog", "recall-edit-dialog"]) {
    const dialog = get(id);
    if (typeof dialog.showModal !== "function") {
      dialog.classList.add("fallback-dialog");
      Object.defineProperty(dialog, "open", { get: () => dialog.hasAttribute("open") });
      dialog.showModal = () => dialog.setAttribute("open", "");
      dialog.close = () => dialog.removeAttribute("open");
    }
  }
  for (const book of bookList) {
    const chapters = /* @__PURE__ */ new Map();
    for (const group of book.groups) {
      const chapter = group.chapter;
      if (!chapters.has(chapter)) {
        const label = group.label || "第" + chapterNumber(chapter) + "章" + (group.title ? " " + group.title : "");
        chapters.set(chapter, { number: chapter, label, questions: [] });
      }
      const section = chapters.get(chapter);
      for (const question of group.questions) {
        question.id = chapter + "-" + group.kind + "-" + question.number;
        question.chapterLabel = section.label;
        question.kind = group.kind;
        question.key = question.correctedAnswer || question.answer;
        section.questions.push(question);
      }
    }
    book.chapters = [...chapters.values()];
    book.questions = [];
    for (const chapter of book.chapters) {
      const hasSeparateNumbering = new Set(chapter.questions.map((question) => question.number)).size < chapter.questions.length;
      chapter.sections = hasSeparateNumbering || book.separateTypes ? ["single", "multi"].map((kind) => ({
        label: typeName[kind],
        questions: chapter.questions.filter((question) => question.kind === kind)
      })).filter((section) => section.questions.length) : [{ label: "", questions: chapter.questions.sort((a, b) => a.number - b.number) }];
      for (const section of chapter.sections) book.questions.push(...section.questions);
    }
    book.questionById = new Map(book.questions.map((question, index) => {
      question.index = index;
      return [question.id, question];
    }));
  }
  const books = new Map(bookList.map((book) => [book.id, book]));
  const bookSelect = get("book-select");
  const choices = get("choices");
  const feedback = get("feedback");
  const questionText = get("question-text");
  const overview = get("overview-toggle");
  const map = get("map-panel");
  const mapBody = get("map-body");
  const mapDialog = get("map-dialog");
  const practice = get("practice");
  const compact = matchMedia("(max-width: 860px)");
  const cardStats = /* @__PURE__ */ new Map();
  const notebookStats = /* @__PURE__ */ new Map();
  const mapButtons = /* @__PURE__ */ new Map();
  const progressByBook = /* @__PURE__ */ new Map();
  let storageUnavailable = false;
  let activeBook = null;
  let progress = null;
  let wrongOnly = false;
  let reviewPosition = null;
  let reviewDraft = "";
  let revealedRecall = null;
  const apiBase = "https://psych-api.47-77-191-166.sslip.io/api";
  const sessionKey = "psych-practice-session-v1";
  let session = readStorage(sessionKey);
  if (!(session == null ? void 0 : session.token) || session.username !== "hanjingli") session = null;
  let accountEpoch = 0;
  let syncPromise = null;
  let resetting = false;
  let syncTimer;
  const revisions = /* @__PURE__ */ new Map();
  const isRecall = (book) => (book == null ? void 0 : book.mode) === "recall";
  const recallContents = /* @__PURE__ */ Object.create(null);
  const contentCacheKey = "psych-practice-recall-content-v1";
  let contentPromise = null;
  let contentMessage = "";
  let editingRecall = null;
  let savingRecall = false;
  function storageKey(book) {
    return prefix + (session ? "account:" + session.username + ":" : "") + book.id;
  }
  function accountStatus(message) {
    get("account-state").textContent = session ? session.username + " · " + message : "访客模式 · 进度保存在当前浏览器";
    get("account-button").textContent = session ? "重新登录" : "登录";
    get("logout-button").hidden = !session;
  }
  async function request(path, method = "GET", body, token = session == null ? void 0 : session.token) {
    const response = await fetchWithTimeout(apiBase + path, {
      method,
      headers: __spreadValues(__spreadValues({}, body ? { "Content-Type": "application/json" } : {}), token ? { Authorization: "Bearer " + token } : {}),
      body: body ? JSON.stringify(body) : void 0
    }, 15e3);
    const value = await response.json();
    if (!response.ok) throw Object.assign(new Error(value.error || "同步失败"), { status: response.status, state: value.state, content: value.content });
    return value;
  }
  function applyRecallContents(contents) {
    var _a;
    for (const [id, content] of Object.entries(contents || {})) {
      const book = bookList.find((book2) => isRecall(book2) && book2.questionById.has(id));
      const question = book == null ? void 0 : book.questionById.get(id);
      if (!question || typeof (content == null ? void 0 : content.stem) !== "string" || typeof (content == null ? void 0 : content.explanation) !== "string" || !Number.isInteger(content.revision) || content.revision < 1 || content.revision < (((_a = recallContents[id]) == null ? void 0 : _a.revision) || 0)) continue;
      recallContents[id] = content;
      question.stem = content.stem;
      question.explanation = content.explanation;
    }
    try {
      localStorage.setItem(contentCacheKey, JSON.stringify(recallContents));
    } catch (e) {
      reportStorageIssue();
    }
  }
  async function pullRecallContents() {
    if (contentPromise) return contentPromise;
    contentPromise = (async () => {
      try {
        const result = await request("/recall-content", "GET", void 0, null);
        applyRecallContents(result.contents);
        contentMessage = "";
      } catch (e) {
        contentMessage = "暂未取到最新修改，联网后会自动更新。";
      }
      if (isRecall(activeBook)) {
        buildOverview();
        renderQuestion();
      }
    })();
    try {
      await contentPromise;
    } finally {
      contentPromise = null;
    }
  }
  function editFieldsDisabled(disabled) {
    get("recall-edit-stem").disabled = disabled;
    get("recall-edit-explanation").disabled = disabled;
    get("recall-edit-save").disabled = disabled;
  }
  async function openRecallEditor() {
    var _a;
    if (!session || !isRecall(activeBook)) return;
    const question = currentQuestion();
    if (!question) return;
    const editor = { question, epoch: accountEpoch, revision: 0 };
    editingRecall = editor;
    get("recall-edit-stem").value = question.stem;
    get("recall-edit-explanation").value = question.explanation;
    get("recall-edit-error").hidden = true;
    get("recall-edit-save").textContent = "正在读取…";
    editFieldsDisabled(true);
    get("recall-edit-dialog").showModal();
    try {
      const result = await request("/recall-content/" + question.id, "GET", void 0, null);
      if (editingRecall !== editor || editor.epoch !== accountEpoch) return;
      applyRecallContents({ [question.id]: result.content });
      editor.revision = ((_a = result.content) == null ? void 0 : _a.revision) || 0;
      get("recall-edit-stem").value = question.stem;
      get("recall-edit-explanation").value = question.explanation;
      editFieldsDisabled(false);
      get("recall-edit-stem").focus();
    } catch (e) {
      if (editingRecall !== editor) return;
      get("recall-edit-error").textContent = "暂时无法读取最新内容，请关闭后联网重试。";
      get("recall-edit-error").hidden = false;
    } finally {
      if (editingRecall === editor) get("recall-edit-save").textContent = "保存修改";
    }
  }
  function cleanState(book, saved) {
    const legacyPosition = isRecall(book) && book.questions.find((question) => {
      var _a;
      return (_a = question.legacyIds) == null ? void 0 : _a.includes(saved == null ? void 0 : saved.position);
    });
    const state = {
      generation: Number.isInteger(saved == null ? void 0 : saved.generation) ? saved.generation : 0,
      position: book.questionById.has(saved == null ? void 0 : saved.position) ? saved.position : (legacyPosition == null ? void 0 : legacyPosition.id) || book.questions[0].id,
      answers: answerEntries(book, saved == null ? void 0 : saved.answers),
      drafts: answerEntries(book, saved == null ? void 0 : saved.drafts, true),
      dirty: Boolean(saved == null ? void 0 : saved.dirty)
    };
    if (isRecall(book)) {
      state.recallUpdates = answerEntries(book, saved == null ? void 0 : saved.recallUpdates);
      Object.assign(state.answers, state.recallUpdates);
    } else state.reviewed = reviewEntries(book, saved == null ? void 0 : saved.reviewed);
    return state;
  }
  function cacheState(book, state) {
    try {
      localStorage.setItem(storageKey(book), JSON.stringify(state));
    } catch (e) {
      reportStorageIssue();
    }
  }
  function replaceState(book, state) {
    const target = progressByBook.get(book.id);
    if (session && Number.isInteger(state.generation) && state.generation < target.generation) return;
    Object.assign(target, cleanState(book, state));
    for (const id of Object.keys(target.answers)) delete target.drafts[id];
    cacheState(book, target);
  }
  function refreshPractice() {
    var _a;
    updateShelf();
    if (activeBook) {
      buildOverview();
      const visible = visibleQuestions();
      if (wrongOnly && !visible.some((q) => q.id === reviewPosition)) setReviewPosition((_a = visible[0]) == null ? void 0 : _a.id);
      renderQuestion();
    }
  }
  function queueSync() {
    if (!session || resetting) return;
    clearTimeout(syncTimer);
    accountStatus("正在保存…");
    syncTimer = setTimeout(() => synchronize(), 350);
  }
  async function synchronize() {
    if (!session || resetting) return;
    if (syncPromise) {
      await syncPromise;
      return synchronize();
    }
    const epoch = accountEpoch;
    syncPromise = (async () => {
      for (const book of bookList) {
        const state = progressByBook.get(book.id);
        if (!state.dirty || epoch !== accountEpoch) continue;
        const revision = revisions.get(book.id) || 0;
        const generation = state.generation;
        const updates = isRecall(book) ? __spreadValues({}, state.recallUpdates) : null;
        const payload = updates ? { generation, position: state.position, answers: updates } : state;
        try {
          const result = await request("/progress/" + book.id, "POST", payload);
          if (epoch !== accountEpoch || state.generation !== generation) return;
          if ((revisions.get(book.id) || 0) === revision) replaceState(book, result.state);
          else if (updates) {
            for (const id of Object.keys(updates)) {
              if (state.recallUpdates[id] === updates[id]) delete state.recallUpdates[id];
            }
            state.answers = Object.assign(/* @__PURE__ */ Object.create(null), result.state.answers, state.recallUpdates);
            cacheState(book, state);
          } else {
            state.answers = Object.assign(/* @__PURE__ */ Object.create(null), state.answers, result.state.answers);
            Object.assign(state.reviewed, reviewEntries(book, result.state.reviewed));
            for (const id of Object.keys(state.answers)) delete state.drafts[id];
            cacheState(book, state);
          }
        } catch (error) {
          if (epoch !== accountEpoch) return;
          if (error.status === 409 && error.state) {
            replaceState(book, error.state);
            refreshPractice();
            accountStatus("本书已在其他设备清空，已同步最新进度");
            continue;
          }
          accountStatus(error.status === 401 ? "登录已过期，请重新登录" : "暂未连上服务器，进度已缓存在本机，联网后重试");
          return;
        }
      }
      if (epoch !== accountEpoch) return;
      refreshPractice();
      if (bookList.some((book) => progressByBook.get(book.id).dirty)) queueSync();
      else accountStatus("已同步到云端");
    })();
    try {
      await syncPromise;
    } finally {
      syncPromise = null;
    }
  }
  async function pullProgress() {
    const epoch = accountEpoch;
    if (!session) return;
    try {
      const result = await request("/progress");
      if (epoch !== accountEpoch || resetting || syncPromise) return;
      for (const book of bookList) {
        const remote = cleanState(book, result.books[book.id]);
        const local = progressByBook.get(book.id);
        if (local.dirty && local.generation === remote.generation) {
          local.answers = isRecall(book) ? Object.assign(/* @__PURE__ */ Object.create(null), remote.answers, local.recallUpdates) : Object.assign(/* @__PURE__ */ Object.create(null), local.answers, remote.answers);
          if (!isRecall(book)) Object.assign(local.reviewed, remote.reviewed);
          for (const id of Object.keys(local.answers)) delete local.drafts[id];
          cacheState(book, local);
        } else replaceState(book, remote);
      }
      refreshPractice();
      accountStatus("已同步到云端");
      await synchronize();
    } catch (error) {
      if (epoch === accountEpoch) accountStatus(error.status === 401 ? "登录已过期，请重新登录" : "暂未连上服务器，进度已缓存在本机，联网后重试");
    }
  }
  function isPending(question, state) {
    var _a;
    const answer = state.answers[question.id];
    return Boolean(answer && answer !== question.key && !((_a = state.reviewed) == null ? void 0 : _a[question.id]));
  }
  function setReviewPosition(id) {
    reviewPosition = id || null;
    reviewDraft = "";
    get("review-attempt").hidden = true;
  }
  function visibleQuestions() {
    if (!activeBook) return [];
    return wrongOnly ? activeBook.questions.filter((q) => isPending(q, progress)) : activeBook.questions;
  }
  function toggleWrong(value = !wrongOnly) {
    var _a;
    wrongOnly = value;
    revealedRecall = null;
    setReviewPosition(wrongOnly ? (_a = visibleQuestions()[0]) == null ? void 0 : _a.id : null);
    buildOverview();
    renderQuestion();
  }
  function reportStorageIssue() {
    storageUnavailable = true;
    get("storage-status").hidden = false;
  }
  function readStorage(key) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      if (error instanceof DOMException) reportStorageIssue();
      return null;
    }
  }
  function validChoice(question, value) {
    return typeof value === "string" && value.length > 0 && [...value].every((letter) => letters.slice(0, question.options.length).includes(letter)) && value === [...new Set(value)].sort().join("") && (question.kind === "multi" || value.length === 1);
  }
  function answerEntries(book, saved, isDraft = false) {
    var _a, _b;
    const result = /* @__PURE__ */ Object.create(null);
    for (const question of book.questions) {
      const legacyId = isRecall(book) && ((_a = question.legacyIds) == null ? void 0 : _a.find((id) => validChoice(question, saved == null ? void 0 : saved[id])));
      const value = (_b = saved == null ? void 0 : saved[question.id]) != null ? _b : saved == null ? void 0 : saved[legacyId];
      if ((!isDraft || question.kind === "multi") && validChoice(question, value)) result[question.id] = value;
    }
    return result;
  }
  function reviewEntries(book, saved) {
    const result = /* @__PURE__ */ Object.create(null);
    for (const id of Object.keys(saved || {})) {
      if (saved[id] === true && book.questionById.has(id)) result[id] = true;
    }
    return result;
  }
  function loadProgress(book) {
    const stored = readStorage(storageKey(book));
    const migrated = !session && !stored && book.id === "research-methods" ? readStorage(legacyKey) : null;
    const saved = stored || migrated;
    return cleanState(book, saved);
  }
  function persist(recallAnswer) {
    const key = storageKey(activeBook);
    const saved = readStorage(key);
    if (saved && (saved.generation || 0) > progress.generation) {
      revealedRecall = null;
      replaceState(activeBook, saved);
      refreshPractice();
      return;
    }
    const existing = answerEntries(activeBook, saved == null ? void 0 : saved.answers);
    if (isRecall(activeBook)) {
      const updates = Object.assign(answerEntries(activeBook, saved == null ? void 0 : saved.recallUpdates), progress.recallUpdates, recallAnswer);
      progress.answers = Object.assign(/* @__PURE__ */ Object.create(null), progress.answers, existing, updates);
      progress.recallUpdates = session ? updates : /* @__PURE__ */ Object.create(null);
    } else {
      for (const id of Object.keys(existing)) delete progress.drafts[id];
      progress.answers = Object.assign(/* @__PURE__ */ Object.create(null), progress.answers, existing);
      Object.assign(progress.reviewed, reviewEntries(activeBook, saved == null ? void 0 : saved.reviewed));
    }
    progress.dirty = Boolean(session);
    revisions.set(activeBook.id, (revisions.get(activeBook.id) || 0) + 1);
    cacheState(activeBook, progress);
    queueSync();
  }
  function buildShelf() {
    for (const book of bookList) {
      progressByBook.set(book.id, loadProgress(book));
      const option = document.createElement("option");
      option.value = book.id;
      option.textContent = book.title;
      bookSelect.append(option);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "book-card";
      card.dataset.book = book.id;
      const title = document.createElement("span");
      title.className = "book-title";
      title.textContent = book.title;
      const stats = document.createElement("span");
      stats.className = "book-progress";
      const detail = document.createElement("span");
      detail.className = "book-detail";
      const action = document.createElement("span");
      action.className = "book-action";
      const meter = document.createElement("progress");
      meter.className = "book-meter";
      meter.max = book.questions.length;
      meter.setAttribute("aria-label", book.title + "答题进度");
      stats.append(detail, action, meter);
      card.append(title, stats);
      card.addEventListener("click", () => openBook(book.id));
      get("book-list").append(card);
      cardStats.set(book.id, { detail, action, meter });
      if (!isRecall(book)) {
        const review = document.createElement("button");
        review.className = "secondary notebook-link";
        review.type = "button";
        review.addEventListener("click", () => openBook(book.id, true));
        get("quiz-review-books").append(review);
        notebookStats.set(book.id, review);
      }
    }
  }
  function updateShelf() {
    let quizWrong = 0;
    for (const book of bookList) {
      const { detail, action, meter } = cardStats.get(book.id);
      const state = progressByBook.get(book.id);
      const count = Object.keys(state.answers).length;
      const wrong = book.questions.filter((q) => isPending(q, state)).length;
      if (isRecall(book)) {
        const notebookCount = get(book.id === "recall-uncircled" ? "uncircled-notebook-count" : "recall-notebook-count");
        if (notebookCount) notebookCount.textContent = wrong + " 个待复习";
        detail.textContent = "已背 " + count + " / " + book.questions.length + " 个 · 待复习 " + wrong;
        action.textContent = count ? "继续背诵" : "开始背诵";
      } else {
        quizWrong += wrong;
        notebookStats.get(book.id).textContent = book.title + " · " + wrong + " 道待复习";
        detail.textContent = "已答 " + count + " / " + book.questions.length + " 题 · 错题 " + wrong;
        action.textContent = count === book.questions.length ? "查看答题记录" : count ? "继续练习" : "开始练习";
      }
      meter.value = count;
    }
    get("quiz-notebook-count").textContent = quizWrong + " 道待复习";
  }
  function setPracticeVisible(visible) {
    get("shelf").hidden = visible;
    get("book-bar").hidden = !visible;
    practice.hidden = !visible;
    get("home-button").hidden = !visible;
    overview.hidden = !visible;
    get("practice-tools").hidden = !visible;
  }
  function closeOverview() {
    if (mapDialog.open) mapDialog.close();
  }
  function showShelf(focus = false) {
    closeOverview();
    activeBook = null;
    progress = null;
    document.title = "心理学刷题";
    setPracticeVisible(false);
    updateShelf();
    window.scrollTo(0, 0);
    if (focus) get("shelf-title").focus({ preventScroll: true });
  }
  function openBook(id, startReview = false) {
    var _a;
    if (!books.has(id)) return;
    closeOverview();
    activeBook = books.get(id);
    wrongOnly = startReview;
    revealedRecall = null;
    progress = progressByBook.get(id);
    setReviewPosition(startReview ? (_a = visibleQuestions()[0]) == null ? void 0 : _a.id : null);
    get("active-book").textContent = activeBook.title;
    document.title = activeBook.title + " · 心理学刷题";
    bookSelect.value = id;
    setPracticeVisible(true);
    buildOverview();
    renderQuestion();
    window.scrollTo(0, 0);
    (visibleQuestions().length ? questionText : get("return-all")).focus({ preventScroll: true });
    if (!compact.matches) showActiveNumber();
  }
  function buildOverview() {
    const recall = isRecall(activeBook);
    mapButtons.clear();
    replaceChildren(mapBody);
    replaceChildren(get("source-note-list"));
    for (const chapter of activeBook.chapters) {
      const chapterSection = document.createElement("section");
      chapterSection.className = "chapter-group";
      const title = document.createElement("h3");
      title.textContent = chapter.label;
      chapterSection.append(title);
      for (const section of chapter.sections) {
        if (section.label) {
          const caption = document.createElement("p");
          caption.className = "type-label";
          caption.textContent = section.label;
          chapterSection.append(caption);
        }
        const grid = document.createElement("div");
        grid.className = "number-grid";
        for (const question of section.questions) {
          if (wrongOnly && !isPending(question, progress)) continue;
          const button = document.createElement("button");
          button.type = "button";
          button.className = "number";
          button.textContent = recall ? question.index + 1 : question.number;
          button.addEventListener("click", () => moveTo(question.index));
          grid.append(button);
          mapButtons.set(question.id, button);
        }
        if (grid.childNodes.length) chapterSection.append(grid);
      }
      if (chapterSection.querySelector(".number-grid")) mapBody.append(chapterSection);
    }
    mapBody.scrollTop = 0;
    for (const note of activeBook.notes) {
      const item = document.createElement("li");
      item.textContent = note;
      get("source-note-list").append(item);
    }
    const sourceNotes = get("source-notes");
    sourceNotes.hidden = !activeBook.notes.length;
    sourceNotes.open = false;
    get("progress").max = activeBook.questions.length;
  }
  function updateOverview() {
    const recall = isRecall(activeBook);
    let count = 0;
    for (const question of activeBook.questions) {
      const button = mapButtons.get(question.id);
      const selection = progress.answers[question.id];
      const current = question.id === (wrongOnly ? reviewPosition : progress.position);
      if (selection) count++;
      if (!button) continue;
      let status = recall ? "未背" : "未答";
      if (selection) {
        const correct = selection === question.key;
        button.dataset.status = correct ? "correct" : "wrong";
        status = recall ? correct ? "记得" : "不记得" : correct ? "答对" : "答错";
      } else {
        delete button.dataset.status;
      }
      if (current) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
      const label = recall ? question.stem : typeName[question.kind] + "第" + question.number + "题";
      button.setAttribute("aria-label", question.chapterLabel + " " + label + "，" + status + (current ? recall ? "，当前" : "，当前题" : ""));
      button.title = label + " · " + status;
    }
    get("map-count").textContent = (recall ? "已背 " : "已答 ") + count + " / " + activeBook.questions.length;
    get("header-count").textContent = count + " / " + activeBook.questions.length;
    get("progress").value = count;
  }
  function choiceButtons(question) {
    const buttons = question.options.map((text, index) => {
      const letter = letters[index];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice";
      button.dataset.letter = letter;
      const mark = document.createElement("span");
      mark.className = "choice-letter";
      mark.textContent = letter;
      const label = document.createElement("span");
      label.className = "choice-text";
      label.textContent = text;
      const state = document.createElement("span");
      state.className = "choice-state";
      button.append(mark, label, state);
      return button;
    });
    replaceChildren(choices, ...buttons);
  }
  function setImages(id, source, alt) {
    const container = get(id);
    const files = source ? [].concat(source) : [];
    if (container.hidden && !files.length) return;
    const images = files.map((file, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "image-zoom";
      const image = document.createElement("img");
      image.className = "image-evidence";
      image.loading = "lazy";
      image.decoding = "async";
      image.src = file;
      image.alt = files.length > 1 ? alt + "第 " + (index + 1) + " 部分" : alt;
      const caption = document.createElement("span");
      caption.textContent = "放大查看";
      image.addEventListener("error", () => {
        button.dataset.loadError = "true";
        caption.textContent = "图片未能加载，点此重试";
      });
      image.addEventListener("load", () => {
        delete button.dataset.loadError;
        caption.textContent = "放大查看";
      });
      button.append(image, caption);
      button.addEventListener("click", () => {
        if (button.dataset.loadError) {
          caption.textContent = "正在重试…";
          image.src = file.startsWith("data:") ? file : file + "?retry=" + Date.now();
          return;
        }
        const dialog = get("scan-dialog");
        const target = get("scan-image");
        target.src = file;
        target.alt = image.alt;
        get("scan-title").textContent = image.alt;
        dialog.showModal();
        dialog.scrollTop = 0;
        dialog.scrollLeft = 0;
      });
      return button;
    });
    replaceChildren(container, ...images);
    container.hidden = !images.length;
  }
  function currentQuestion() {
    return activeBook.questionById.get(wrongOnly ? reviewPosition : progress.position);
  }
  function showAnswerState() {
    const question = currentQuestion();
    if (wrongOnly) {
      for (const button of choices.children) {
        const picked = reviewDraft.includes(button.dataset.letter);
        button.dataset.tone = picked ? "selected" : "";
        if (question.kind === "multi") button.setAttribute("aria-pressed", String(picked));
      }
      get("submission").hidden = question.kind !== "multi";
      get("submit-answer").disabled = !reviewDraft;
      get("selection-count").textContent = reviewDraft ? "已选 " + [...reviewDraft].join("、") : "选齐后提交";
      feedback.hidden = true;
      return;
    }
    const submitted = progress.answers[question.id] || "";
    const draft = progress.drafts[question.id] || "";
    const multi = question.kind === "multi";
    const correct = submitted === question.key;
    for (const button of choices.children) {
      const letter = button.dataset.letter;
      const chosen = submitted.includes(letter);
      const included = draft.includes(letter);
      const isKey = question.key.includes(letter);
      const state = button.lastElementChild;
      button.dataset.tone = "";
      state.textContent = "";
      button.setAttribute("aria-disabled", String(Boolean(submitted)));
      if (!submitted && multi) {
        button.setAttribute("aria-pressed", String(included));
        if (included) {
          button.dataset.tone = "selected";
          state.textContent = "已选";
        }
      } else {
        button.removeAttribute("aria-pressed");
      }
      if (submitted && isKey) {
        button.dataset.tone = "correct";
        state.textContent = chosen ? "✓ 正确" : "✓ 正确项";
      } else if (submitted && chosen) {
        button.dataset.tone = "wrong";
        state.textContent = "× 选错";
      }
    }
    get("submission").hidden = !multi || Boolean(submitted);
    get("submit-answer").disabled = !draft;
    get("selection-count").textContent = draft ? "已选 " + [...draft].join("、") : "选齐后提交";
    feedback.hidden = !submitted;
    if (submitted) {
      feedback.dataset.result = correct ? "correct" : "wrong";
      get("result").textContent = correct ? "✓ 回答正确" : "× 回答错误";
      get("answer-key").textContent = (question.correctedAnswer ? "校对答案  " : "标准答案  ") + [...question.key].join("、");
      get("submitted-key").textContent = "你的选择  " + [...submitted].join("、");
      get("submitted-key").hidden = correct;
      get("explanation-title").textContent = question.supplemental ? "补充解析" : question.explanationSummary ? "解析要点" : "原书解析";
      get("explanation-text").textContent = question.explanation;
      get("editor-note").hidden = !question.warning;
      get("editor-note").textContent = question.warning || "";
    }
    setImages("explanation-image", submitted && question.explanationImage, "本题原书解析截图");
  }
  function renderRecallText(text) {
    const target = get("recall-knowledge-text");
    target.classList.toggle("original-note", (activeBook == null ? void 0 : activeBook.textFormat) === "original-note");
    const parts = text.split(/(^[0-9０-９]{1,2}[.．、](?![0-9０-９])|[（(][ \t]*[0-9０-９]{1,2}[ \t]*[)）]|[①-⑳])/m);
    const content = document.createDocumentFragment();
    parts.forEach((part, index) => {
      if (!part) return;
      if (index % 2 === 0) {
        content.appendChild(document.createTextNode(part));
      } else {
        const marker = document.createElement("mark");
        marker.className = "recall-number";
        marker.textContent = part;
        content.appendChild(marker);
      }
    });
    replaceChildren(target, content);
  }
  function renderQuestion() {
    const recall = isRecall(activeBook);
    const visible = visibleQuestions();
    get("edit-recall").hidden = !recall || !session;
    get("question-card").hidden = wrongOnly && !visible.length;
    get("question-card").classList.toggle("recall-card", recall);
    get("empty-wrong").hidden = !wrongOnly || Boolean(visible.length);
    const wrong = activeBook.questions.filter((q) => isPending(q, progress)).length;
    const notebook = recall ? "背诵错题本" : "错题本";
    get("wrong-toggle").textContent = wrongOnly ? recall ? "查看全部概念" : "查看全部题目" : notebook + "（" + wrong + "）";
    get("wrong-toggle").setAttribute("aria-pressed", String(wrongOnly));
    get("empty-wrong-title").textContent = recall ? "没有待复习的概念" : "这本书还没有错题";
    get("empty-wrong-message").textContent = recall ? "选择「不记得」的概念会收在这里。" : "答错的题会自动收集到这里。";
    get("return-all").textContent = recall ? "继续背诵" : "继续刷题";
    get("overview-label").textContent = get("map-title").textContent = recall ? "概念总览" : "题目总览";
    get("legend-new").textContent = recall ? "未背" : "未答";
    get("legend-correct").textContent = recall ? "记得" : "答对";
    get("legend-wrong").textContent = recall ? "不记得" : "答错";
    get("previous").textContent = recall ? "上一张" : "上一题";
    get("next").textContent = recall ? "下一张" : "下一题";
    updateOverview();
    if (!visible.length) return;
    const question = currentQuestion();
    get("chapter-name").textContent = question.chapterLabel;
    get("question-type").textContent = recall ? wrongOnly ? "复习" : "概念回忆" : typeName[question.kind] + "题";
    get("question-number").textContent = recall ? question.cue || "" : "原书第 " + question.number + " 题";
    const viewIndex = visible.indexOf(question);
    get("position").textContent = (wrongOnly ? recall ? "复习 " : "错题 " : "第 ") + (viewIndex + 1) + " / " + visible.length + (recall ? " 个" : " 题");
    questionText.textContent = question.stem;
    setImages("question-image", question.questionImage, "本题插图");
    get("announcement").textContent = "";
    choices.hidden = recall;
    get("recall-controls").hidden = !recall;
    if (recall) {
      const revealed = revealedRecall === question.id && progress.answers[question.id] === "B";
      get("submission").hidden = feedback.hidden = true;
      get("recall-knowledge").hidden = !revealed;
      get("recall-content-status").textContent = contentMessage;
      get("recall-content-status").hidden = !contentMessage;
      renderRecallText(revealed ? question.explanation : "");
      get("recall-forget").setAttribute("aria-expanded", String(revealed));
      get("recall-empty-status").hidden = wrongOnly || viewIndex !== visible.length - 1 || progress.answers[question.id] !== "A";
    } else {
      choiceButtons(question);
      showAnswerState();
    }
    get("previous").disabled = viewIndex === 0;
    get("next").disabled = viewIndex === visible.length - 1;
  }
  function showActiveNumber(focus = false) {
    if (!progress) return;
    const button = mapButtons.get(wrongOnly ? reviewPosition : progress.position);
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const frame = mapBody.getBoundingClientRect();
    if (rect.top < frame.top + 4 || rect.bottom > frame.bottom - 4) {
      mapBody.scrollTop += rect.top - frame.top - (frame.height - rect.height) / 2;
    }
    if (focus) button.focus({ preventScroll: true });
  }
  function moveTo(index, recallAnswer) {
    const question = activeBook.questions[index];
    if (!question) return;
    closeOverview();
    revealedRecall = null;
    if (wrongOnly) {
      setReviewPosition(question.id);
      if (recallAnswer) persist(recallAnswer);
    } else {
      progress.position = question.id;
      persist(recallAnswer);
    }
    renderQuestion();
    window.scrollTo(0, 0);
    questionText.focus({ preventScroll: true });
    if (!compact.matches) showActiveNumber();
  }
  function gradeRecall(remembered) {
    if (!isRecall(activeBook)) return;
    const question = currentQuestion();
    const visible = visibleQuestions();
    const index = visible.indexOf(question);
    if (index < 0) return;
    const result = { [question.id]: remembered ? "A" : "B" };
    const next = visible[index + 1] || wrongOnly && visible[index - 1];
    if (remembered && next) {
      moveTo(next.index, result);
    } else {
      revealedRecall = remembered ? null : question.id;
      persist(result);
      renderQuestion();
      if (wrongOnly && remembered) get("return-all").focus();
    }
    if (remembered && wrongOnly) {
      buildOverview();
      updateOverview();
    }
    updateShelf();
    get("announcement").textContent = remembered ? "已标记记得。" : "已加入背诵错题本，笔记原文已展开。";
  }
  function submit(letterSet) {
    const question = currentQuestion();
    if (!letterSet || !question) return;
    if (wrongOnly) {
      if (letterSet !== question.key) {
        reviewDraft = "";
        get("review-attempt").hidden = false;
        showAnswerState();
        return;
      }
      const queue = visibleQuestions();
      const index = queue.indexOf(question);
      const next = queue[index + 1] || queue[index - 1];
      progress.reviewed[question.id] = true;
      persist();
      buildOverview();
      if (next) moveTo(next.index);
      else {
        setReviewPosition(null);
        renderQuestion();
        get("return-all").focus();
      }
      updateShelf();
      get("announcement").textContent = "答对了，已移出错题本。";
      return;
    }
    if (progress.answers[question.id]) return;
    progress.answers[question.id] = letterSet;
    delete progress.drafts[question.id];
    persist();
    showAnswerState();
    updateOverview();
    get("announcement").textContent = get("result").textContent + "。" + get("answer-key").textContent;
    const frame = feedback.getBoundingClientRect();
    if (frame.top + Math.min(130, frame.height) > window.innerHeight) {
      feedback.scrollIntoView({ block: "start", behavior: "auto" });
    }
  }
  function syncOverviewSurface() {
    if (compact.matches) {
      mapDialog.append(map);
      overview.setAttribute("aria-haspopup", "dialog");
    } else {
      closeOverview();
      practice.append(map);
      overview.removeAttribute("aria-haspopup");
      showActiveNumber();
    }
  }
  choices.addEventListener("click", (event) => {
    const choice = event.target.closest(".choice");
    const question = currentQuestion();
    if (!choice || !question || !wrongOnly && progress.answers[question.id]) return;
    const letter = choice.dataset.letter;
    if (question.kind === "single") {
      submit(letter);
    } else {
      const prior = wrongOnly ? reviewDraft : progress.drafts[question.id] || "";
      const picked = prior.includes(letter) ? prior.replace(letter, "") : [...prior, letter].sort().join("");
      if (wrongOnly) {
        reviewDraft = picked;
        get("review-attempt").hidden = true;
      } else {
        if (picked) progress.drafts[question.id] = picked;
        else delete progress.drafts[question.id];
        persist();
      }
      showAnswerState();
    }
  });
  get("submit-answer").addEventListener("click", () => submit(wrongOnly ? reviewDraft : progress.drafts[progress.position]));
  get("recall-remember").addEventListener("click", () => gradeRecall(true));
  get("recall-forget").addEventListener("click", () => gradeRecall(false));
  get("edit-recall").addEventListener("click", openRecallEditor);
  get("recall-edit-cancel").addEventListener("click", () => {
    if (savingRecall) return;
    editingRecall = null;
    get("recall-edit-dialog").close();
  });
  get("recall-edit-dialog").addEventListener("cancel", (event) => {
    if (savingRecall) event.preventDefault();
    else editingRecall = null;
  });
  get("recall-edit-form").addEventListener("submit", async (event) => {
    var _a;
    event.preventDefault();
    const editor = editingRecall;
    if (!editor || !session || savingRecall || editor.epoch !== accountEpoch) return;
    const stem = get("recall-edit-stem").value;
    const explanation = get("recall-edit-explanation").value;
    if (!stem.trim() || !explanation.trim()) {
      get("recall-edit-error").textContent = "题干和解析不能为空。";
      get("recall-edit-error").hidden = false;
      return;
    }
    savingRecall = true;
    editFieldsDisabled(true);
    get("recall-edit-cancel").disabled = true;
    get("recall-edit-save").textContent = "正在保存…";
    get("recall-edit-error").hidden = true;
    try {
      const result = await request("/recall-content/" + editor.question.id, "POST", { stem, explanation, revision: editor.revision });
      if (editor.epoch !== accountEpoch || editingRecall !== editor) return;
      applyRecallContents({ [editor.question.id]: result.content });
      contentMessage = "修改已保存。";
      editingRecall = null;
      get("recall-edit-dialog").close();
      buildOverview();
      renderQuestion();
      questionText.focus({ preventScroll: true });
      get("announcement").textContent = "题干和解析已保存。";
    } catch (error) {
      if (editingRecall !== editor) return;
      if (error.status === 409) {
        applyRecallContents({ [editor.question.id]: error.content });
        editor.revision = ((_a = error.content) == null ? void 0 : _a.revision) || 0;
        get("recall-edit-error").textContent = "这道题已在另一设备修改。你的输入已保留；再次保存会用当前输入覆盖最新内容。";
      } else {
        get("recall-edit-error").textContent = error.status === 401 ? "登录已过期，请重新登录。当前输入已保留。" : "未能确认保存成功，当前输入已保留，请联网后重试。";
      }
      get("recall-edit-error").hidden = false;
    } finally {
      savingRecall = false;
      editFieldsDisabled(false);
      get("recall-edit-cancel").disabled = false;
      get("recall-edit-save").textContent = "保存修改";
    }
  });
  function stepQuestion(delta) {
    const visible = visibleQuestions();
    const next = visible[visible.indexOf(currentQuestion()) + delta];
    if (next) moveTo(next.index);
  }
  get("previous").addEventListener("click", () => stepQuestion(-1));
  get("next").addEventListener("click", () => stepQuestion(1));
  get("home-button").addEventListener("click", () => showShelf(true));
  get("quiz-notebook").addEventListener("click", () => {
    const section = get("quiz-review-books");
    section.hidden = !section.hidden;
    get("quiz-notebook").setAttribute("aria-expanded", String(!section.hidden));
  });
  get("recall-notebook").addEventListener("click", () => openBook("recall", true));
  if (get("uncircled-notebook")) get("uncircled-notebook").addEventListener("click", () => openBook("recall-uncircled", true));
  bookSelect.addEventListener("change", () => openBook(bookSelect.value));
  overview.addEventListener("click", () => {
    if (compact.matches && !mapDialog.open) mapDialog.showModal();
    showActiveNumber(true);
  });
  get("close-map").addEventListener("click", closeOverview);
  get("close-scan").addEventListener("click", () => get("scan-dialog").close());
  if (compact.addEventListener) compact.addEventListener("change", syncOverviewSurface);
  else compact.addListener(syncOverviewSurface);
  window.addEventListener("storage", (event) => {
    if (event.key === sessionKey) {
      location.reload();
      return;
    }
    const book = bookList.find((book2) => storageKey(book2) === event.key);
    if (!book) return;
    const reloaded = loadProgress(book);
    replaceState(book, reloaded);
    refreshPractice();
    if (reloaded.dirty) queueSync();
  });
  get("wrong-toggle").addEventListener("click", () => toggleWrong());
  get("return-all").addEventListener("click", () => toggleWrong(false));
  get("reset-book").addEventListener("click", async () => {
    const book = activeBook;
    if (!book) return;
    const progressLabel = isRecall(book) ? "背诵进度和待复习记录" : "答题进度和错题";
    if (!confirm("清空《" + book.title + "》的全部" + progressLabel + "？其他书册不会受影响。")) return;
    const epoch = accountEpoch;
    resetting = true;
    get("reset-book").disabled = true;
    try {
      if (syncPromise) await syncPromise;
      let cleared;
      if (session) {
        try {
          cleared = (await request("/progress/" + book.id, "DELETE", { generation: progressByBook.get(book.id).generation })).state;
        } catch (error) {
          if (error.status !== 409) throw error;
          cleared = (await request("/progress/" + book.id, "DELETE", { generation: error.state.generation })).state;
        }
      } else cleared = { generation: progressByBook.get(book.id).generation + 1 };
      if (epoch !== accountEpoch) return;
      replaceState(book, cleared);
      wrongOnly = false;
      setReviewPosition(null);
      revealedRecall = null;
      refreshPractice();
      accountStatus("本书进度已清空，已同步到云端");
    } catch (e) {
      accountStatus("未能清空云端进度，请联网后重试");
    } finally {
      resetting = false;
      get("reset-book").disabled = false;
      if (bookList.some((book2) => progressByBook.get(book2.id).dirty)) queueSync();
    }
  });
  get("account-button").addEventListener("click", () => {
    get("login-error").hidden = true;
    get("login-dialog").showModal();
  });
  get("cancel-login").addEventListener("click", () => get("login-dialog").close());
  get("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    get("login-submit").disabled = true;
    get("login-error").hidden = true;
    try {
      const result = await request("/login", "POST", { username: get("login-username").value.trim(), password: get("login-password").value }, null);
      if (session) await synchronize();
      accountEpoch++;
      session = result;
      try {
        localStorage.setItem(sessionKey, JSON.stringify(session));
      } catch (e) {
        reportStorageIssue();
      }
      for (const book of bookList) progressByBook.set(book.id, loadProgress(book));
      get("login-password").value = "";
      get("login-dialog").close();
      showShelf();
      accountStatus("正在读取云端进度…");
      await pullProgress();
      await pullRecallContents();
    } catch (error) {
      get("login-error").textContent = error.status ? error.message : "暂时无法连接服务器，请稍后重试。";
      get("login-error").hidden = false;
    } finally {
      get("login-submit").disabled = false;
    }
  });
  get("logout-button").addEventListener("click", async () => {
    if (savingRecall) return;
    editingRecall = null;
    get("recall-edit-dialog").close();
    get("logout-button").disabled = true;
    try {
      await synchronize();
      await request("/logout", "POST", {}).catch(() => {
      });
      accountEpoch++;
      session = null;
      try {
        localStorage.removeItem(sessionKey);
      } catch (e) {
        reportStorageIssue();
      }
      for (const book of bookList) progressByBook.set(book.id, loadProgress(book));
      showShelf();
      accountStatus("");
    } finally {
      get("logout-button").disabled = false;
    }
  });
  window.addEventListener("online", () => {
    pullProgress();
    pullRecallContents();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      pullRecallContents();
      if (session && !resetting && !syncPromise) pullProgress();
    }
  });
  setInterval(() => {
    pullRecallContents();
    if (session && !resetting && !syncPromise) pullProgress();
  }, 3e4);
  applyRecallContents(readStorage(contentCacheKey));
  buildShelf();
  get("question-card").hidden = false;
  map.hidden = false;
  get("storage-status").hidden = !storageUnavailable;
  syncOverviewSurface();
  showShelf();
  accountStatus(session ? "正在读取云端进度…" : "");
  if (window.PracticeStartup) window.PracticeStartup.ready();
  if (session) pullProgress();
  pullRecallContents();
})().catch((error) => {
  console.error("Practice startup failed", error);
  if (window.PracticeStartup) window.PracticeStartup.fail();
});
