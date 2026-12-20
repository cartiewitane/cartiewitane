/* ===== MUSIC: add tracks here. Put the files in the /audio/ folder (mp3 or wav). ===== */
const tracks = [
  { name: "untitled demo", src: "audio/untitled.mp3" },
  { name: "demo 02",       src: "audio/demo02.mp3" }
];

const $ = id => document.getElementById(id);
const au = $("au"), list = $("list"), seek = $("seek");
let cur = -1, playing = false;
const fmt = s => isFinite(s) ? Math.floor(s/60) + ":" + String(Math.floor(s%60)).padStart(2,"0") : "0:00";
const status = t => $("status").textContent = t;

function render(){
  list.innerHTML = "";
  tracks.forEach((t,i)=>{ const li=document.createElement("li");
    li.textContent = (i+1)+". "+t.name; if(i===cur) li.className="on";
    li.onclick=()=>load(i,true); list.appendChild(li); });
}
function load(i, go){
  if(!tracks.length) return;
  cur = (i + tracks.length) % tracks.length;
  au.src = tracks[cur].src; $("np").textContent = tracks[cur].name; render();
  if(go) play();
}
function play(){ if(cur<0) load(0,false); au.play().then(()=>{playing=true;$("disc").classList.add("spin");status("playing")}).catch(()=>status("cannot play - file missing?")); }
function pause(){ au.pause(); $("disc").classList.remove("spin"); status("paused"); }
function stop(){ au.pause(); au.currentTime=0; $("disc").classList.remove("spin"); status("stopped"); }
$("play").onclick=play; $("pause").onclick=pause; $("stop").onclick=stop;
$("next").onclick=()=>load(cur+1,true); $("prev").onclick=()=>load(cur-1,true);
$("vol").oninput=e=>au.volume=e.target.value; au.volume=.8;
au.onended=()=>load(cur+1,true);   // auto-advance
au.onerror=()=>status("file not found: "+(tracks[cur]||{}).src);
au.ontimeupdate=()=>{ if(au.duration) seek.value=au.currentTime/au.duration*1000; $("time").textContent=fmt(au.currentTime)+" / "+fmt(au.duration); };
seek.oninput=()=>{ if(au.duration) au.currentTime=seek.value/1000*au.duration; };
render();

/* ===== Windows, Start menu, clock ===== */
const tasks=$("tasks"); let z=10;
function openWin(id){ const w=$(id); w.hidden=false; w.style.zIndex=++z; $("start").hidden=true;
  if(id==="game") startGame();
  if(!document.getElementById("t-"+id)){ const b=document.createElement("button"); b.id="t-"+id; b.textContent=w.querySelector("b").textContent; b.onclick=()=>{w.hidden=!w.hidden;w.style.zIndex=++z}; tasks.appendChild(b);} }
function closeWin(w){ w.hidden=true; if(w.id==="game") stopGame(); const t=$("t-"+w.id); if(t) t.remove(); }
document.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>openWin(b.dataset.open)));
document.querySelectorAll(".win").forEach(w=>{
  w.addEventListener("pointerdown",()=>w.style.zIndex=++z);
  w.querySelector(".x").onclick=()=>closeWin(w);
  w.querySelector(".min").onclick=()=>w.hidden=true;
  const bar=w.querySelector(".bar"); let dx,dy,drag=false;
  bar.onpointerdown=e=>{ if(e.target.tagName==="BUTTON")return; drag=true; dx=e.clientX-w.offsetLeft; dy=e.clientY-w.offsetTop; bar.setPointerCapture(e.pointerId); };
  bar.onpointermove=e=>{ if(drag){ w.style.left=Math.max(0,e.clientX-dx)+"px"; w.style.top=Math.max(0,e.clientY-dy)+"px"; } };
  bar.onpointerup=()=>drag=false;
});
$("startbtn").onclick=e=>{ e.stopPropagation(); $("start").hidden=!$("start").hidden; };
document.addEventListener("click",e=>{ if(!e.target.closest("#start")) $("start").hidden=true; });
function tick(){ $("clock").textContent=new Date().toLocaleTimeString([], {hour:"numeric",minute:"2-digit"}); }
tick(); setInterval(tick,1000);

/* ===== Game window ===== */
const gf=$("gf"), GAME="game/index.html";
gf.onload=()=>{ if(gf.getAttribute("src")===GAME) gf.focus(); };
function startGame(){ if(gf.getAttribute("src")!==GAME) gf.src=GAME; else gf.focus(); }
function stopGame(){ gf.src="about:blank"; }   // closing the window stops the game and its music
$("gfs").onclick=()=>{ const f=gf.requestFullscreen||gf.webkitRequestFullscreen; if(f) f.call(gf); gf.focus(); };
