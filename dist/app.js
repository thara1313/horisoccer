"use strict";

const byId = (id) => document.getElementById(id);
const clean = (value) => typeof value === "string" ? value.trim() : "";

function httpsUrl(value) {
  try {
    const url = new URL(clean(value));
    return url.protocol === "https:" && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function respondentUrl(value) {
  const url = httpsUrl(value);
  if (!url) return "";
  const shortLink = url.hostname === "forms.gle" && /^\/[\w-]+\/?$/.test(url.pathname);
  const fullLink = url.hostname === "docs.google.com"
    && /^\/forms\/(?:u\/\d+\/)?d\/(?:e\/)?[\w-]+\/viewform\/?$/.test(url.pathname);
  return shortLink || fullLink ? url.href : "";
}

function qrPng(url) {
  const { QrCode } = qrcodegen;
  const code = QrCode.encodeText(url, QrCode.Ecc.MEDIUM);
  const border = 4;
  const scale = 16;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = (code.size + border * 2) * scale;
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#000";
  for (let y = 0; y < code.size; y++) {
    for (let x = 0; x < code.size; x++) {
      if (code.getModule(x, y)) {
        context.fillRect((x + border) * scale, (y + border) * scale, scale, scale);
      }
    }
  }
  return canvas.toDataURL("image/png");
}

function showTrial(trial) {
  const fields = ["date", "venue", "grades", "fee"];
  const url = respondentUrl(trial.formUrl);
  for (const field of fields) {
    const value = clean(trial[field]);
    if (value) byId("trial-" + field).textContent = value;
  }
  if (trial.status !== "open" || !url || !fields.every((field) => clean(trial[field]))) return;

  let png;
  try {
    png = qrPng(url);
  } catch (error) {
    // 受付表示は、申込リンクとQRコードの両方を用意できた場合に切り替えます。
    console.error("体験会のQRコードを生成できませんでした。", error);
    return;
  }
  byId("apply").href = url;
  byId("qr-link").href = url;
  byId("qr-image").src = png;
  byId("qr-download").href = png;
  byId("trial-status").textContent = "受付中";
  byId("trial-message").textContent = "開催情報をご確認のうえ、Googleフォームからお申し込みください。";
  byId("opening-note").hidden = true;
  byId("apply").hidden = false;
  byId("qr-panel").hidden = false;
}

const config = window.schoolConfig || {};
const coach = config.coach || {};
const profile = byId("coach-profile");
const photo = byId("coach-photo");
const bio = byId("coach-bio");
if (clean(coach.bio)) {
  bio.textContent = coach.bio.trim();
  bio.hidden = false;
  profile.hidden = false;
}
if (clean(coach.photo)) {
  photo.addEventListener("load", () => {
    photo.hidden = false;
    profile.hidden = false;
  });
  photo.src = coach.photo.trim();
}

const instagram = httpsUrl(config.instagramUrl);
if (instagram && ["instagram.com", "www.instagram.com"].includes(instagram.hostname)) {
  byId("instagram").href = instagram.href;
  byId("instagram").hidden = false;
}

showTrial(config.trial || {});

const practiceMenus = [
  {
    id: "ball-touch",
    title: "ボールタッチ",
    keywords: "ドリブル 足裏 両足",
    point: "右足と左足の足裏で、交互にボールの上を軽くタッチ。慣れてきたら、ときどき顔を上げて前を見よう。",
  },
  {
    id: "control-and-kick",
    title: "止める・蹴る",
    keywords: "トラップ パス キック インサイド",
    point: "転がってきたボールを足の内側で受けよう。次に蹴りやすい場所にボールを止めてから、狙った方向へ蹴ってみよう。",
  },
  {
    id: "before-receiving",
    title: "パスを受ける前の動き",
    keywords: "ポジション 味方 相手 首を振る",
    point: "ボールが来る前に、味方と相手の位置を見よう。味方からパスが通りそうな場所へ、少し動いてみよう。",
  },
];

const storageKey = "hori-soccer.practice.done.v1";
const search = byId("practice-search");
const results = byId("practice-results");
const dialog = byId("practice-demo");
let completed = new Set();

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) completed = new Set(saved);
} catch {
  byId("storage-status").hidden = false;
}

function normalize(text) {
  return text.normalize("NFKC").toLowerCase()
    .replace(/[ァ-ヶ]/g, (character) => String.fromCharCode(character.charCodeAt(0) - 0x60));
}

function renderMenus() {
  const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  const matches = practiceMenus.filter((menu) => {
    const searchable = normalize([menu.title, menu.keywords, menu.point].join(" "));
    return terms.every((term) => searchable.includes(term));
  });
  byId("search-status").textContent = matches.length
    ? matches.length + "件の練習"
    : "見つかりませんでした。別のキーワードで探してみよう。";

  const items = matches.map((menu) => {
    const item = document.createElement("li");
    item.className = "practice-item";
    const title = document.createElement("h3");
    title.textContent = menu.title;
    const point = document.createElement("p");
    point.textContent = menu.point;
    const label = document.createElement("label");
    label.className = "done-label";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = completed.has(menu.id);
    checkbox.setAttribute("aria-label", menu.title + "ができた");
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) completed.add(menu.id);
      else completed.delete(menu.id);

      try {
        localStorage.setItem(storageKey, JSON.stringify([...completed]));
        byId("storage-status").hidden = true;
      } catch {
        byId("storage-status").hidden = false;
      }
    });
    label.append(checkbox, "できた");
    item.append(title, point, label);
    return item;
  });
  results.replaceChildren(...items);
}

search.addEventListener("input", renderMenus);
const demoButton = byId("open-demo");
demoButton.addEventListener("click", () => {
  renderMenus();
  dialog.showModal();
});
demoButton.hidden = false;

const ball = document.querySelector(".motion-ball");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let animationFrame = 0;

function positionBall() {
  animationFrame = 0;
  if (reduceMotion.matches) {
    ball.removeAttribute("style");
    return;
  }
  const { top } = ball.parentElement.getBoundingClientRect();
  const progress = Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight + 110)));
  const travel = 46 * progress;
  const lift = -19 * Math.sin(progress * Math.PI);
  ball.style.setProperty("--ball-travel", travel + "px");
  ball.style.setProperty("--ball-lift", lift + "px");
  ball.style.setProperty("--ball-roll", (progress * 108 - 32) + "deg");
}

function scheduleBall() {
  if (!animationFrame) animationFrame = requestAnimationFrame(positionBall);
}

window.addEventListener("scroll", scheduleBall, { passive: true });
window.addEventListener("resize", scheduleBall);
reduceMotion.addEventListener("change", scheduleBall);
scheduleBall();
