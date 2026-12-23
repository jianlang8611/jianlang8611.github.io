'use strict';

const byId = id => document.getElementById(id);
const reviewStore = (() => {
  const prefix = 'personahop:branch-review:200:1.2:';
  const nameKey = prefix + 'name';
  const version = '1.2';
  const batch = 'branch-200';
  const name = () => localStorage.getItem(nameKey) || '';
  const filename = reviewer => reviewer.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').replace(/[. ]+$/g, '') + '-分支200.json';
  const key = entry => prefix + JSON.stringify([name(), entry.snapshot_id, entry.review_source_sha256]);
  const canonical = value => JSON.stringify(value, (field, item) =>
    item && typeof item === 'object' && !Array.isArray(item)
      ? Object.fromEntries(Object.keys(item).sort().map(prop => [prop, item[prop]])) : item);

  function setName(value) {
    const reviewer = value.trim();
    if (!/[\p{L}\p{N}]/u.test(reviewer) || reviewer.length > 100) throw Error('请填写有效的审核人姓名。');
    localStorage.setItem(nameKey, reviewer);
  }

  function questionIssue(question) {
    return question.wording_review.machine_like === 'yes' || question.wording_review.is_implicit === 'no'
      || question.chain_review.validity === 'invalid' || question.final_answer_review.correct === 'no'
      || question.answer_reviews.some(answer => answer.correct === 'no');
  }

  function check(record, entry) {
    const requireFormat = condition => {
      if (!condition) throw Error('审核数据与当前版本不符或格式不完整：' + entry.snapshot_id);
    };
    requireFormat(record?.record_type === 'human_semantic_review' && record.schema_version === version && record.batch === batch
      && record.persona_id === entry.persona_id && record.snapshot_id === entry.snapshot_id
      && record.snapshot_sha256 === entry.snapshot_sha256 && record.review_source_sha256 === entry.review_source_sha256
      && canonical(record.source_bundle_hashes) === canonical(entry.freeze)
      && ['draft','completed'].includes(record.status) && Array.isArray(record.question_reviews)
      && record.question_reviews.length === entry.question_specs.length);
    if (record.reviewer !== name()) throw Error('审核人姓名不一致，请在说明页填写备份中的姓名。');
    const errors = [];
    let current = -1;
    function missing(id, message) {
      errors.push({id, index: current, message: (current < 0 ? '' : '第 ' + (current + 1) + ' 题：') + message});
    }
    function choice(id, value, text, trigger, label, detail) {
      requireFormat(['', 'yes', 'no'].includes(value) && typeof text === 'string');
      if (!value) missing(id, label);
      if (value === trigger && !text.trim()) missing(id + '-note', detail);
    }

    const profile = record.profile_review;
    requireFormat(profile);
    choice('profile', profile.has_issues, profile.reason, 'yes', '请检查人物画像。', '请填写画像存在的问题。');
    record.question_reviews.forEach((question, index) => {
      current = index;
      const spec = entry.question_specs[index];
      const id = spec.question_id;
      const wording = question?.wording_review;
      const chain = question?.chain_review;
      requireFormat(question?.question_id === id && question.chain_type === spec.chain_type
        && wording && chain && Array.isArray(question.answer_reviews)
        && question.answer_reviews.length === spec.hop_count && question.final_answer_review);
      choice(id + '-machine', wording.machine_like, wording.rewrite, 'yes',
        '请选择题面是否机器味重。', '请填写自然的英文改写。');
      choice(id + '-implicit', wording.is_implicit, wording.explicit_reason, 'no',
        '请选择题面是否为隐性链条。', '请指出显性步骤或可断句的位置。');
      const seen = new Set();
      requireFormat(['','valid','invalid'].includes(chain.validity) && Array.isArray(chain.issues)
        && (chain.validity === 'invalid' || !chain.issues.length));
      function edge(edgeKey) {
        const issue = chain.issues.find(item => item.key === edgeKey);
        if (!issue) return;
        requireFormat(typeof issue.correction === 'string');
        if (edgeKey !== 'shortcut') {
          const [from, to] = edgeKey.split('-').map(Number);
          requireFormat(issue.from_hop === from && issue.to_hop === to);
        }
        if (!issue.correction.trim()) missing(id + '-issue-' + edgeKey + '-note', '请填写链条问题和纠正建议。');
        seen.add(edgeKey);
      }
      question.answer_reviews.forEach((answer, offset) => {
        const hop = offset + 1;
        requireFormat(answer?.hop_id === hop);
        choice(id + '-hop-' + hop, answer.correct, answer.corrected_answer, 'no',
          '请检查第 ' + hop + ' 跳的答案。', '请纠正第 ' + hop + ' 跳的答案。');

      });
      spec.edges.forEach(edge);
      if (!chain.validity) missing(id + '-chain', '请判断整条链是否成立。');
      if (chain.validity === 'invalid' && !chain.issues.length)
        missing(id + '-issue-shortcut', '请在对应分支或整条链下勾选问题。');
      edge('shortcut');
      requireFormat(seen.size === chain.issues.length);
      const final = question.final_answer_review;
      choice(id + '-final', final.correct, final.corrected_answer, 'no', '请检查最终答案。', '请纠正最终答案。');
    });
    if (errors.length) record.status = 'draft';
    const issues = profile.has_issues === 'yes' || record.question_reviews.some(questionIssue);
    record.outcome = record.status === 'draft' ? null : issues ? 'changes_requested' : 'no_issues';
    return errors;
  }

  function read(entry) {
    const raw = localStorage.getItem(key(entry));
    if (!raw) return null;
    const record = JSON.parse(raw);
    check(record, entry);
    return record;
  }

  function save(record) {
    if (record.reviewer !== name()) throw Error('审核人已变更，请返回说明页确认姓名。');
    try {
      localStorage.setItem(key(record), JSON.stringify(record));
    } catch {
      throw Error('本地空间不足或无法写入，请立即导出整体进度。');
    }
  }

  function firstPending() {
    return catalog.findIndex(entry => read(entry)?.status !== 'completed');
  }

  function download(active) {
    const reviewer = name();
    if (!reviewer) throw Error('请先填写姓名。');
    const reviews = catalog.map(entry => {
      if (active?.persona_id !== entry.persona_id) return read(entry);
      check(active, entry);
      return active;
    }).filter(Boolean);
    const started = new Set(reviews.map(record => record.persona_id));
    const bundle = {
      record_type: 'personahop_human_review_export', schema_version: version, batch, reviewer,
      exported_at: new Date().toISOString(),
      progress: {total_personas: catalog.length,
        total_questions: catalog.reduce((count, item) => count + item.question_specs.length, 0), started_personas: reviews.length,
        completed_personas: reviews.filter(record => record.status === 'completed').length},
      not_started_persona_ids: catalog.filter(entry => !started.has(entry.persona_id)).map(entry => entry.persona_id),
      reviews
    };
    const file = new Blob([JSON.stringify(bundle, null, 2) + '\n'], {type:'application/json;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = filename(reviewer);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    return '已导出 ' + reviews.length + ' 位人物的审核记录：' + link.download;
  }

  function restore(text) {
    let data;
    try { data = JSON.parse(text); }
    catch { data = text.split(/\r?\n/).filter(line => line.trim()).map(line => JSON.parse(line)); }
    const bundle = data?.record_type === 'personahop_human_review_export';
    if (bundle && (data.reviewer !== name() || data.schema_version !== version || data.batch !== batch))
      throw Error('请核对姓名，并选择本轮 200 题分支审核的备份。');
    const records = bundle ? data.reviews : Array.isArray(data) ? data : [data];
    if (!Array.isArray(records) || !records.length) throw Error('文件中没有可恢复的审核记录。');
    const seen = new Set();
    for (const record of records) {
      const entry = catalog.find(item => item.persona_id === record?.persona_id);
      if (!entry || seen.has(entry.persona_id)) throw Error('审核文件包含未知或重复的人物。');
      check(record, entry);
      seen.add(entry.persona_id);
    }
    if (records.some(record => localStorage.getItem(key(record))) &&
      !confirm('恢复会覆盖文件中相应人物的本地进度。是否继续？')) return [];
    records.forEach(save);
    return records;
  }

  function message(text, error = false) {
    byId('message').textContent = text;
    byId('message').classList.toggle('error', error);
  }

  function backups(ready, active, restored) {
    byId('human-export-all').onclick = () => {
      try { if (ready()) message(download(active())); }
      catch (error) { message(error.message, true); }
    };
    const input = byId('human-import-file');
    byId('human-import').onclick = () => { if (ready()) input.click(); };
    input.onchange = async () => {
      if (!input.files.length) return;
      try {
        if (!ready()) return;
        const records = restore(await input.files[0].text());
        if (records.length) {
          restored(records);
          message('已恢复 ' + records.length + ' 位人物的审核。');
        }
      } catch (error) { message(error.message, true); }
      finally { input.value = ''; }
    };
  }

  return {name, setName, filename, batch, version, check, questionIssue, read, save, firstPending, download, backups, message};
})();
