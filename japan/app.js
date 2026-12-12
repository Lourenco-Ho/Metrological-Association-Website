/* 畫面程式：一般改內容唔使掂呢個檔，改 data.js 就得 */
const $ = id => document.getElementById(id);
const D = tripData;
const mapUrl = q => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);

// 主頁
function overview(){
  return `<section class="hero"><h1>${D.title}</h1><strong>${D.dates}</strong>${D.intro.map(p=>`<p>${p}</p>`).join("")}</section>
  <ol class="line">${D.days.map((d,i)=>`<li><a class="card" href="#day${i+1}"><time>Day ${i+1}　${d.date}</time><h3>${d.title}</h3><div class="muted">${d.spots.filter(s=>!s.move).map(s=>s.n).join("、")}</div></a></li>`).join("")}</ol>
  <section class="card box"><h2>預算總表</h2>${D.budget.map(r=>`<div class="row"><span>${r[0]}</span><b>${r[1]}</b></div>`).join("")}<p class="muted">${D.budgetNote}</p></section>
  <section class="card"><h2>出發備忘</h2>${D.notes.map(n=>`<p>${n}</p>`).join("")}</section>`;
}

// 日文名／地址一行，尾端係複製掣
const ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4V4h11v1"/></svg>';
const copyRow = (text,label) => !text ? "" : `<div class="copyrow"><span lang="ja">${text}</span><button data-copy="${text}" aria-label="複製${label}" title="複製${label}">${ICON}</button></div>`;

// 交通格（鐵路 app 風格）
const ride = s => `<li class="ride">
  <div class="ride-icon"><img src="${D.trainIcon || "image/trainicon.png"}" alt="" onerror="if(!this.dataset.up){this.dataset.up=1;this.src='../'+this.getAttribute('src')}"></div>
  <div class="ride-body"><div class="ride-time">${s.time || "--:--"}</div>
  <div class="station" lang="ja"><i></i>${s.move[0]}</div>
  <div class="mins">車程 ${s.mins || "--"}</div>
  <div class="station" lang="ja"><i></i>${s.move[1]}</div></div></li>`;

// 每日頁
function dayPage(i){
  const d = D.days[i];
  return `<h2>Day ${i+1}　${d.title}</h2><div class="muted">${d.date}　${d.cost}</div>
  <ol class="line">${d.spots.map(s=>s.move ? ride(s) : `<li><article class="card">
    <figure class="photo" data-i="${i}" data-j="${d.spots.indexOf(s)}">相片載入中…</figure>
    <time>${s.t}</time><h3>${s.n}</h3>${copyRow(s.jp,"日文名")}${copyRow(s.addr,"地址")}<p>${s.d}</p>
    <div class="btns"><a class="map" href="${mapUrl(s.q)}" target="_blank" rel="noopener">開地圖</a>
    <a href="${s.u}" target="_blank" rel="noopener">官網／介紹</a>
    ${(s.btns||[]).map(b=>`<a class="extra" href="${b.link}" target="_blank" rel="noopener">${b.text}</a>`).join("")}</div></article></li>`).join("")}</ol>
  <div class="pager">${i>0?`<a href="#day${i}">‹ Day ${i}</a>`:`<a href="#home">‹ 總覽</a>`}${i<D.days.length-1?`<a href="#day${i+2}">Day ${i+2} ›</a>`:""}</div>`;
}

// 緊急電話頁
const SOS = D.days.length + 1;
const sosPage = () => `<h2>緊急電話</h2><div class="muted">喺日本撳號碼就可以直接打出</div>` +
  sosData.map(g => `<section class="card box sos"><h3>${g.group}</h3>${g.list.map(c => `<div class="call">
    <div><b>${c.name}</b><div class="muted">${c.note}</div></div>
    ${c.tel ? `<a href="tel:${c.tel.replace(/[^+\d]/g,"")}">${c.tel}</a>` : `<span class="muted">未填</span>`}
  </div>`).join("")}</section>`).join("");
