const $ = id => document.getElementById(id);
const paths = {
  list:'M4 5h16M4 10h16M4 15h16M4 20h16',
  bookmark:'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z',
  moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 3v4m10-4v4M3 10h18',
  down:'m6 9 6 6 6-6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  bulb:'M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.5',
  close:'M5 5l14 14M19 5 5 19',
  paper:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h5',
  up:'M4 17 12 6l8 11Z'
};
const icon=(key,n=18)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="${key==='up'?'currentColor':'none'}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.replaceWith(document.createRange().createContextualFragment(icon(el.dataset.icon))));
const views = {domains:'研究方向',methods:'技术范式'};
// HF weeks begin on Sunday. Older issues must never keep a stale "本周" label.
const calendarDay = new Date(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date())+'T00:00:00Z');
for(const w of issues){
  const days = Math.round((calendarDay - Date.parse(w.start+'T00:00:00Z'))/86400000);
  w.label = days >= 0 && days < 7 ? '本周' : days >= 7 && days < 14 ? '上周' : w.id;
}
const params = new URLSearchParams(location.search);
let view = params.get('view')==='methods' ? 'methods' : 'domains';
let week = Math.max(0,issues.findIndex(w=>w.id===params.get('week')));
let savedOnly = false;
function readSetting(key,fallback){
  try { return JSON.parse(localStorage.getItem('glance.'+key)) ?? fallback }
  catch { return fallback }
}
function storeSetting(key,value){
  try { localStorage.setItem('glance.'+key,JSON.stringify(value)) }
  catch { /* Private browsing can limit storage. Changes still work for this visit. */ }
}
const saved = new Set(readSetting('saved',[]));
const selection = issue => new Set([...issue.domains,...issue.methods].flatMap(t=>t.papers));
$('order').value = readSetting('order','pick');
$('order').onchange=()=>{storeSetting('order',$('order').value);draw()};
function setCompact(flag){
  document.body.classList.toggle('compact',flag);
  $('compact').setAttribute('aria-pressed',flag);
  $('compact').title=flag?'显示完整介绍':'切换为紧凑视图';
  $('compactText').textContent=flag?'展开':'速览';
  storeSetting('compact',flag);
}
setCompact(readSetting('compact',false));
$('compact').onclick=()=>setCompact(!document.body.classList.contains('compact'));
const topics = issues.flatMap((issue,index)=>Object.keys(views).flatMap(section=>
  [...issue[section],...(issue.retired?.[section]||[])].map(t=>{
    const papers=t.citations||[...new Set(t.papers)].map(id=>({id,...issue.papers[id]})).sort((a,b)=>b.votes-a.votes);
    const votes=papers.reduce((sum,p)=>sum+p.votes,0);
    return {...t,papers,index,section,votes,key:issue.id+'-'+section+'-'+t.slug};
  })
));
const cards = $('cards'), modal = $('detail');
const escapeText = str=>str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const weekUrl = w=>'https://huggingface.co/papers/week/'+w.id;
$('week').innerHTML=issues.map((w,i)=>`<option value="${i}">${w.label} · ${w.range}</option>`).join('');

