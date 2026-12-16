// Twin Harbors game logic: scene flow, timer, scoring, hints, mouse and
// keyboard marking, and the marker layer drawn over the painted panels.

import { SCENES, PICTURE_W, PICTURE_H } from "./scenes.js";
import { paintScene } from "./paint.js";
import {
  playFound, playMiss, playHint, playTick, playWin, playLose,
  setMuted, isMuted,
} from "./audio.js";

const $ = (id) => document.getElementById(id);
const canvasL = $("canvasL"), canvasR = $("canvasR");
const ctxL = canvasL.getContext("2d"), ctxR = canvasR.getContext("2d");

const state = {
  mode: "title",            // title | playing | paused | sceneDone | won | lost
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  combo: 1,
  lastFindAt: -Infinity,
  timeLeft: 0,
  hintsLeft: 3,
  hintUntil: 0,
  hintDiff: null,
  misses: [],               // {x, y, panel, until}
  reticle: { x: PICTURE_W / 2, y: PICTURE_H / 2, panel: 0, shown: false },
  startedAt: 0,
  frozen: false,            // screenshot / demo mode: timer holds still
  totalFound: 0,
  scenesCleared: 0,
};

const panelArt = [document.createElement("canvas"), document.createElement("canvas")];
panelArt.forEach((c) => { c.width = PICTURE_W; c.height = PICTURE_H; });

function scene() {
  return SCENES[state.sceneIndex];
}

function remaining() {
  return scene().diffs.length - state.found.size;
}

