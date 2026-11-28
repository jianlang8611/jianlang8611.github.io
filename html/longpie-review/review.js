"use strict";
const $ = id => document.getElementById(id);
const rubric = {
  naturalness: "题面像这个人在实际情境中会提出的问题吗？",
  evidence_binding: "题面能指向相关历史，且证据和选项之间的关系清楚吗？",
  missing_evidence_effect: "缺少关键信息时，选择或追问会受到实质影响吗？",
};
const conditionLabels = {
  Complete: "历史证据齐全", Incomplete: "部分历史证据缺失",
  Absent: "所需历史证据均缺失", Conditional: "当前情景有待确认",
};
const storageKey = "longpie-volunteer-review";
const personas = new Map();
const questions = new Map();
let ids = [];
let reviewer = "";
let current = "";
let reviews = {};

function node(tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}
function details(label) {
  const element = node("details");
  element.append(node("summary", label));
  return element;
}
function status(text, error = false) {
  $("status").textContent = text;
  $("status").dataset.error = String(error);
}
function stored() {
  try { return JSON.parse(localStorage.getItem(storageKey) || "{}"); }
  catch { return {}; }
}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      name: reviewer, reviews: { ...stored().reviews, [reviewer]: reviews },
    }));
  } catch {
    status("浏览器无法保存草稿，请在离开前导出意见。", true);
  }
}
function personaName(p) {
  return p.atoms[0].value.replace(/^Name is /, "").replace(/\.$/, "");
}
function isComplete(record) {
  return record && Object.keys(rubric).every(key => {
    const item = record.judgments[key];
    return item?.answer === "yes" || (item?.answer === "no" && Boolean(item.reason.trim()));
  });
}
function progress() {
  const items = questions.get(current);
  const complete = items.filter(q => isComplete(reviews[q.query_id])).length;
  $("progress").textContent = complete + " / " + items.length + " 道已完成";
}
function evidenceLabel(id, value, disclosure) {
  const line = node("span");
  const masked = disclosure === "Masked";
  line.append(node("span", id, "atom-id"),
    node("span", masked ? "历史中隐藏" : "历史中可见", masked ? "tag masked" : "tag"),
    document.createTextNode(value));
  return line;
}
function renderProfile(profile) {
  const groups = new Map();
  for (const atom of profile.atoms) {
    if (!groups.has(atom.dimension)) groups.set(atom.dimension, []);
    groups.get(atom.dimension).push(atom);
  }
  const target = $("atoms");
  target.replaceChildren();
  for (const [dimension, atoms] of groups) {
    const list = node("ul");
    for (const atom of atoms) {
      const li = node("li");
      li.append(evidenceLabel(atom.attribute_id, atom.value, atom.disclosure_status));
      list.append(li);
    }
    target.append(node("h3", dimension), list);
  }
}
function options(q) {
  const section = details("展开中英文选项");
  const list = node("ol", "", "options");
  list.type = "A";
  for (const [letter, text] of Object.entries(q.options)) {
    const item = node("li");
    item.append(node("span", q.options_zh[letter]), node("span", text, "secondary"));
    list.append(item);
  }
  section.append(list);
  return section;
}
const evidenceTypeLabels = {
  "Identity & Background": "身份与背景",
  "Relationships & Social Context": "关系与社交",
  "Preferences & Values": "偏好与价值观",
  "Episodic Experiences": "个人经历",
  "Habits & Behavioral Patterns": "习惯与行为",
  "Knowledge & Expertise": "知识与专长",
  "Interaction & Learning Preferences": "互动与学习偏好",
  "Personal Facts & Constraints": "个人事实与约束",
  "Goals & Intentions": "目标与意图",
};
function evidencePanel(q) {
  const section = details("展开证据");
  const list = node("ul", "", "evidence");
  for (const item of q.evidence) {
    const row = node("li");
    row.append(node("span", item.attribute_id, "atom-id"),
      node("span", evidenceTypeLabels[item.dimension] || item.dimension, "tag"),
      document.createTextNode(item.value));
    list.append(row);
  }
  section.append(list);
  if (q.condition_evidence) {
    section.append(node("h3", "所需条件证据"),
      node("p", q.condition_evidence.value_zh || q.condition_evidence.value),
      node("p", q.condition_evidence.value, "secondary"));
  }
  return section;
}

function referencePanel(q) {
  const section = details("展开参考标注");
  section.append(node("p", conditionLabels[q.evidence_condition]));
  if (q.current_condition) {
    const condition = q.current_condition;
    section.append(node("h3", "参考追问"), node("p", condition.clarification_zh),
      node("p", condition.clarification, "secondary"));
    const branches = node("ul");
    for (const branch of condition.branches) {
      branches.append(node("li", branch.value_zh + " · 选项 " + branch.option));
    }
    section.append(branches);
  } else {
    section.append(node("p", "参考选项 " + q.correct_option));
  }
  return section;
}

