'use strict';

const data = JSON.parse(byId('review-data').textContent);
const position = catalog.findIndex(item => item.persona_id === data.persona_id);
const entry = catalog[position];
const reviewer = reviewStore.name();
const person = data.base.identity_and_background;
const previousPage = catalog[position - 1]?.page || 'index.html';
const nextPage = catalog[position + 1]?.page;
const finishLabel = nextPage ? '保存并下一页 →' : '完成并导出全部 JSON';
const {questions, plans} = data;
const atoms = new Map(data.atoms.map(atom => [atom.atom_id, atom]));
const contexts = new Map(data.contexts.map(context => [context.id, context]));
const sourceNames = {P:'个人知识', W:'世界知识', C:'当前材料'};
const groupNames = {
  identity_and_background:'身份与背景', knowledge_and_expertise:'知识与技能',
  preferences_and_values:'偏好与价值观', goals_and_intentions:'目标与意图',
  personal_facts_and_constraints:'个人事实与约束', relationships_and_social_context:'关系与社交背景',
  episodic_experiences:'经历', habits_and_behavioral_patterns:'习惯与行为模式',
  interaction_and_learning_preferences:'交互与学习偏好'
};
const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
const numberLabel = number => String(number).padStart(2,'0');
const source = code => `<span class="source ${code}" title="${sourceNames[code]}">${code}</span>`;
const pretty = value => esc(JSON.stringify(value, null, 2));

function valueHTML(value) {
  if (Array.isArray(value)) return `<ul>${value.map(item => `<li>${valueHTML(item)}</li>`).join('')}</ul>`;
  if (value && typeof value === 'object') return `<dl>${Object.entries(value).map(([key, item]) =>
    `<dt>${esc(key.replaceAll('_',' '))}</dt><dd>${valueHTML(item)}</dd>`).join('')}</dl>`;
  return esc(value);
}

function note(id, label) {
  return `<label class="note" hidden>${label} <span>必填</span>
    <textarea id="${id}-note" rows="3"></textarea></label>`;
}

function choices(id, title, options, trigger, detail) {
  return `<fieldset id="${id}" data-trigger="${trigger}"><legend>${title}</legend>
    <div class="choices">${options.map(([value,label]) =>
      `<label><input type="radio" name="${id}" value="${value}">${label}</label>`).join('')}</div>
    ${detail ? note(id, detail) : ''}</fieldset>`;
}

function profileHTML() {
  return `<section class="panel profile" id="profile-card">
    <div class="section-line"><h2>人物画像</h2><span class="badge">${data.atoms.length} 条扩充事实</span></div>
    <p class="bio" lang="en">${esc(person.bio)}</p>
    <details class="profile-details"><summary>完整基础信息</summary>
      ${Object.entries(data.base).filter(([key]) => key !== 'persona_id').map(([key,item]) =>
        `<details class="base-group"><summary>${esc(groupNames[key] || key)}</summary>${valueHTML(item)}</details>`).join('')}
    </details>
    <details class="profile-details"><summary>扩充信息 · ${data.atoms.length} 条</summary>
      <ol>${data.atoms.map(atom => `<li id="${atom.atom_id}"><code>${atom.atom_id}</code> ${esc(atom.statement)}
        ${(atom.visualization.history_plan_ids || []).map(planButton).join('')}</li>`).join('')}</ol>
    </details>
    ${choices('profile','画像有矛盾、不真实或不合适之处吗？',[['no','没有'],['yes','有']],'yes','请说明原因')}
  </section>`;
}

function imageHTML(context) {
  return `<img src="${esc(context.image)}" alt="${esc(context.description)}">`;
}

function materialHTML(contextId) {
  const context = contexts.get(contextId);
  return context.image
    ? `<button class="image-button" data-image="${contextId}">${imageHTML(context)}<span>放大图片 ↗</span></button>`
    : `<pre class="context">${esc(context.text)}</pre>`;
}

