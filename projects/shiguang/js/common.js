/* ============================================================
   公共脚本
   1. localStorage 读写（购物车、注册用户、登录状态、最近浏览）
   2. 购物车增减、页头角标
   3. 导航栏展开、当前页高亮
   4. 轻提示 toast、返回顶部
   ============================================================ */

var KEYS = {
  cart: "sg_cart",
  users: "sg_users",
  user: "sg_user",
  remember: "sg_remember",
  recent: "sg_recent"
};

/* ---------- 本地存储 ---------- */

// 读取 JSON，读不到或格式坏了就返回默认值
function readStore(key, defaultValue) {
  var raw = localStorage.getItem(key);
  if (!raw) return defaultValue;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return defaultValue;
  }
}

function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/* ---------- 购物车 ---------- */

// 购物车里存的是 [{ id: 1, count: 2 }, ...]，商品信息仍从 PRODUCTS 取
function getCart() {
  var list = readStore(KEYS.cart, []);
  return Array.isArray(list) ? list : [];
}

function saveCart(list) {
  writeStore(KEYS.cart, list);
  updateCartBadge();
}

function findProduct(id) {
  id = Number(id);
  for (var i = 0; i < PRODUCTS.length; i++) {
    if (PRODUCTS[i].id === id) return PRODUCTS[i];
  }
  return null;
}

function cartCount() {
  var total = 0;
  var list = getCart();
  for (var i = 0; i < list.length; i++) {
    total += list[i].count;
  }
  return total;
}

function addToCart(id, count) {
  count = count || 1;
  var list = getCart();
  var found = false;

  for (var i = 0; i < list.length; i++) {
    if (list[i].id === Number(id)) {
      list[i].count += count;
      found = true;
      break;
    }
  }
  if (!found) {
    list.push({ id: Number(id), count: count });
  }

  saveCart(list);
  toast("已放进购物车");
}

function updateCartBadge() {
  var badge = document.getElementById("cartBadge");
  if (!badge) return;

  var n = cartCount();
  badge.textContent = n;
  // 空购物车时不显示红色角标
  badge.classList.toggle("hide", n === 0);
}

/* ---------- 最近看过 ---------- */

// 详情页每打开一次就记一条，只留最近 4 件，重复的提到最前面
function addRecent(id) {
  var list = readStore(KEYS.recent, []);
  if (!Array.isArray(list)) list = [];

  id = Number(id);
  var fresh = [];
  for (var i = 0; i < list.length; i++) {
    if (Number(list[i]) !== id) fresh.push(Number(list[i]));
  }
  fresh.unshift(id);

  writeStore(KEYS.recent, fresh.slice(0, 4));
}

/* ---------- 金额与文本处理 ---------- */

function money(num) {
  return "¥" + Number(num).toFixed(0);
}

// 拼接商品名等文本进 innerHTML 前先转义，避免把符号当成标签
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ---------- 页头 ---------- */

function initHeader() {
  updateCartBadge();

  // 小屏导航
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("mainNav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", nav.classList.contains("open"));
    });
  }

  // 导航条上的鼠标移入移出：加一个类，配合 CSS 改颜色和下划线
  var navLinks = document.querySelectorAll(".main-nav .nav-link");
  for (var i = 0; i < navLinks.length; i++) {
    navLinks[i].addEventListener("mouseenter", function () {
      this.classList.add("hovering");
    });
    navLinks[i].addEventListener("mouseleave", function () {
      this.classList.remove("hovering");
    });
  }

  // 登录后把“登录 / 注册”换成用户名和退出
  var userBox = document.getElementById("userArea");
  var user = readStore(KEYS.user, null);
  if (userBox && user && user.name) {
    userBox.innerHTML =
      "你好，<b>" +
      escapeHtml(user.name) +
      "</b> <a class='link-text' href='javascript:;' id='logoutBtn'>退出</a>";
    var logout = document.getElementById("logoutBtn");
    if (logout) {
      logout.addEventListener("click", function () {
        localStorage.removeItem(KEYS.user);
        toast("已退出登录");
        setTimeout(function () {
          location.reload();
        }, 600);
      });
    }
  }

  // 返回顶部
  var top = document.getElementById("toTop");
  if (top) {
    window.addEventListener("scroll", function () {
      top.classList.toggle("show", window.scrollY > 400);
    });
    top.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}

/* ---------- 轻提示 ---------- */

var toastTimer = null;

function toast(msg) {
  var box = document.getElementById("toast");
  if (!box) {
    box = document.createElement("div");
    box.id = "toast";
    box.className = "toast";
    document.body.appendChild(box);
  }
  box.textContent = msg;
  box.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    box.classList.remove("show");
  }, 1800);
}

/* ---------- 商品卡片的统一模板 ---------- */

function productCardHtml(item) {
  return (
    '<article class="card">' +
    '<a class="card-pic" href="detail.html?id=' + item.id + '">' +
    '<img src="' + item.img + '" alt="' + escapeHtml(item.name) + '" loading="lazy">' +
    "</a>" +
    '<div class="card-body">' +
    '<span class="card-tag">' + catName(item.cat) + (item.isNew ? '<i class="tag-new">新品</i>' : "") + "</span>" +
    '<a class="card-name" href="detail.html?id=' + item.id + '">' + escapeHtml(item.name) + "</a>" +
    '<p class="card-desc">' + escapeHtml(item.desc) + "</p>" +
    '<div class="card-foot">' +
    '<span class="price"><small>¥</small>' + item.price + "</span>" +
    (item.oldPrice ? '<span class="price-old">¥' + item.oldPrice + "</span>" : "") +
    '<button class="add-btn" type="button" data-add="' + item.id + '">加入购物车</button>' +
    "</div></div></article>"
  );
}

function catName(id) {
  if (id === "all") return "全部";
  for (var i = 0; i < CATS.length; i++) {
    if (CATS[i].id === id) return CATS[i].name;
  }
  return "其他";
}

/* ---------- 页面初始化 ---------- */

document.addEventListener("DOMContentLoaded", function () {
  initHeader();

  // 页面上所有“加入购物车”按钮走同一段逻辑
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-add]");
    if (btn) {
      addToCart(btn.getAttribute("data-add"), 1);
    }
  });
});
