/* ============================================================
   详情页脚本
   1. 从地址栏 id 找到商品并填到页面上
   2. 数量加减（1 - 10 件）
   3. 加入购物车、立即购买
   4. 三个标签页切换
   5. 相关推荐
   6. 记录最近浏览的商品
   ============================================================ */

var currentProduct = null;
var qtyInput = null;

/* ---------- 填充商品信息 ---------- */
function fillProduct(item) {
  document.getElementById("crumbName").textContent = item.name;
  document.title = item.name + " · 拾光小铺";

  var pic = document.getElementById("mainPic");
  pic.src = item.img;
  pic.alt = item.name;

  document.getElementById("catTag").innerHTML =
    catName(item.cat) + (item.isNew ? '<i class="tag-new">新品</i>' : "");
  document.getElementById("productName").textContent = item.name;
  document.getElementById("productDesc").textContent = item.desc;
  document.getElementById("productPrice").textContent = item.price;

  var old = document.getElementById("productOld");
  if (item.oldPrice) {
    old.textContent = "¥" + item.oldPrice;
    old.hidden = false;
  } else {
    old.hidden = true;
  }

  document.getElementById("productSales").textContent = "已卖 " + item.sales + " 件";
  document.getElementById("introText").textContent =
    "先说清楚它是什么：" + item.desc + "。" + item.name +
    " 在店里卖得比较稳，功能不花哨，日常该有的都有。";

  // 规格表
  var specHtml = "";
  for (var i = 0; i < item.spec.length; i++) {
    specHtml +=
      "<tr><th>" + escapeHtml(item.spec[i][0]) + "</th><td>" +
      escapeHtml(item.spec[i][1]) + "</td></tr>";
  }
  document.getElementById("specBody").innerHTML = specHtml;

  // 评价
  var reviewHtml = "";
  for (var j = 0; j < item.reviews.length; j++) {
    reviewHtml +=
      '<li><p class="who">' + escapeHtml(item.reviews[j][0]) +
      '</p><p class="words">' + escapeHtml(item.reviews[j][1]) + "</p></li>";
  }
  document.getElementById("reviewList").innerHTML = reviewHtml;
}

/* ---------- 数量加减 ---------- */
function setQty(n) {
  if (n < 1) n = 1;
  if (n > 10) {
    n = 10;
    toast("一次最多买 10 件");
  }
  qtyInput.value = n;
}

function initQty() {
  qtyInput = document.getElementById("qtyInput");

  document.getElementById("minusBtn").addEventListener("click", function () {
    setQty(Number(qtyInput.value) - 1);
  });

  document.getElementById("plusBtn").addEventListener("click", function () {
    setQty(Number(qtyInput.value) + 1);
  });

  // 手动输入时容错：非数字或空值都退回 1
  qtyInput.addEventListener("blur", function () {
    var n = parseInt(qtyInput.value, 10);
    if (isNaN(n)) n = 1;
    setQty(n);
  });
}

/* ---------- 加购与购买 ---------- */
function initBuy() {
  document.getElementById("addBtn").addEventListener("click", function () {
    addToCart(currentProduct.id, Number(qtyInput.value));
  });

  document.getElementById("buyBtn").addEventListener("click", function () {
    addToCart(currentProduct.id, Number(qtyInput.value));

    // 下单前先确认有没有登录
    if (!readStore(KEYS.user, null)) {
      toast("请先登录");
      setTimeout(function () {
        location.href = "login.html";
      }, 800);
      return;
    }
    setTimeout(function () {
      location.href = "cart.html";
    }, 800);
  });
}

/* ---------- 标签页 ---------- */
function initTabs() {
  var tabs = document.querySelectorAll(".tab");
  for (var i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener("click", function () {
      var name = this.getAttribute("data-tab");

      for (var k = 0; k < tabs.length; k++) {
        tabs[k].classList.toggle("on", tabs[k] === this);
      }
      var bodies = document.querySelectorAll(".tab-body");
      for (var m = 0; m < bodies.length; m++) {
        bodies[m].classList.toggle("on", bodies[m].id === "tab-" + name);
      }
    });
  }
}

/* ---------- 相关推荐 ---------- */
function renderRelated(item) {
  var box = document.getElementById("relatedList");
  var same = [];
  var other = [];

  for (var i = 0; i < PRODUCTS.length; i++) {
    if (PRODUCTS[i].id === item.id) continue;
    if (PRODUCTS[i].cat === item.cat) {
      same.push(PRODUCTS[i]);
    } else {
      other.push(PRODUCTS[i]);
    }
  }

  var list = same.concat(other).slice(0, 3);
  var html = "";
  for (var j = 0; j < list.length; j++) {
    html += productCardHtml(list[j]);
  }
  box.innerHTML = html;
}

/* ---------- 启动 ---------- */
document.addEventListener("DOMContentLoaded", function () {
  var id = new URLSearchParams(location.search).get("id");
  currentProduct = findProduct(id);

  if (!currentProduct) {
    document.getElementById("detailBox").hidden = true;
    document.getElementById("tabsBox").hidden = true;
    document.getElementById("relatedList").parentElement.hidden = true;
    document.getElementById("notFound").hidden = false;
    return;
  }

  fillProduct(currentProduct);
  addRecent(currentProduct.id); // 记一笔，首页的“你最近看的”从这里取
  initQty();
  initBuy();
  initTabs();
  renderRelated(currentProduct);
});
