/* ============================================================
   列表页脚本
   分类筛选、关键词搜索、排序三件事合在 render 里做：
   先按分类和关键词筛，再按当前排序规则排，最后拼成 HTML。
   ============================================================ */

var listState = {
  cat: "all",
  keyword: "",
  sort: "default"
};

function readQuery() {
  var params = new URLSearchParams(location.search);
  var cat = params.get("cat");
  var keyword = params.get("keyword");

  if (cat) listState.cat = cat;
  if (keyword) listState.keyword = keyword.trim();
}

// 当前筛选结果，供渲染和信息条共用
function filterProducts() {
  var result = [];
  var words = listState.keyword.toLowerCase();

  for (var i = 0; i < PRODUCTS.length; i++) {
    var item = PRODUCTS[i];

    if (listState.cat !== "all" && item.cat !== listState.cat) continue;
    if (words) {
      var text = (item.name + item.desc).toLowerCase();
      if (text.indexOf(words) === -1) continue;
    }
    result.push(item);
  }

  if (listState.sort === "priceAsc") {
    result.sort(function (a, b) {
      return a.price - b.price;
    });
  } else if (listState.sort === "priceDesc") {
    result.sort(function (a, b) {
      return b.price - a.price;
    });
  } else if (listState.sort === "sales") {
    result.sort(function (a, b) {
      return b.sales - a.sales;
    });
  } else {
    // 综合：销量高的往前排，销量一样时按 id
    result.sort(function (a, b) {
      return b.sales - a.sales || a.id - b.id;
    });
  }

  return result;
}

function renderList() {
  var list = filterProducts();
  var box = document.getElementById("listBox");
  var empty = document.getElementById("emptyBox");
  var info = document.getElementById("resultInfo");

  var html = "";
  for (var i = 0; i < list.length; i++) {
    html += productCardHtml(list[i]);
  }
  box.innerHTML = html;

  empty.hidden = list.length > 0;
  box.hidden = list.length === 0;

  // 顶部那行说明
  var text = "一共 " + list.length + " 件";
  if (listState.cat !== "all") {
    text += " · " + catName(listState.cat);
  }
  if (listState.keyword) {
    text += " · 关键词「" + listState.keyword + "」";
  }
  info.textContent = list.length ? text + "，慢慢看" : "没有结果";

  // 分类按钮的高亮
  var chips = document.querySelectorAll(".chip");
  for (var j = 0; j < chips.length; j++) {
    chips[j].classList.toggle(
      "on",
      chips[j].getAttribute("data-cat") === listState.cat
    );
  }

  // 关键词提示
  var keywordBox = document.getElementById("keywordBox");
  var keywordText = document.getElementById("keywordText");
  if (listState.keyword) {
    keywordBox.hidden = false;
    keywordText.textContent = listState.keyword;
  } else {
    keywordBox.hidden = true;
  }
}

function initList() {
  readQuery();

  var chips = document.querySelectorAll(".chip");
  for (var i = 0; i < chips.length; i++) {
    chips[i].addEventListener("click", function () {
      listState.cat = this.getAttribute("data-cat");
      renderList();
    });
  }

  var sortSel = document.getElementById("sortSel");
  if (sortSel) {
    sortSel.value = listState.sort;
    sortSel.addEventListener("change", function () {
      listState.sort = this.value;
      renderList();
    });
  }

  var clear = document.getElementById("clearKeyword");
  if (clear) {
    clear.addEventListener("click", function () {
      listState.keyword = "";
      // 地址栏上的 keyword 也去掉，刷新后不再带着它
      history.replaceState(null, "", "list.html?cat=" + listState.cat);
      renderList();
    });
  }

  renderList();
}

document.addEventListener("DOMContentLoaded", initList);
