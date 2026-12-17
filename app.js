let records = [];
const fmt = n => Number(n).toFixed(3);
const bySong = () => Object.values(records.reduce((a,r)=>{const k=`${r.artist}|||${r.song}`;(a[k]??=[]).push(r);return a},{}));
let songs = [];
let artists = [];
const state={page:'home',selected:songs.slice().sort((a,b)=>b.max-a.max)[0]};
const app=document.querySelector('#app');
function header(title){return `<header class="top"><div class="brand-mark">◌</div><div><div class="eyebrow">KARAOKE LOG</div><h1>${title}</h1></div></header>`}
function nav(){return `<nav class="tabs">${[['home','ホーム','⌂'],['songs','曲ランキング','♬'],['artists','アーティスト別','◉'],['detail','曲別詳細','≋']].map(([p,l,i])=>`<button class="tab ${state.page===p?'active':''}" data-page="${p}"><span>${i}</span>${l}</button>`).join('')}</nav>`}
function scoreCard(label,value){return `<div class="score-card"><span>${label}</span><strong>${fmt(value)}</strong></div>`}
function table(rows, kind='song'){return `<div class="table">${rows.map((r,i)=>`<div class="row"><span class="rank">${i+1}</span><div class="primary"><b>${kind==='song'?r.song:r.artist}</b><small>${kind==='song'?r.artist:`${r.records.length}曲`}</small></div><span class="score">${fmt(r.max)}</span><span class="count">${r.records.length}回</span></div>`).join('')}</div>`}
function home(){const avg=records.reduce((s,r)=>s+r.score,0)/records.length,max=Math.max(...records.map(r=>r.score));const recent=records.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))||Number(b.id)-Number(a.id)).slice(0,5);const top=songs.slice().sort((a,b)=>b.max-a.max).slice(0,5);return `${header('カラオケ記録')}<section class="hero"><p class="kicker">YOUR SINGING LOG</p><p class="lede">歌った曲と、伸びていく得点を<br>静かに振り返る。</p></section><section class="metrics">${scoreCard('平均点',avg)}${scoreCard('最高点',max)}</section><section class="section"><div class="section-head"><h2>最近の曲</h2><button class="link" data-page="songs">すべて見る</button></div><div class="recent">${recent.map(r=>`<div class="recent-row"><div><b>${r.song}</b><small>${r.artist} · ${r.date} · ${r.attempt}回目</small></div><span>${fmt(r.score)}</span></div>`).join('')}</div></section><section class="section"><div class="section-head"><h2>最高得点</h2><button class="link" data-page="songs">ランキング</button></div>${table(top)}</section>`}
function rankings(kind){const list=kind==='song'?songs.slice().sort((a,b)=>b.max-a.max):artists.slice().sort((a,b)=>b.max-a.max);return `${header(kind==='song'?'曲ランキング':'アーティストランキング')}<section class="page-intro"><p class="kicker">RANKING</p><h2>最高得点順</h2><p>得点が高い順に表示しています。</p></section><section class="section">${table(list,kind)}</section>`}
function detail(){const options=songs.slice().sort((a,b)=>a.artist.localeCompare(b.artist,'ja')||a.song.localeCompare(b.song,'ja'));const s=state.selected||options[0];const max=Math.max(...s.records.map(r=>r.score));const chart=s.records.length>1?`<div class="chart"><div class="chart-line">${s.records.map(r=>`<span style="height:${Math.max(10,(r.score-75)*7)}%"><i>${fmt(r.score)}</i></span>`).join('')}</div><div class="chart-axis">${s.records.map((_,i)=>`<span>${i+1}</span>`).join('')}</div></div>`:'';return `${header('曲別詳細')}<section class="detail-select"><label for="songSelect">曲（アーティスト順）</label><select id="songSelect">${options.map(x=>`<option value="${x.artist}|||${x.song}" ${x===s?'selected':''}>${x.song}｜${x.artist}</option>`).join('')}</select></section><section class="detail-summary"><div><small>${s.artist}</small><h2>${s.song}</h2></div><strong>${fmt(max)}</strong></section><section class="section"><h2>${s.records.length>1?'得点推移':'歌唱記録'}</h2>${chart}<div class="detail-list">${s.records.map((r,i)=>`<div><span>${r.date}</span><span>${i+1}回目</span><b>${fmt(r.score)}</b></div>`).join('')}</div></section>`}
function render(){app.innerHTML=`<div class="content">${state.page==='home'?home():state.page==='songs'?rankings('song'):state.page==='artists'?rankings('artist'):detail()}</div>${nav()}`;app.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{state.page=b.dataset.page;render()});const select=app.querySelector('#songSelect');if(select)select.onchange=()=>{state.selected=songs.find(s=>`${s.artist}|||${s.song}`===select.value);render()};}
async function boot(){
  const api=window.KARAOKE_API_URL;
  if(!api){app.innerHTML='<div class="content"><div class="top"><div class="brand-mark">◌</div><div><div class="eyebrow">KARAOKE LOG</div><h1>カラオケ記録</h1></div></div><section class="empty"><h2>データ接続待ち</h2><p>Google Apps Script APIのURLを設定すると、歌唱履歴が表示されます。</p></section></div>';return;}
  try{
    const response=await fetch(api,{headers:{Accept:'application/json'}});
    if(!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload=await response.json();
    records=(payload.records||[]).map((r,i)=>({...r,id:r.id||i+1,score:Number(r.score),attempt:Number(r.attempt||1)}));
    songs=bySong().map(rs=>({artist:rs[0].artist,song:rs[0].song,records:rs,avg:rs.reduce((s,r)=>s+r.score,0)/rs.length,max:Math.max(...rs.map(r=>r.score))}));
    artists=Object.values(records.reduce((a,r)=>{(a[r.artist]??=[]).push(r);return a},{})).map(rs=>({artist:rs[0].artist,records:rs,avg:rs.reduce((s,r)=>s+r.score,0)/rs.length,max:Math.max(...rs.map(r=>r.score))}));
    state.selected=songs.slice().sort((a,b)=>b.max-a.max)[0];
    render();
  }catch(error){app.innerHTML=`<div class="content"><div class="top"><div class="brand-mark">!</div><div><div class="eyebrow">KARAOKE LOG</div><h1>接続エラー</h1></div></div><section class="empty"><h2>データを取得できません</h2><p>APIの公開設定またはURLを確認してください。</p><small>${error.message}</small></section></div>`;}
}
boot();