function card(t){
  return `<article class="${t.art}">
    <div class="art">${illustration(t.art)}</div>
    <div class="field">${t.field}</div>
    <h2><button data-detail="${t.key}" aria-haspopup="dialog">${t.title}</button></h2>
    <p>${t.brief}</p>
    <div class="meta">
      <span class="stats"><span title="所选论文合计获得 ${t.votes} 票" aria-label="${t.votes} 票">${icon('up',14)}${t.votes}</span><i></i>${icon('paper',16)}${t.papers.length} 篇论文${savedOnly?' · '+issues[t.index].label:''}</span>
      <button class="mark" data-mark="${t.key}" aria-pressed="${saved.has(t.key)}" aria-label="收藏${t.title}" title="${saved.has(t.key)?'取消收藏':'收藏'}">${icon('bookmark',21)}</button>
    </div></article>`;
}
function draw(){
  const issue=issues[week];
  const list=topics.filter(t=>t.section===view && (savedOnly?saved.has(t.key):t.index===week && !t.citations));
  if($('order').value==='votes')list.sort((a,b)=>b.votes-a.votes);
  $('orderText').textContent=$('order').selectedOptions[0].textContent;
  document.title = (savedOnly ? '我的收藏' : issue.label) + ' · ' + list.length + ' 个' + views[view] + ' | PaperGlance';
  $('range').textContent=issue.range;
  $('week').value=String(week);
  $('period').textContent=savedOnly?'我的收藏':issue.label+' AI '+views[view];
  document.querySelector('.date').hidden=savedOnly;
  $('saved').setAttribute('aria-pressed',savedOnly);
  $('count').textContent=saved.size||'';
  for(const v in views){
    $(v).setAttribute('aria-pressed',v===view);
    $(v+'Count').textContent=savedOnly?topics.filter(t=>t.section===v&&saved.has(t.key)).length:issue[v].length;
  }
  cards.dataset.count=list.length;
  cards.setAttribute('aria-label',views[view]);
  cards.innerHTML=list.map(card).join('') || `<div class="empty">${icon('bookmark',32)}还没有收藏的${views[view]}<button id="back">返回周榜</button></div>`;
  const unique=new Set(list.flatMap(t=>t.papers.map(p=>p.id)));
  $('totals').textContent=list.length+' 个'+views[view]+' · '+unique.size+' 篇论文';
  $('list').hidden=savedOnly;
  $('list').textContent='查看全部 '+issue.size+' 篇';
  if($('back')) $('back').onclick=toggleSaved;
}
function selectView(v){
  view=v;
  if(location.protocol!=='file:'){
    const url=new URL(location.href);
    url.searchParams.set('week',issues[week].id);
    url.searchParams.set('view',view);
    history.replaceState(null,'',url);
  }
  draw();
}
function toggleSaved(){
  savedOnly=!savedOnly;
  if(savedOnly && !topics.some(t=>t.section===view && saved.has(t.key))){
    view=topics.find(t=>saved.has(t.key))?.section||view;
  }
  draw();
}
function openSheet(html,art=''){
  $('content').className=art;
  $('content').innerHTML=html;
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
  modal.querySelector('.close').focus({preventScroll:true});
}
function paperLink(p){
  return `<a class="paper" href="https://huggingface.co/papers/${p.id}" target="_blank" rel="noopener noreferrer"><span>${escapeText(p.title)}</span><span class="vote">${icon('up',13)}${p.votes}</span></a>`;
}
function showTopic(t){
  const other=topics.filter(q=>!q.citations&&q.index===t.index&&q.section!==t.section&&q.papers.some(p=>t.papers.some(p0=>p0.id===p.id)));
  const neighbor=topics.find(q=>!q.citations && q.section===t.section && (
    (issues[q.index].id===issues[t.index].prior && q.slug===t.previous) ||
    (issues[q.index].prior===issues[t.index].id && q.previous===t.slug)
  ));
  const links=t.papers.map(paperLink).join('');
  const cross=other.map(q=>`<button class="related" data-detail="${q.key}">${q.title}</button>`).join('');
  openSheet(`<div class="field">${t.field} · ${issues[t.index].range}</div><h2 id="modal-title">${t.title}</h2>
    <p>${t.brief}</p>
    <section class="angle"><h3>${icon('bulb',18)}${t.section==='methods'?'可以怎么借用':'选题灵感'}</h3><p>${t.idea}</p></section>
    ${cross?`<div class="cross"><span>相关${views[other[0].section]}</span>${cross}</div>`:''}
    ${neighbor?`<div class="cross"><span>${issues[neighbor.index].label}的相关话题</span><button class="related" data-detail="${neighbor.key}">${neighbor.title}</button></div>`:''}
    <h3>相关论文 · ${t.papers.length}</h3>${links}`,t.art);
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button) return;
  const {mark,detail}=button.dataset;
  if(mark){
    if(saved.has(mark)) saved.delete(mark); else saved.add(mark);
    storeSetting('saved',[...saved]);
    draw();
    if(e.detail===0) (document.querySelector('[data-mark="'+mark+'"]')||$('saved')).focus();
  }
  if(detail) showTopic(topics.find(t=>t.key===detail));
});
for(const v in views) $(v).onclick=()=>selectView(v);
$('week').onchange=e=>{week=Number(e.target.value);selectView(view)};
$('saved').onclick=toggleSaved;
$('list').onclick=()=>{
  const issue=issues[week];
  const picks=selection(issue);
  const papers=Object.entries(issue.papers).map(([id,p])=>({id,...p})).sort((a,b)=>b.votes-a.votes);
  openSheet(`<h2 id="modal-title">${issue.label}全部论文</h2>
    <p>${issue.captured} 的周榜快照共 ${papers.length} 篇。两个板块合计精选了 ${picks.size} 篇，同一篇只计一次。</p>
    <div class="library-tools"><input id="search" type="search" aria-label="搜索论文标题" placeholder="搜索论文标题"><label><input type="checkbox" id="rest">只看未入选</label></div>
    <div id="library"></div>`);
  const render=()=>{
    const query=$('search').value.trim().toLowerCase();
    const visible=papers.filter(p=>(!$('rest').checked || !picks.has(p.id))&&p.title.toLowerCase().includes(query));
    $('library').innerHTML=visible.map(paperLink).join('')||'<p>没有匹配的论文</p>';
  };
  $('rest').onchange=render;
  $('search').oninput=render;
  render();
};
$('about').onclick=()=>{
  const weeks=savedOnly?issues:[issues[week]];
  openSheet(`<h2 id="modal-title">数据与分类</h2>
    <p>内容来自 Hugging Face 周榜，各周快照日期见下方。默认优先展示有新意、容易讲清的选题，也可以按每组论文的合计赞数排序。</p>
    <p>每周从论文里找反复出现的新问题和可复用的做法，分别列入「研究方向」和「技术范式」。各选 20 到 24 组，每周六更新。只收录一篇的卡片是单项探索。研究方向看目标与进展，技术范式看可以跨任务复用的做法。同一篇可以归入两个板块，板块底部的论文数按 ID 去重。</p>
    <p>选题灵感是根据论文延伸的实验思路，尚未验证。</p>
    ${weeks.map(w=>`<a class="paper" href="${weekUrl(w)}" target="_blank" rel="noopener noreferrer">${w.id} · ${w.captured} 快照<span>${w.size} 篇</span></a>`).join('')}`);
};
modal.querySelector('.close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
function setTheme(dark){
  document.documentElement.classList.toggle('dark',dark);
  $('theme').innerHTML=icon(dark?'sun':'moon',21);
  $('theme').setAttribute('aria-label',dark?'切换浅色模式':'切换深色模式');
  storeSetting('dark',dark);
}
$('theme').onclick=()=>setTheme(!document.documentElement.classList.contains('dark'));
setTheme(readSetting('dark',false));
draw();