function prerenderPanels() {
  paintScene(panelArt[0].getContext("2d"), scene().id, false);
  paintScene(panelArt[1].getContext("2d"), scene().id, true);
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function setMessage(text) {
  $("message").textContent = text;
}

function refreshHud() {
  $("remain").textContent = remaining();
  $("found").textContent = state.found.size + " / " + scene().diffs.length;
  $("time").textContent = formatTime(state.timeLeft);
  $("score").textContent = state.score;
  $("combo").textContent = "×" + state.combo;
  $("hintsLeft").textContent = state.hintsLeft;
  $("hintBtn").disabled = state.mode !== "playing" || state.hintsLeft <= 0;
  $("sceneNo").textContent = "Scene " + (state.sceneIndex + 1) + " of " + SCENES.length;
  $("sceneName").textContent = scene().name;
  const frac = Math.max(0, Math.min(1, state.timeLeft / scene().seconds));
  $("timeFill").style.width = (frac * 100).toFixed(1) + "%";
  const low = state.mode === "playing" && state.timeLeft <= 20;
  $("timeBar").classList.toggle("low", low);
  $("timeStat").classList.toggle("low", low);
  $("boardL").classList.toggle("active", state.reticle.shown && state.reticle.panel === 0);
  $("boardR").classList.toggle("active", state.reticle.shown && state.reticle.panel === 1);
  const pips = $("pips");
  pips.replaceChildren();
  scene().diffs.forEach((d) => {
    const pip = document.createElement("div");
    pip.className = "pip" + (state.found.has(d.id) ? " found" : "");
    pip.textContent = "✓";
    pips.appendChild(pip);
  });
}

function drawPanel(ctx, panel, now) {
  ctx.drawImage(panelArt[panel], 0, 0);
  // found markers ring the difference on both pictures
  for (const d of scene().diffs) {
    if (!state.found.has(d.id)) continue;
    ctx.strokeStyle = "#2fbf5a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r + 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#2fbf5a";
    ctx.beginPath();
    ctx.arc(d.x + d.r + 2, d.y - d.r - 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(d.x + d.r - 4, d.y - d.r - 2);
    ctx.lineTo(d.x + d.r + 1, d.y - d.r + 4);
    ctx.lineTo(d.x + d.r + 9, d.y - d.r - 8);
    ctx.stroke();
  }
  // hint pulse
  if (state.hintDiff && now < state.hintUntil) {
    const d = state.hintDiff;
    const phase = Math.max(0, Math.min(1, (state.hintUntil - now) / 1400));
    const radius = d.r + 26 - phase * 18;
    ctx.strokeStyle = "rgba(255,184,77," + (0.35 + phase * 0.6).toFixed(2) + ")";
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // miss flashes
  for (const m of state.misses) {
    if (m.panel !== panel || now > m.until) continue;
    const a = Math.max(0, (m.until - now) / 650);
    ctx.strokeStyle = "rgba(255,80,80," + a.toFixed(2) + ")";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(m.x - 16, m.y - 16); ctx.lineTo(m.x + 16, m.y + 16);
    ctx.moveTo(m.x + 16, m.y - 16); ctx.lineTo(m.x - 16, m.y + 16);
    ctx.stroke();
  }
  // keyboard reticle (mirrored faintly on the other picture)
  if (state.reticle.shown && state.mode === "playing") {
    const { x, y } = state.reticle;
    const mine = state.reticle.panel === panel;
    ctx.strokeStyle = mine ? "#ffb84d" : "rgba(255,184,77,0.45)";
    ctx.lineWidth = mine ? 3.5 : 2;
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 34, y); ctx.lineTo(x - 12, y);
    ctx.moveTo(x + 12, y); ctx.lineTo(x + 34, y);
    ctx.moveTo(x, y - 34); ctx.lineTo(x, y - 12);
    ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 34);
    ctx.stroke();
    ctx.fillStyle = mine ? "#ffb84d" : "rgba(255,184,77,0.45)";
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function draw(now) {
  drawPanel(ctxL, 0, now);
  drawPanel(ctxR, 1, now);
}

function showCard(title, text, small, buttons, showScenes) {
  $("cardTitle").textContent = title;
  $("cardText").textContent = text;
  $("cardSmall").textContent = small || "";
  const row = $("cardButtons");
  row.replaceChildren();
  buttons.forEach(([label, action, primary]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    if (primary) b.className = "primary";
    b.addEventListener("click", action);
    row.appendChild(b);
  });
  const pick = $("scenePick");
  pick.replaceChildren();
  if (showScenes) {
    SCENES.forEach((s, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = (i + 1) + ". " + s.name + " (" + s.diffs.length + ")";
      b.addEventListener("click", () => startRun(i));
      pick.appendChild(b);
    });
  }
  $("overlay").hidden = false;
}

function hideCard() {
  $("overlay").hidden = true;
}

function startScene(index, keepScore) {
  state.sceneIndex = index;
  state.found = new Set();
  state.combo = 1;
  state.lastFindAt = -Infinity;
  state.timeLeft = scene().seconds;
  state.hintsLeft = 3;
  state.hintDiff = null;
  state.misses = [];
  if (!keepScore) {
    state.score = 0;
    state.totalFound = 0;
    state.scenesCleared = 0;
  }
  state.mode = "playing";
  state.startedAt = performance.now();
  prerenderPanels();
  hideCard();
  setMessage(scene().blurb);
  $("pauseBtn").textContent = "Pause";
  refreshHud();
}

function startRun(index) {
  startScene(index, false);
}

function sceneCleared(now) {
  const bonus = Math.round(state.timeLeft) * 5;
  state.score += bonus;
  state.scenesCleared += 1;
  playWin();
  refreshHud();
  if (state.sceneIndex === SCENES.length - 1) {
    state.mode = "won";
    showCard(
      "Harbor Master!",
      "Every twin exposed. Final score " + state.score + " — " +
        state.totalFound + " differences spotted across " + SCENES.length + " scenes.",
      "Time bonuses included. Play again and chase a cleaner run: fewer misses, longer combos.",
      [["Play again", () => startRun(0), true]],
      true,
    );
  } else {
    state.mode = "sceneDone";
    const next = SCENES[state.sceneIndex + 1];
    showCard(
      scene().name + " — clear!",
      "All " + scene().diffs.length + " differences found, with " +
        formatTime(state.timeLeft) + " to spare (+" + bonus + " time bonus). Score " + state.score + ".",
      "Next: " + next.name + " — " + next.diffs.length + " differences in " + formatTime(next.seconds) + ".",
      [["Next scene: " + next.name, () => startScene(state.sceneIndex + 1, true), true],
       ["Replay this scene", () => startScene(state.sceneIndex, true), false]],
      false,
    );
  }
}

function timeUp() {
  state.mode = "lost";
  playLose();
  refreshHud();
  showCard(
    "The tide came in…",
    "Time ran out in " + scene().name + " with " + remaining() +
      (remaining() === 1 ? " difference" : " differences") + " still hiding. Score " + state.score + ".",
    "Hints cost 50 points but save precious seconds; a wrong click costs 3 seconds.",
    [["Try this scene again", () => startScene(state.sceneIndex, true), true],
     ["Back to scene 1", () => startRun(0), false]],
    true,
  );
}

function markAt(x, y, panel) {
  if (state.mode !== "playing") return;
  const now = performance.now();
  const hit = scene().diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6,
  );
  if (hit) {
    state.found.add(hit.id);
    state.totalFound += 1;
    state.combo = now - state.lastFindAt < 12000 ? Math.min(state.combo + 1, 8) : 1;
    state.lastFindAt = now;
    const gained = 100 * state.combo;
    state.score += gained;
    if (state.hintDiff && state.hintDiff.id === hit.id) state.hintDiff = null;
    playFound(state.combo);
    setMessage("Found — " + hit.label + "! +" + gained +
      (remaining() ? " · " + remaining() + " still hiding" : ""));
    refreshHud();
    if (remaining() === 0) sceneCleared(now);
  } else {
    const already = scene().diffs.some(
      (d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6,
    );
    state.misses.push({ x, y, panel, until: now + 650 });
    if (!already) {
      state.combo = 1;
      state.score = Math.max(0, state.score - 25);
      if (!state.frozen) state.timeLeft = Math.max(0, state.timeLeft - 3);
      playMiss();
      setMessage("Nothing different there — minus 3 seconds.");
      refreshHud();
      if (state.timeLeft <= 0 && !state.frozen) timeUp();
    }
  }
}

function useHint() {
  if (state.mode !== "playing" || state.hintsLeft <= 0) return;
  const hidden = scene().diffs.filter((d) => !state.found.has(d.id));
  if (!hidden.length) return;
  // deterministic pick: the hidden difference furthest from the last find
  const pick = hidden[(state.hintsLeft * 7 + state.found.size * 3) % hidden.length];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintDiff = pick;
  state.hintUntil = performance.now() + 1400;
  playHint();
  setMessage("Hint: watch the dashed ring… (−50)");
  refreshHud();
}

function togglePause() {
  if (state.mode === "playing") {
    state.mode = "paused";
    $("pauseBtn").textContent = "Resume";
    showCard("Paused", "The twins wait. " + remaining() + " differences still hiding in " +
      scene().name + ", " + formatTime(state.timeLeft) + " on the clock.", "",
      [["Resume", togglePause, true],
       ["Restart scene", () => startScene(state.sceneIndex, true), false]], false);
  } else if (state.mode === "paused") {
    state.mode = "playing";
    $("pauseBtn").textContent = "Pause";
    hideCard();
  }
  refreshHud();
}

function canvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (PICTURE_W / rect.width),
    y: (event.clientY - rect.top) * (PICTURE_H / rect.height),
  };
}

[[canvasL, 0], [canvasR, 1]].forEach(([canvas, panel]) => {
  canvas.addEventListener("pointerdown", (event) => {
    const p = canvasPoint(event, canvas);
    state.reticle.x = p.x;
    state.reticle.y = p.y;
    state.reticle.panel = panel;
    markAt(p.x, p.y, panel);
  });
});

$("hintBtn").addEventListener("click", useHint);
$("pauseBtn").addEventListener("click", togglePause);
$("restartBtn").addEventListener("click", () => {
  if (state.mode !== "title") startScene(state.sceneIndex, true);
});
$("soundBtn").addEventListener("click", () => {
  setMuted(!isMuted());
  $("soundBtn").textContent = "Sound: " + (isMuted() ? "off" : "on");
});

const KEY_STEP = 18;
window.addEventListener("keydown", (event) => {
  const key = event.key;
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Tab", " "].includes(key)) {
    event.preventDefault();
  }
  if (key === "h" || key === "H") { useHint(); return; }
  if (key === "p" || key === "P") { togglePause(); return; }
  if (state.mode !== "playing") return;
  const r = state.reticle;
  if (key.startsWith("Arrow") || "wasdWASD".includes(key)) {
    r.shown = true;
    if (key === "ArrowLeft" || key === "a" || key === "A") r.x -= KEY_STEP;
    if (key === "ArrowRight" || key === "d" || key === "D") r.x += KEY_STEP;
    if (key === "ArrowUp" || key === "w" || key === "W") r.y -= KEY_STEP;
    if (key === "ArrowDown" || key === "s" || key === "S") r.y += KEY_STEP;
    r.x = Math.max(8, Math.min(PICTURE_W - 8, r.x));
    r.y = Math.max(8, Math.min(PICTURE_H - 8, r.y));
    refreshHud();
  } else if (key === "Tab") {
    r.shown = true;
    r.panel = 1 - r.panel;
    refreshHud();
  } else if (key === "Enter" || key === " ") {
    r.shown = true;
    markAt(r.x, r.y, r.panel);
  }
});

