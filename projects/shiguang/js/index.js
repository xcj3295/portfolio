/* ============================================================
   首页脚本
   1. 首屏轮播（自动播放 + 左右按钮 + 小圆点 + 鼠标移入暂停）
   2. 渲染“本周上新”和“这周卖得好的”商品
   3. 评价墙：从商品数据里取三条评价
   4. “你最近看的”：读 localStorage 里的浏览记录
   5. 背景音乐的播放与暂停
   ============================================================ */

/* ---------- 1. 轮播 ---------- */
var bannerIndex = 0;
var bannerTimer = null;
var bannerTrack = null;
var bannerSlides = [];
var bannerDots = [];

function showSlide(i) {
  var total = bannerSlides.length;
  if (total === 0) return;

  // 越界时绕回来，这样左右按钮可以一直点
  bannerIndex = (i + total) % total;
  bannerTrack.style.transform = "translateX(-" + bannerIndex * 100 + "%)";

  for (var k = 0; k < total; k++) {
    bannerSlides[k].classList.toggle("is-active", k === bannerIndex);
    bannerDots[k].classList.toggle("on", k === bannerIndex);
  }
}

function startBanner() {
  clearInterval(bannerTimer);
  bannerTimer = setInterval(function () {
    showSlide(bannerIndex + 1);
  }, 4500);
}

function initBanner() {
  bannerTrack = document.getElementById("bannerTrack");
  if (!bannerTrack) return;

  bannerSlides = bannerTrack.querySelectorAll(".slide");
  bannerDots = document.querySelectorAll("#bannerDots .dot");

  var prev = document.getElementById("bannerPrev");
  var next = document.getElementById("bannerNext");

  prev.addEventListener("click", function () {
    showSlide(bannerIndex - 1);
    startBanner();
  });

  next.addEventListener("click", function () {
    showSlide(bannerIndex + 1);
    startBanner();
  });

  for (var i = 0; i < bannerDots.length; i++) {
    bannerDots[i].addEventListener("click", function () {
      showSlide(Number(this.getAttribute("data-index")));
      startBanner();
    });
  }

  // 鼠标停在图片上时不自动翻页，方便看字
  var banner = document.getElementById("banner");
  banner.addEventListener("mouseenter", function () {
    clearInterval(bannerTimer);
  });
  banner.addEventListener("mouseleave", startBanner);

  // 键盘左右方向键也能翻
  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") showSlide(bannerIndex - 1);
    if (e.key === "ArrowRight") showSlide(bannerIndex + 1);
  });

  startBanner();
}

/* ---------- 2. 热卖商品 ---------- */
function renderHot() {
  var box = document.getElementById("hotList");
  if (!box) return;

  var list = PRODUCTS.slice();
  list.sort(function (a, b) {
    return b.sales - a.sales;
  });
  // 首页只摆卖得最好的八件，剩下十四件去列表页看
  list = list.slice(0, 8);

  var html = "";
  for (var i = 0; i < list.length; i++) {
    html += productCardHtml(list[i]);
  }
  box.innerHTML = html;
}

/* ---------- 2.5 本周上新 ---------- */
function renderNew() {
  var box = document.getElementById("newList");
  if (!box) return;

  var list = [];
  for (var i = 0; i < PRODUCTS.length; i++) {
    if (PRODUCTS[i].isNew) list.push(PRODUCTS[i]);
  }
  list = list.slice(0, 4);

  var html = "";
  for (var k = 0; k < list.length; k++) {
    html += productCardHtml(list[k]);
  }
  box.innerHTML = html;
}

/* ---------- 3. 评价墙 ---------- */
function renderQuotes() {
  var box = document.getElementById("quoteList");
  if (!box) return;

  // 四类各挑一件，再补两件，凑成两行三列
  var picks = [1, 9, 5, 12, 7, 11];
  var html = "";

  for (var i = 0; i < picks.length; i++) {
    var item = findProduct(picks[i]);
    if (!item || !item.reviews.length) continue;

    var review = item.reviews[0];
    html +=
      '<article class="quote-card">' +
      '<p class="quote-text">“' + escapeHtml(review[1]) + '”</p>' +
      '<p class="quote-meta">' +
      '<a href="detail.html?id=' + item.id + '">' + escapeHtml(item.name) + "</a>" +
      " · " + escapeHtml(review[0]) +
      "</p></article>";
  }

  box.innerHTML = html;
}

/* ---------- 4. 最近看的 ---------- */
function renderRecent() {
  var sec = document.getElementById("recentSec");
  var box = document.getElementById("recentList");
  if (!sec || !box) return;

  var ids = readStore(KEYS.recent, []);
  if (!Array.isArray(ids)) ids = [];

  var items = [];
  for (var i = 0; i < ids.length; i++) {
    var item = findProduct(ids[i]);
    if (item) items.push(item);
  }

  // 没浏览过就整块藏起来，不留一个空标题
  if (items.length === 0) {
    sec.hidden = true;
    return;
  }

  var html = "";
  for (var j = 0; j < items.length; j++) {
    html +=
      '<a class="recent-card" href="detail.html?id=' + items[j].id + '">' +
      '<img src="' + items[j].img + '" alt="' + escapeHtml(items[j].name) + '" loading="lazy">' +
      '<span class="recent-info">' +
      '<span class="recent-name">' + escapeHtml(items[j].name) + "</span>" +
      '<span class="recent-price">' + money(items[j].price) + "</span>" +
      "</span></a>";
  }
  box.innerHTML = html;
  sec.hidden = false;
}

/* ---------- 5. 背景音乐 ---------- */
function initAudio() {
  var audio = document.getElementById("bgm");
  var btn = document.getElementById("bgmBtn");
  if (!audio || !btn) return;

  btn.addEventListener("click", function () {
    if (audio.paused) {
      audio.play();
      btn.textContent = "暂停音乐";
    } else {
      audio.pause();
      btn.textContent = "播放音乐";
    }
  });
}

/* ---------- 启动 ---------- */
document.addEventListener("DOMContentLoaded", function () {
  initBanner();
  renderNew();
  renderHot();
  renderQuotes();
  renderRecent();
  initAudio();
});