function wordingHTML(id) {
  return `<section class="wording">
    ${choices(id+'-machine','题面是否机器味重？',[['yes','是'],['no','否']],'yes','请用自然英文重写，保留原意、线索和答案范围')}
    ${choices(id+'-implicit','题面是否为隐性链条？',[['yes','是 · 隐性'],['no','否 · 显性']],'no','请用「｜」标出断点，或指出显式给出的步骤')}
    <p class="hint">只看提问句。不能自然拆成多步指令即为隐性。无信息量的铺垫和嵌套关系不算断句。</p>
  </section>`;
}

function answerHTML(id, title) {
  return choices(id,title+'正确吗？',[['yes','正确'],['no','不正确']],'no','请填写正确答案');
}

function issueHTML(id, key, label) {
  const field = id + '-issue-' + key;
  return `<div class="issue" ${key === 'shortcut' ? 'hidden' : ''}>
    <label><input type="checkbox" id="${field}" data-edge="${key}">${label}</label>
    ${note(field,'请指出问题并给出纠正建议')}</div>`;
}

function planButton(planId) {
  return `<button class="text-button" data-plan="${planId}">历史图片 · ${esc(planId)}</button>`;
}

function hopHTML(question, hop) {
  const id = question.question_id;
  const index = hop.hop_id;
  return `<section class="hop">
    <div class="hop-head">第 ${index} 跳 ${source(hop.source)} ${sourceNames[hop.source]}
      ${hop.visual_requirement === 'planned_history_image' ? '<span class="pending-image">历史图片待生成</span>' : ''}</div>
    <p lang="en">${esc(hop.question)}</p>
    <div class="answer">${valueHTML(hop.answer)}</div>
    ${answerHTML(id + '-hop-' + index,'本跳答案')}
    <div class="evidence">${hop.evidence_ids.map(evidence =>
      `<button class="text-button" data-evidence="${esc(evidence)}">查看证据 · ${esc(evidence)} ↗</button>`).join('')}
      ${hop.history_visual_plan_ids.map(planButton).join('')}</div>
  </section>`;
}

function branchHeader(question) {
  const pair = '(' + source('P') + ', ' + source('P') + ')';
  return question.chain_type === 'C->(P,P)' ? source('C') + ' → ' + pair :
    pair + ' → ' + source(question.hops[2].source);
}

function layoutBranches(question, content, compact) {
  const split = question.chain_type === 'C->(P,P)';
  const pair = '<div class="branch-pair">' + question.hops.filter(hop => hop.source === 'P').map(content).join('') + '</div>';
  const single = '<div class="branch-single">' + content(question.hops.find(hop => hop.source !== 'P')) + '</div>';
  const direction = split ? ['↙', '↘'] : ['↘', '↙'];
  const arrows = '<div class="arrows" aria-hidden="true"><span>' + direction[0] + '</span><span>' + direction[1] + '</span></div>';
  return '<div class="' + (compact ? 'branch-map' : 'steps') + '">' +
    (split ? single + arrows + pair : pair + arrows + single) + '</div>';
}

function graphHTML(question) {
  const diagram = layoutBranches(question, hop =>
    '<div><small>第 ' + hop.hop_id + ' 跳 · ' + sourceNames[hop.source] + '</small><strong>' + valueHTML(hop.answer) + '</strong></div>', true);
  const issues = question.edges.map(edge => {
    const [from,to] = edge.split('-');
    return issueHTML(question.question_id, edge, '第 ' + from + ' → ' + to + ' 跳的依赖有问题');
  }).join('');
  return diagram + '<p class="hint">分别检查两条箭头。勾选有问题的分支会自动将整条链标为不成立。</p>' + issues;
}

