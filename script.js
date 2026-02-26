const stage = document.getElementById("stage");
const frame = document.getElementById("frame");  
const head  = document.getElementById("headImg");

const leftPlug  = document.getElementById("earplugLeft");
const rightPlug = document.getElementById("earplugRight");
const mouthBtn  = document.getElementById("mouthButton");
const message   = document.getElementById("message");
const audio     = document.getElementById("bgAudio");

let plugged = false;

/* ✅ 여기 숫자만 조절하면 “원본 이미지 기준” 위치가 바뀜 (0~1 비율)
   지금은 기본값이라, 네 귀 구멍 중심이랑 조금 다르면 살짝씩만 조절하면 됨. */
const ANCHOR = {
  earLeft:  { x: 0.105, y: 0.42 },
  earRight: { x: 0.895, y: 0.42 },
  mouth:    { x: 0.50, y: 0.70 },
  msg:      { x: 0.50, y: 0.35 },
};

/* 크기 비율(렌더된 head 기준) */
const SIZE = {
  plugScale: 0.12,   // head 보이는 폭의 12%
  plugMin: 80,
  plugMax: 190,

  mouthScale: 0.23,  // head 보이는 폭의 30%
  mouthMin: 180,
  mouthMax: 740,
};

/* plug “귀 구멍에 닿는 지점(pivot)” 위치
   left plug: 오른쪽 끝이 귀로 들어가니까 pivot이 더 오른쪽
   right plug: 왼쪽 끝이 귀로 들어가니까 pivot이 더 왼쪽 */
const PIVOT = {
  left:  0.80, // plug 너비의 70% 지점이 귀 구멍에 맞게
  right: 0.20,
};

/* slide 거리 */
const SLIDE = {
  outFactor: 0.65,   // stage 폭의 65% 만큼 밖에서 출발
  inFactor:  0.06,   // plug 너비의 6% 만큼 “조금 더” 귀 안으로
};

function clamp(v, min, max){ return Math.max(min, Math.min(max, v)); }

/* ✅ object-fit: cover 렌더 결과(스케일/크롭)를 계산해서
      원본 이미지 비율 좌표(0~1)를 실제 화면 px로 변환 */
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

  const r = frame.getBoundingClientRect(); // ✅ 프레임 기준
  const rect = coverRect(r.width, r.height, head.naturalWidth, head.naturalHeight);

  // 크기 계산(헤드 렌더 폭 기준)
  const plugW  = clamp(rect.w * SIZE.plugScale,  SIZE.plugMin,  SIZE.plugMax);
  const mouthW = clamp(rect.w * SIZE.mouthScale, SIZE.mouthMin, SIZE.mouthMax);

  // plug 크기
  document.documentElement.style.setProperty("--plugW", `${plugW}px`);
  document.documentElement.style.setProperty("--mouthW", `${mouthW}px`);

  // 위치 찍기
  place(leftPlug,  rect, ANCHOR.earLeft);
  place(rightPlug, rect, ANCHOR.earRight);
  place(mouthBtn,  rect, ANCHOR.mouth);
  place(message,   rect, ANCHOR.msg);

  // pivot(px)
  leftPlug.style.setProperty("--pivot",  `${plugW * PIVOT.left}px`);
  rightPlug.style.setProperty("--pivot", `${plugW * PIVOT.right}px`);

  // slide 거리(px)
  const outLeft  = -(r.width * SLIDE.outFactor + plugW);
  const outRight =  (r.width * SLIDE.outFactor + plugW);

  // 귀 안으로 “조금 더” 들어가게(방향 다름)
  const inLeft  =  plugW * SLIDE.inFactor;
  const inRight = -plugW * SLIDE.inFactor;

  leftPlug.style.setProperty("--out", `${outLeft}px`);
  rightPlug.style.setProperty("--out", `${outRight}px`);
  leftPlug.style.setProperty("--in", `${inLeft}px`);
  rightPlug.style.setProperty("--in", `${inRight}px`);
}

/* audio */
function playFromStart(){
  if (!audio) return;
  audio.currentTime = 0;
  const p = audio.play();
  if (p && typeof p.catch === "function") p.catch(() => {});
}
function stopAudio(){
  if (!audio) return;
  audio.pause();
  audio.currentTime = 0;
}
function render(){
  document.body.classList.toggle("is-plugged", plugged);
  if (plugged) stopAudio();
  else playFromStart();
}

/* scroll 막기(휠/터치) */
window.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
window.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });

/* load + resize */
window.addEventListener("DOMContentLoaded", () => {
  // autoplay 시도(막히면 첫 “unplug” 클릭 때는 무조건 재생됨)
  if (audio) {
    const p = audio.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  }

  // 이미지 로드 후 정확히 배치
  if (head.complete) updateLayout();
  else head.addEventListener("load", updateLayout);

  render();
});

window.addEventListener("resize", updateLayout);

/* toggle */
mouthBtn.addEventListener("click", (e) => {
  e.preventDefault();
  plugged = !plugged;
  render();
});