let lastFrame = performance.now();
let lastTickSecond = -1;
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.mode === "playing" && !state.frozen) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== lastTickSecond) {
      lastTickSecond = whole;
      if (whole <= 10 && whole > 0) playTick();
      refreshHud();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      refreshHud();
      timeUp();
    }
  }
  state.misses = state.misses.filter((m) => now <= m.until + 60);
  draw(now);
  requestAnimationFrame(frame);
}

// Boot: title over the first scene, or a frozen demo state for screenshots
// and play-testing via ?scene=2&found=3&score=450&time=96&reticle=1
function boot() {
  const params = new URLSearchParams(location.search);
  const sceneParam = Number(params.get("scene") || 1);
  state.sceneIndex = Math.max(0, Math.min(SCENES.length - 1, sceneParam - 1));
  prerenderPanels();
  state.timeLeft = scene().seconds;
  if (params.has("found") || params.has("play")) {
    state.frozen = params.get("freeze") !== "0";
    startScene(state.sceneIndex, false);
    const preset = Math.min(scene().diffs.length - 1, Number(params.get("found") || 0));
    for (let i = 0; i < preset; i++) state.found.add(scene().diffs[i].id);
    state.totalFound = preset;
    state.score = Number(params.get("score") || preset * 150);
    state.combo = Number(params.get("combo") || 2);
    if (params.has("time")) state.timeLeft = Number(params.get("time"));
    if (params.has("hints")) state.hintsLeft = Number(params.get("hints"));
    if (params.has("hint")) {
      const hidden = scene().diffs.filter((d) => !state.found.has(d.id));
      state.hintDiff = hidden[0];
      state.hintUntil = performance.now() + 60000;
    }
    if (params.has("reticle")) {
      state.reticle.shown = true;
      state.reticle.x = 332;
      state.reticle.y = 252;
    }
    setMessage(remaining() + " differences still hiding — keep looking!");
    refreshHud();
  } else {
    state.mode = "title";
    refreshHud();
    showCard(
      "Twin Harbors",
      "Four hand-painted scenes, each with a twin that lies in a few quiet " +
        "places. Click a difference in either picture to ring it on both.",
      "Wrong clicks cost 3 seconds. Quick finds build your combo. " +
        "Three hints per scene. Keyboard: arrows + Enter, Tab switches picture.",
      [["Start at the Harbor", () => startRun(0), true]],
      true,
    );
  }
  requestAnimationFrame(frame);
}

window.twinHarbors = { state, markAt, useHint, startScene, SCENES };
boot();