function finalHTML(final) {
  if (!final.labels) return '<div class="answer">' + valueHTML(final.value) + '</div>';
  return '<div class="branch-pair">' + final.labels.map((label,index) =>
    '<div class="answer"><small>' + (index + 1) + ' · ' + esc(label) + '</small>' + valueHTML(final.value[index]) + '</div>'
  ).join('') + '</div>';
}

function questionHTML(question, index) {
  const id = question.question_id;
  const scoring = {normalized_exact:'规范化匹配',unordered_set_exact:'完整集合 · 顺序不限',ordered_list_exact:'有序列表 · 顺序须一致'};
  return `<details class="panel question" id="${id}" ${index === 0 ? 'open' : ''}>
    <summary>
      <span class="qmeta"><b>Q${numberLabel(index+1)}</b><span class="structure-label">${branchHeader(question)}</span>
      <span class="state" id="${id}-state">待审核</span></span>
      <strong lang="en">${esc(question.question)}</strong>
    </summary>
    <div class="inside">
      ${question.context_ids.map(materialHTML).join('')}
      ${wordingHTML(id)}
      <h3>逐跳核对</h3>
      <p class="hint">${question.chain_type === 'C->(P,P)' ? '第 1 跳确定目标。第 2、3 跳分别查个人记录，互不依赖。' : '第 1、2 跳分别查个人记录。第 3 跳要同时用到这两个结果。'}</p>
      ${layoutBranches(question, hop => hopHTML(question, hop), false)}
      <h3>整条推理链</h3>
      ${graphHTML(question)}
      ${choices(id+'-chain','整条链是否成立？',[['valid','成立'],['invalid','不成立']],'invalid')}
      ${issueHTML(id,'shortcut','整条链存在捷径或跳数不合理（也可在对应分支上标记）')}
      <div class="section-line final"><h3>最终答案</h3><small>${scoring[question.final_answer.comparison]}</small></div>
      ${finalHTML(question.final_answer)}
      ${answerHTML(id+'-final','最终答案')}
      <div class="card-end"><small>${id}</small>
        ${index < questions.length-1 ? `<button data-jump="${index+1}">下一题 ↓</button>` :
        `<button class="primary" data-finish>${finishLabel}</button>`}</div>
    </div>
  </details>`;
}

function render() {
  document.title = 'PersonaHop · 分支审核 · ' + person.name;
  byId('app').innerHTML = `<header class="mast"><div class="wrap bar">
    <a class="brand" href="index.html">PersonaHop</a><a href="index.html">分支审核指南</a>
    <a class="right" href="${previousPage}">← 上一页</a></div></header>
    <main class="wrap layout workspace">
      <div class="review">
        <div class="eyebrow">分支审核 · 200 题　/　PERSONA ${entry.persona_id.padStart(3,'0')}　/　第 ${position+1} 位，共 ${catalog.length} 位</div>
        <h1>${esc(person.name)}</h1><p class="intro" lang="en">${esc(person.career)}</p>
        ${profileHTML()}
        <div class="section-line heading"><h2>题目审核</h2><small>点击题面展开或收起</small></div>
        <div id="question-list">${questions.map(questionHTML).join('')}</div>
        <div class="bar"><a href="${previousPage}">← 上一页</a><button class="primary right" data-finish>${finishLabel}</button></div>
      </div>
      <aside class="panel rail progress">
        <div class="section-line"><h2>本页进度</h2><span id="total"></span></div>
        <progress id="meter" max="${questions.length+1}" value="0"></progress>
        <button class="profile-jump" data-jump="-1">人物画像 <span id="profile-state">待审核</span></button>
        <div class="jump-grid">${questions.map((question,index) =>
          `<button data-jump="${index}" id="jump-${index}">${numberLabel(index+1)}</button>`).join('')}</div>
        <div class="key"><span>待审核</span><span data-state="ok">已审核</span><span data-state="issue">需修改</span></div>
        <button class="primary" data-finish>${finishLabel}</button>
        <p class="message" role="status" id="message"></p>
        <p class="fine" id="saved" role="status"></p>
        <div class="backups">
          <button id="human-import">恢复审核 JSON</button>
          <input type="file" id="human-import-file" accept=".json,.jsonl,application/json" hidden>
          <button id="human-export-all">导出整体进度</button>
        </div>
        <p class="fine">审核人：${esc(reviewer)} · 仅保存在本浏览器</p>
      </aside>
    </main>
    <dialog id="detail" aria-labelledby="detail-title">
      <div class="section-line"><h2 id="detail-title"></h2><button id="close">关闭</button></div>
      <div id="detail-body"></div>
    </dialog>`;
  byId('close').onclick = () => byId('detail').close();
}

