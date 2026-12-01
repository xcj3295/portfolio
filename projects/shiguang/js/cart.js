/* ============================================================
   购物车脚本
   数据存在 localStorage 的 sg_cart 里，格式是 [{ id, count }]。
   页面只负责把这份数据渲染出来，改数量、删除都写回本地再重画。
   ============================================================ */

var DISCOUNT_LIMIT = 199;
var DISCOUNT_MONEY = 20;

/* ---------- 把购物车数据整理成可用状态 ---------- */
function getCartRows() {
  var cart = getCart();
  var rows = [];
  var changed = false;

  for (var i = 0; i < cart.length; i++) {
    var product = findProduct(cart[i].id);
    // 商品被删掉或编号不对，就顺手把这一条清掉
    if (!product) {
      changed = true;
      continue;
    }
    rows.push({
      product: product,
      count: cart[i].count
    });
  }

  if (changed) {
    var clean = [];
    for (var j = 0; j < rows.length; j++) {
      clean.push({ id: rows[j].product.id, count: rows[j].count });
    }
    saveCart(clean);
  }

  return rows;
}

/* ---------- 计算金额 ---------- */
function calcTotal(rows) {
  var sum = 0;
  for (var i = 0; i < rows.length; i++) {
    sum += rows[i].product.price * rows[i].count;
  }

  var discount = sum >= DISCOUNT_LIMIT ? DISCOUNT_MONEY : 0;
  return {
    sum: sum,
    discount: discount,
    pay: sum - discount
  };
}

/* ---------- 渲染 ---------- */
function renderCart() {
  var rows = getCartRows();
  var list = document.getElementById("cartList");
  var box = document.getElementById("cartBox");
  var empty = document.getElementById("emptyBox");
  var info = document.getElementById("cartInfo");

  if (rows.length === 0) {
    box.hidden = true;
    empty.hidden = false;
    info.textContent = "还没有挑好东西";
    return;
  }

  box.hidden = false;
  empty.hidden = true;

  var totalCount = 0;
  var html = "";
  for (var i = 0; i < rows.length; i++) {
    var item = rows[i];
    totalCount += item.count;
    html +=
      '<li class="cart-row" data-id="' + item.product.id + '">' +
      '<span class="c-goods">' +
      '<a href="detail.html?id=' + item.product.id + '">' +
      '<img src="' + item.product.img + '" alt="' + escapeHtml(item.product.name) + '"></a>' +
      '<span><a class="c-name" href="detail.html?id=' + item.product.id + '">' +
      escapeHtml(item.product.name) + "</a>" +
      '<small class="c-desc">' + escapeHtml(item.product.desc) + "</small></span></span>" +
      '<span class="c-price">' + money(item.product.price) + "</span>" +
      '<span class="c-qty"><span class="stepper">' +
      '<button type="button" data-act="minus" aria-label="减少">−</button>' +
      '<input type="text" value="' + item.count + '" readonly aria-label="数量">' +
      '<button type="button" data-act="plus" aria-label="增加">＋</button>' +
      "</span></span>" +
      '<span class="c-sub">' + money(item.product.price * item.count) + "</span>" +
      '<span class="c-op"><button class="del-btn" type="button" data-act="del">删除</button></span>' +
      "</li>";
  }
  list.innerHTML = html;

  var total = calcTotal(rows);
  info.textContent = "共 " + totalCount + " 件商品";

  document.getElementById("sumText").textContent = money(total.sum);

  var discountText = document.getElementById("discountText");
  if (total.discount > 0) {
    discountText.textContent = "满 199 减 20：已减 ¥20";
  } else {
    discountText.textContent =
      "满 199 减 20：还差 " + money(DISCOUNT_LIMIT - total.sum);
  }

  document.getElementById("payText").textContent = money(total.pay);
}

/* ---------- 改数量 / 删除 ---------- */
function changeCount(id, step) {
  var cart = getCart();

  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === Number(id)) {
      cart[i].count += step;

      if (cart[i].count < 1) cart[i].count = 1;
      if (cart[i].count > 10) {
        cart[i].count = 10;
        toast("一次最多买 10 件");
      }
      break;
    }
  }
  saveCart(cart);
  renderCart();
}

function removeRow(id) {
  var cart = getCart();
  var keep = [];

  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id !== Number(id)) keep.push(cart[i]);
  }
  saveCart(keep);
  renderCart();
  toast("已从购物车移除");
}

/* ---------- 结算 ---------- */
function checkout() {
  var user = readStore(KEYS.user, null);
  var rows = getCartRows();

  if (rows.length === 0) {
    toast("购物车是空的");
    return;
  }

  if (!user) {
    toast("结算前请先登录");
    setTimeout(function () {
      location.href = "login.html";
    }, 800);
    return;
  }

  var total = calcTotal(rows);
  var ok = window.confirm(
    "这是课程演示站点，不会真的下单。\n" +
      "应付金额 " +
      money(total.pay) +
      "，确认继续吗？"
  );

  if (ok) {
    saveCart([]);
    alert("下单成功（演示），请留意周三、五下午的自提通知。");
    location.reload();
  }
}

/* ---------- 启动 ---------- */
document.addEventListener("DOMContentLoaded", function () {
  renderCart();

  var list = document.getElementById("cartList");
  list.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-act]");
    if (!btn) return;

    var row = btn.closest(".cart-row");
    var id = row.getAttribute("data-id");
    var act = btn.getAttribute("data-act");

    if (act === "plus") changeCount(id, 1);
    if (act === "minus") changeCount(id, -1);
    if (act === "del") removeRow(id);
  });

  document.getElementById("clearBtn").addEventListener("click", function () {
    if (!getCart().length) return;
    if (window.confirm("确定清空购物车吗？")) {
      saveCart([]);
      renderCart();
      toast("购物车已清空");
    }
  });

  document.getElementById("checkoutBtn").addEventListener("click", checkout);
});