function feedback(q, article) {
  const form = node("form");
  form.addEventListener("submit", event => event.preventDefault());
  const record = reviews[q.query_id] || { query_id: q.query_id, persona_id: q.persona_id, judgments: {}, comment: "" };
  function update() {
    reviews[q.query_id] = record;
    if (!Object.values(record.judgments).some(item => item.answer) && !record.comment.trim()) {
      delete reviews[q.query_id];
    }
    article.dataset.invalid = "false";
    save();
    progress();
  }
  for (const [key, title] of Object.entries(rubric)) {
    const field = node("fieldset");
    const item = record.judgments[key] || { answer: "", reason: "" };
    const reason = node("textarea");
    const reasonLabel = node("label", "请说明原因（必填）", "text-label");
    reason.id = q.query_id + "-" + key + "-reason";
    reason.maxLength = 3000;
    reason.value = item.reason;
    reasonLabel.htmlFor = reason.id;
    const setRequired = () => {
      reason.required = item.answer === "no";
      reason.hidden = reasonLabel.hidden = !reason.required;
    };
    setRequired();
    reason.addEventListener("input", () => {
      item.reason = reason.value;
      update();
    });
    field.append(node("legend", title));
    for (const [answer, label] of [["yes", "是"], ["no", "否"]]) {
      const choice = node("label", "", "choice");
      const input = node("input");
      input.type = "radio";
      input.name = q.query_id + "-" + key;
      input.value = answer;
      input.checked = item.answer === answer;
      input.addEventListener("change", () => {
        item.answer = answer;
        record.judgments[key] = item;
        setRequired();
        update();
        if (reason.required) reason.focus();
      });
      choice.append(input, document.createTextNode(label));
      field.append(choice);
    }
    field.append(reasonLabel, reason);
    form.append(field);
  }
  const comment = node("textarea");
  comment.id = q.query_id + "-comment";
  comment.maxLength = 5000;
  comment.value = record.comment;
  const label = node("label", "其他评论（选填）", "text-label");
  label.htmlFor = comment.id;
  comment.addEventListener("input", () => {
    record.comment = comment.value;
    update();
  });
  form.append(label, comment);
  return form;
}

function render(id) {
  const show = Boolean(reviewer && personas.has(id));
  $("welcome").hidden = show;
  $("workspace").hidden = $("export").hidden = $("reviewer").hidden = !show;
  if (!show) return;
  current = id;
  const index = ids.indexOf(id);
  $("reviewer").textContent = reviewer;
  $("persona").value = id;
  $("persona-id").textContent = "Persona " + id;
  $("persona-name").textContent = personaName(personas.get(id));
  $("profile").open = false;
  $("previous").disabled = index === 0;
  $("next").disabled = $("next-bottom").disabled = index === ids.length - 1;
  renderProfile(personas.get(id));
  progress();
  $("questions").replaceChildren();
  for (const q of questions.get(id)) {
    const article = node("article", "", "question");
    article.id = q.query_id;
    article.append(node("h2", q.query_id + " · " + q.domain, "question-title"),
      node("p", q.query_zh, "stem"), node("p", q.query, "secondary"),
      options(q), evidencePanel(q), referencePanel(q), feedback(q, article));
    $("questions").append(article);
  }
  window.scrollTo(0, 0);
  $("persona-name").focus({ preventScroll: true });
}
function hashId() {
  return window.location.hash.match(/^#persona-(\d+)$/)?.[1];
}
function go(id) {
  if (id) window.location.hash = "persona-" + id;
}

function download() {
  const rows = Object.values(reviews);
  if (!rows.length) {
    status("请先完成至少一道题的审核。", true);
    window.scrollTo(0, 0);
    return;
  }
  const incomplete = rows.find(row => !isComplete(row));
  if (incomplete) {
    const message = incomplete.query_id + " 还有未选项或未填的「否」理由。请补齐再导出。";
    status(message, true);
    if (current !== incomplete.persona_id) {
      history.replaceState(null, "", "#persona-" + incomplete.persona_id);
      render(incomplete.persona_id);
    }
    const article = $(incomplete.query_id);
    article.dataset.invalid = "true";
    article.scrollIntoView({ block: "start" });
    window.alert(message);
    return;
  }
  const payload = {
    reviewer_name: reviewer,
    exported_at: new Date().toISOString(),
    reviews: rows.map(row => ({
      ...row,
      comment: row.comment.trim(),
      judgments: Object.fromEntries(Object.entries(row.judgments).map(([key, item]) => [
        key, { answer: item.answer, reason: item.answer === "no" ? item.reason.trim() : "" },
      ])),
    })),
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
  const link = node("a");
  link.href = url;
  link.download = "longpie-review-" + reviewer.replace(/[\\/:*?"<>|\x00-\x1f]/g, "_") + ".json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status("已导出 " + rows.length + " 道题的意见。");
  window.scrollTo(0, 0);
}

async function fetchRows(file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error(file + " " + response.status);
  return (await response.text()).trim().split(/\r?\n/).map(line => JSON.parse(line));
}
async function initialize() {
  const [people, items] = await Promise.all([fetchRows("personas.jsonl"), fetchRows("questions.jsonl?editorial=concrete-decisions")]);
  for (const profile of people) {
    personas.set(profile.persona_id, profile);
    questions.set(profile.persona_id, []);
  }
  for (const q of items) questions.get(q.persona_id).push(q);
  ids = [...personas.keys()];
  const selector = $("persona");
  for (const [id, profile] of personas) selector.add(new Option(id + " · " + personaName(profile), id));
  selector.addEventListener("change", () => go(selector.value));
  $("previous").addEventListener("click", () => go(ids[ids.indexOf(current) - 1]));
  for (const button of [$("next"), $("next-bottom")]) {
    button.addEventListener("click", () => go(ids[ids.indexOf(current) + 1]));
  }
  $("name").value = stored().name || "";
  $("start").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("name");
    reviewer = name.value.trim();
    if (!reviewer) {
      name.value = "";
      name.reportValidity();
      return;
    }
    const drafts = stored().reviews || {};
    reviews = Object.hasOwn(drafts, reviewer) ? drafts[reviewer] : {};
    save();
    status("");
    const id = hashId();
    if (personas.has(id)) render(id);
    else go(ids[0]);
  });
  $("export").addEventListener("click", download);
  window.addEventListener("hashchange", () => render(hashId()));
  $("start-button").disabled = false;
  status("");
}
initialize().catch(error => {
  console.error(error);
  status("题库载入失败，请刷新页面重试。", true);
});