const hashOf = i => i === SOS ? "sos" : i ? "day"+i : "home";

// 用網址 #day1、#day2 切換分頁
const current = () => { if(location.hash==="#sos") return SOS; const n = +location.hash.replace("#day",""); return n>=1 && n<=D.days.length ? n : 0; };
function render(){
  const n = current();
  $("tabs").innerHTML = ["總覽",...D.days.map((_,i)=>"Day "+(i+1)),"緊急電話"]
    .map((t,i)=>`<a href="#${hashOf(i)}" class="${i===n?"on":""}">${t}</a>`).join("");
  const page = $("page");
  page.innerHTML = n === SOS ? sosPage() : n ? dayPage(n-1) : overview();
  page.style.animation="none"; page.offsetWidth; page.style.animation="";   // 重播轉場
  const on = document.querySelector("nav a.on");
  $("tabs").scrollLeft += on.getBoundingClientRect().left - $("tabs").getBoundingClientRect().left - 80;
  window.scrollTo(0,0);
  page.querySelectorAll(".photo").forEach(loadPhoto);
}

// 景點相：先用 img；冇就向維基百科攞（需要上網）
const cache = {};
async function loadPhoto(box){
  const s = D.days[box.dataset.i].spots[box.dataset.j];
  const show = (src, credit) => {
    const img = new Image();
    img.alt = s.n; img.loading = "lazy"; img.onerror = () => none(); img.src = src;
    box.textContent = ""; box.append(img);
    if(credit || s.ex){
      const c = document.createElement(credit ? "a" : "span");
      c.textContent = (s.ex ? "示意圖　" : "") + (credit ? "相片：維基百科" : "");
      if(credit){ c.href = credit; c.target = "_blank"; c.rel = "noopener"; }
      box.append(c);
    }
  };
  const none = () => {
    box.innerHTML = `<a href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(s.q)}" target="_blank" rel="noopener">未有相，撳呢度睇圖片</a>`;
  };
  if(s.img) return show(s.img);
  try{
    cache[s.wiki] = cache[s.wiki] || fetch("https://ja.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(s.wiki)).then(r => r.ok ? r.json() : Promise.reject());
    const info = await cache[s.wiki];
    info.thumbnail ? show(info.thumbnail.source, info.content_urls.desktop.page) : none();
  }catch(e){ delete cache[s.wiki]; none(); }
}

// 一鍵複製（雙擊開檔時用後備方法）
function copy(text){
  const done = () => toast("已複製：" + text);
  const fallback = () => {
    const a = document.createElement("textarea"); a.value = text; document.body.appendChild(a); a.select();
    document.execCommand("copy") ? done() : toast("複製唔到，請長按選取"); a.remove();
  };
  navigator.clipboard ? navigator.clipboard.writeText(text).then(done, fallback) : fallback();
}
let timer;
function toast(m){ $("toast").textContent=m; $("toast").className="show"; clearTimeout(timer); timer=setTimeout(()=>$("toast").className="",1800); }
document.addEventListener("click", e => { const b=e.target.closest("[data-copy]"); if(b) copy(b.dataset.copy); });

// 手機左右掃切換日子
let x=0,y=0;
$("page").addEventListener("touchstart",e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
$("page").addEventListener("touchend",e=>{
  const dx=e.changedTouches[0].clientX-x, dy=e.changedTouches[0].clientY-y;
  if(Math.abs(dx)<70 || Math.abs(dx)<Math.abs(dy)*2) return;
  const n=current()+(dx<0?1:-1);
  if(n>=0 && n<=SOS) location.hash = hashOf(n);
});

$("home").href = D.homeUrl;
window.addEventListener("hashchange", render);
window.addEventListener("scroll", ()=>$("top").style.display = scrollY>300 ? "block" : "none");
$("top").onclick = ()=>window.scrollTo({top:0,behavior:"smooth"});
render();