function showDetail(title, html) {
  byId('detail-title').textContent = title;
  byId('detail-body').innerHTML = html;
  byId('detail').showModal();
  byId('detail').scrollTop = 0;
}

function showEvidence(id) {
  if (id.startsWith('base:')) {
    const value = id.slice(6).split('/').map(key => key.replaceAll('~1','/').replaceAll('~0','~'))
      .reduce((item,key) => item[key],data.base);
    showDetail('基础信息',valueHTML(value));
  } else if (atoms.has(id)) {
    const atom = atoms.get(id);
    showDetail('个人知识 · ' + id,`<p>${esc(atom.statement)}</p><pre>${pretty(atom.record)}</pre>`);
  } else if (data.world[id]) {
    const world = data.world[id];
    const lookup = world.record.first_input_lookup;
    const table = lookup.length ? '<h3>规则用到的对照值</h3>' +
      lookup.map(row => '<div class="lookup"><div>' + valueHTML(row.input) + '</div> → <div>' + valueHTML(row.output) + '</div></div>').join('') : '';
    showDetail('世界知识 · ' + id, '<p>' + esc(world.statement) + '</p>' + table + '<h3>参考来源</h3>' +
      world.sources.map(item => '<p><a href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer">' +
        esc(item.publisher) + ' ↗</a><br><small>' + esc(item.support) + '</small></p>').join(''));
  } else {
    const context = contextsForEvidence(id);
    const record = context.records.find(item => item.evidence_id === id);
    showDetail('当前材料 · ' + id, (context.image ? imageHTML(context) : `<pre>${esc(context.text)}</pre>`)
      + `<h3>对应记录</h3><pre>${pretty(record)}</pre>`);
  }
}

function contextsForEvidence(id) {
  return data.contexts.find(context => context.records.some(record => record.evidence_id === id));
}

function showPlan(id) {
  const plan = plans[id];
  const atom = atoms.get(plan.atom_id);
  const fields = Object.fromEntries(plan.image_only_fields.map(field => [field, atom.record[field]]));
  showDetail('历史图片 · 待生成', `<p>${esc(atom.statement)}</p><h3>仅在图片中出现的信息</h3><pre>${pretty(fields)}</pre>`);
}

let updated = null;
let completed = false;
const selected = id => byId(id).querySelector('input:checked')?.value || '';
const comment = id => byId(id+'-note').value;
const correction = id => selected(id) === byId(id).dataset.trigger ? comment(id) : '';

function answer(id) {
  return {correct:selected(id), corrected_answer:correction(id)};
}

function collectQuestion(question) {
  const id = question.question_id;
  const validity = selected(id+'-chain');
  const issues = [];
  if (validity === 'invalid') {
    for (const checkbox of byId(id).querySelectorAll('input[data-edge]:checked')) {
      const key = checkbox.dataset.edge;
      const issue = {key, correction:comment(checkbox.id)};
      if (key !== 'shortcut') [issue.from_hop,issue.to_hop] = key.split('-').map(Number);
      issues.push(issue);
    }
  }
  return {
    question_id:id, chain_type:question.chain_type,
    wording_review:{
      machine_like:selected(id+'-machine'), rewrite:correction(id+'-machine'),
      is_implicit:selected(id+'-implicit'), explicit_reason:correction(id+'-implicit')
    },
    chain_review:{validity,issues},
    answer_reviews:question.hops.map(hop => ({hop_id:hop.hop_id,...answer(id+'-hop-'+hop.hop_id)})),
    final_answer_review:answer(id+'-final')
  };
}

