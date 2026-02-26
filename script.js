const frame = document.getElementById("frame");
const head  = document.getElementById("headImg");

const leftPlug  = document.getElementById("earplugLeft");
const rightPlug = document.getElementById("earplugRight");
const mouthBtn  = document.getElementById("mouthButton");
const message   = document.getElementById("message");
const audio     = document.getElementById("bgAudio");

const startOverlay = document.getElementById("startOverlay");
const startBtn = document.getElementById("startBtn");

let plugged = false;
let started = false;

/* 원본 이미지 좌표(0~1) */
const ANCHOR = {
  earLeft:  { x: 0.105, y: 0.42 },
  earRight: { x: 0.895, y: 0.42 },
  mouth:    { x: 0.50,  y: 0.70 },
  msg:      { x: 0.50,  y: 0.42 },
};

const SIZE = {
  plugScale: 0.12,
  plugMin: 80,
  plugMax: 190,

  mouthScale: 0.23,
  mouthMin: 180,
  mouthMax: 740,
};

const PIVOT = {
  left:  0.80,
  right: 0.20,
};

const SLIDE = {
  outFactor: 0.65,
  inFactor:  0.06,
};

function clamp(v, min, max){ return Math.max(min, Math.min(max, v)); }

function coverRect(containerW, containerH, imgW, imgH){
  const scale = Math.max(containerW / imgW, containerH / imgH);
  const w = imgW * scale;
  const h = imgH * scale;
  const x = (containerW - w) / 2;
  const y = (containerH - h) / 2;
  return { x, y, w, h };
}

function place(el, rect, a){
  const x = rect.x + a.x * rect.w;
  const y = rect.y + a.y * rect.h;
  el.style.setProperty("--ax", `${x}px`);
  el.style.setProperty("--ay", `${y}px`);
}

function updateLayout(){
  if (!head.naturalWidth || !head.naturalHeight) return;

  // 이미지 비율을 frame에 반영 (귀 잘림 방지)
  document.documentElement.style.setProperty("--ratio", head.naturalWidth / head.naturalHeight);

  const r = frame.getBoundingClientRect();
  const rect = coverRect(r.width, r.height, head.naturalWidth, head.naturalHeight);

  const plugW  = clamp(rect.w * SIZE.plugScale,  SIZE.plugMin,  SIZE.plugMax);
  const mouthW = clamp(rect.w * SIZE.mouthScale, SIZE.mouthMin, SIZE.mouthMax);

  document.documentElement.style.setProperty("--plugW", `${plugW}px`);
  document.documentElement.style.setProperty("--mouthW", `${mouthW}px`);

  place(leftPlug,  rect, ANCHOR.earLeft);
  place(rightPlug, rect, ANCHOR.earRight);
  place(mouthBtn,  rect, ANCHOR.mouth);
  place(message,   rect, ANCHOR.msg);

  leftPlug.style.setProperty("--pivot",  `${plugW * PIVOT.left}px`);
  rightPlug.style.setProperty("--pivot", `${plugW * PIVOT.right}px`);

  const outLeft  = -(r.width * SLIDE.outFactor + plugW);
  const outRight =  (r.width * SLIDE.outFactor + plugW);

  const inLeft  =  plugW * SLIDE.inFactor;
  const inRight = -plugW * SLIDE.inFactor;

  leftPlug.style.setProperty("--out", `${outLeft}px`);
  rightPlug.style.setProperty("--out", `${outRight}px`);
  leftPlug.style.setProperty("--in", `${inLeft}px`);
  rightPlug.style.setProperty("--in", `${inRight}px`);
}

function renderUI(){
  document.body.classList.toggle("is-plugged", plugged);
}

function startExperience(){
  if (started) return;
  started = true;
  document.body.classList.add("is-started");

  // 시작하자마자 소리
  audio.currentTime = 0;
  audio.play().catch(() => {});
}

function pauseAudio(){
  audio.pause(); // 닫을 때 멈춤(이어듣기 원하면 currentTime 유지)
}

function resumeAudio(){
  audio.play().catch(() => {});
}

/* scroll 막기 */
window.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
window.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });

window.addEventListener("DOMContentLoaded", () => {
  if (head.complete) updateLayout();
  else head.addEventListener("load", updateLayout);

  renderUI();
});

window.addEventListener("resize", updateLayout);

/* Click to Start: 버튼/오버레이 어디를 눌러도 시작 */
startBtn.addEventListener("click", (e) => {
  e.preventDefault();
  startExperience();
});
startOverlay.addEventListener("pointerdown", () => {
  startExperience();
});

/* Mouth toggle */
mouthBtn.addEventListener("click", (e) => {
  e.preventDefault();

  // 시작 전이면 먼저 시작하고(자연스럽게), 그 다음 토글
  if (!started) startExperience();

  plugged = !plugged;
  renderUI();

  if (plugged) pauseAudio();   // 입 닫힘 -> 소리 멈춤
  else resumeAudio();          // 입 열림 -> 소리 다시
});