function collect() {
  return {
    record_type:'human_semantic_review',schema_version:reviewStore.version,batch:reviewStore.batch,
    persona_id:entry.persona_id,persona_name:person.name,snapshot_id:entry.snapshot_id,
    snapshot_sha256:entry.snapshot_sha256,source_bundle_hashes:entry.freeze,
    review_source_sha256:entry.review_source_sha256,reviewer,
    status:completed?'completed':'draft',updated_at:updated,
    profile_review:{has_issues:selected('profile'),reason:correction('profile')},
    question_reviews:questions.map(collectQuestion)
  };
}

function sync() {
  for (const group of document.querySelectorAll('fieldset')) {
    const detail = group.querySelector('.note');
    if (detail) {
      const active = selected(group.id) === group.dataset.trigger;
      detail.hidden = !active;
      detail.querySelector('textarea').required = active;
    }
  }
  for (const checkbox of document.querySelectorAll('[data-edge]')) {
    const block = checkbox.closest('.issue');
    if (checkbox.dataset.edge === 'shortcut') block.hidden = selected(checkbox.closest('.question').id+'-chain') !== 'invalid';
    block.querySelector('.note').hidden = !checkbox.checked;
    block.querySelector('textarea').required = checkbox.checked;
  }
}

function progress(record, errors) {
  const missing = new Set(errors.map(error => error.index));
  const state = (index, issue) => missing.has(index) ? 'pending' : issue ? 'issue' : 'ok';
  const labels = {pending:'待审核',issue:'已审 · 需修改',ok:'已审 · 无问题'};
  const profile = state(-1,record.profile_review.has_issues === 'yes');
  byId('profile-state').textContent = labels[profile];
  document.querySelector('.profile-jump').dataset.state = profile;
  record.question_reviews.forEach((question,index) => {
    const status = state(index,reviewStore.questionIssue(question));
    const label = byId(question.question_id+'-state');
    label.dataset.state = status;
    label.textContent = labels[status];
    const jump = byId('jump-'+index);
    jump.dataset.state = status;
    jump.setAttribute('aria-label',`第 ${index+1} 题，${labels[status]}`);
    jump.title = questions[index].question;
  });
  byId('meter').value = byId('meter').max - missing.size;
  const count = questions.length - missing.size + Number(missing.has(-1));
  byId('total').textContent = `${count} / ${questions.length} 题`;
  byId('saved').textContent = !updated ? '尚未填写，所有选项均未预选。' :
    (record.status === 'completed' ? '已完成' : '已保存草稿') + ' · ' + new Date(updated).toLocaleTimeString('zh-CN');
}

function restore(record) {
  function fill(id, value, text = '') {
    for (const radio of byId(id).querySelectorAll('input')) radio.checked = radio.value === value;
    if (byId(id+'-note')) byId(id+'-note').value = text;
  }
  updated = record.updated_at;
  completed = record.status === 'completed';
  fill('profile',record.profile_review.has_issues,record.profile_review.reason);
  for (const question of record.question_reviews) {
    const id = question.question_id;
    const wording = question.wording_review;
    fill(id+'-machine',wording.machine_like,wording.rewrite);
    fill(id+'-implicit',wording.is_implicit,wording.explicit_reason);
    fill(id+'-chain',question.chain_review.validity);
    for (const checkbox of byId(id).querySelectorAll('[data-edge]')) {
      const issue = question.chain_review.issues.find(item => item.key === checkbox.dataset.edge);
      checkbox.checked = Boolean(issue);
      byId(checkbox.id+'-note').value = issue?.correction || '';
    }
    for (const hop of question.answer_reviews) fill(id+'-hop-'+hop.hop_id,hop.correct,hop.corrected_answer);
    fill(id+'-final',question.final_answer_review.correct,question.final_answer_review.corrected_answer);
  }
  document.querySelectorAll('.invalid').forEach(item => item.classList.remove('invalid'));
  sync();
  progress(record,reviewStore.check(record,entry));
}

function jump(index) {
  const target = index < 0 ? byId('profile-card') : byId(questions[index].question_id);
  if (index >= 0) target.open = true;
  target.scrollIntoView({block:'start'});
}

function persist(record, errors) {
  try {
    reviewStore.save(record);
    progress(record, errors);
    return true;
  } catch (error) {
    completed = false;
    progress(record, errors);
    byId('saved').textContent = '未保存';
    reviewStore.message(error.message,true);
    return false;
  }
}

function changed(target) {
  const card = target.closest('.question');
  if (target.dataset.edge && target.checked)
    byId(card.id+'-chain').querySelector('[value="invalid"]').checked = true;
  if (target.name.endsWith('-chain') && target.value === 'valid')
    card.querySelectorAll('[data-edge]').forEach(checkbox => checkbox.checked = false);
  updated = new Date().toISOString();
  completed = false;
  reviewStore.message('');
  document.querySelectorAll('.invalid').forEach(item => item.classList.remove('invalid'));
  sync();
  const record = collect();
  persist(record,reviewStore.check(record,entry));
}

function finish() {
  const record = collect();
  const errors = reviewStore.check(record,entry);
  if (errors.length) {
    const first = errors[0];
    if (first.index >= 0) byId(questions[first.index].question_id).open = true;
    const target = byId(first.id);
    target.classList.add('invalid');
    target.scrollIntoView({block:'center'});
    (target.matches('textarea,input') ? target : target.querySelector('input')).focus({preventScroll:true});
    reviewStore.message(`还有 ${errors.length} 项未完成。${first.message}`,true);
    return;
  }
  updated = record.updated_at = new Date().toISOString();
  completed = true;
  record.status = 'completed';
  if (!persist(record,reviewStore.check(record,entry))) return;
  if (nextPage) {
    location.href = nextPage;
    return;
  }
  const pending = reviewStore.firstPending();
  if (pending >= 0) location.href = catalog[pending].page;
  else reviewStore.message(reviewStore.download(record));
}

function start() {
  if (!reviewer || reviewer !== reviewStore.name()) {
    location.replace('index.html');
    return;
  }
  render();
  try {
    restore(reviewStore.read(entry) || collect());
  } catch (error) {
    reviewStore.message(error.message,true);
    byId('app').querySelector('.review').inert = true;
  }
  reviewStore.backups(() => {
    if (reviewer === reviewStore.name()) return true;
    reviewStore.message('审核人已变更，请返回说明页重新进入。',true);
    return false;
  }, () => updated ? collect() : null, records => {
    const active = records.find(record => record.persona_id === entry.persona_id);
    if (active) {
      restore(active);
      byId('app').querySelector('.review').inert = false;
    }
  });
  const root = byId('app');
  root.oninput = event => {
    if (event.target.matches('textarea,input[type=radio],input[type=checkbox]')) {
      try { changed(event.target); }
      catch (error) { reviewStore.message(error.message,true); }
    }
  };
  root.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    const action = button.dataset;
    try {
      if (action.finish !== undefined) finish();
      else if (action.jump !== undefined) jump(Number(action.jump));
      else if (action.evidence) showEvidence(action.evidence);
      else if (action.plan) showPlan(action.plan);
      else if (action.image) showDetail('当前图片',imageHTML(contexts.get(action.image)));
    } catch (error) { reviewStore.message(error.message,true); }
  };
}

start();
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  if (reviewer !== reviewStore.name()) location.replace('index.html');
  else if (reviewer) restore(reviewStore.read(entry) || collect());
});
