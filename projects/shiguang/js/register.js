/* ============================================================
   注册脚本
   1. 省市联动
   2. 画布验证码（点一下换一张）
   3. 逐项本地校验，全部通过才写入 localStorage
   ============================================================ */

/* ---------- 省市数据 ---------- */
var CITY_DATA = {
  湖北省: ["武汉市", "宜昌市", "襄阳市", "荆州市"],
  湖南省: ["长沙市", "株洲市", "衡阳市", "湘潭市"],
  广东省: ["广州市", "深圳市", "东莞市", "佛山市"],
  浙江省: ["杭州市", "宁波市", "温州市", "绍兴市"],
  河南省: ["郑州市", "洛阳市", "开封市"]
};

/* ---------- 验证码 ---------- */
var captchaCode = "";
var captchaChars = "ABCDEFGHJKLMNPQRSTUVWXY3456789";

function drawCaptcha() {
  var canvas = document.getElementById("captchaCanvas");
  var ctx = canvas.getContext("2d");
  var w = canvas.width;
  var h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#f2eee6";
  ctx.fillRect(0, 0, w, h);

  // 几条干扰线
  for (var i = 0; i < 4; i++) {
    ctx.strokeStyle = i % 2 ? "rgba(47,93,80,0.35)" : "rgba(180,85,45,0.25)";
    ctx.beginPath();
    ctx.moveTo(Math.random() * w, Math.random() * h);
    ctx.lineTo(Math.random() * w, Math.random() * h);
    ctx.stroke();
  }

  // 四个字符，每个都稍微歪一点
  var code = "";
  for (var j = 0; j < 4; j++) {
    var ch = captchaChars.charAt(Math.floor(Math.random() * captchaChars.length));
    code += ch;

    ctx.save();
    ctx.translate(20 + j * 22, 26);
    ctx.rotate((Math.random() * 0.5 - 0.25) * Math.PI);
    ctx.font = "bold 22px Arial";
    ctx.textAlign = "center";
    ctx.fillStyle = j % 2 ? "#2f5d50" : "#8a4a2a";
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  }
  captchaCode = code;

  // 几个小圆点当噪点
  for (var k = 0; k < 20; k++) {
    ctx.fillStyle = "rgba(120,110,95,0.35)";
    ctx.beginPath();
    ctx.arc(Math.random() * w, Math.random() * h, 1, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* ---------- 省市联动 ---------- */
function initCity() {
  var province = document.getElementById("province");
  var city = document.getElementById("city");

  for (var name in CITY_DATA) {
    var opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    province.appendChild(opt);
  }

  province.addEventListener("change", function () {
    city.innerHTML = '<option value="">请选择城市</option>';

    var list = CITY_DATA[province.value];
    if (!list) return;

    for (var i = 0; i < list.length; i++) {
      var opt = document.createElement("option");
      opt.value = list[i];
      opt.textContent = list[i];
      city.appendChild(opt);
    }
  });
}

/* ---------- 单项检查 ---------- */
function errOf(id, errId, msg) {
  document.getElementById(errId).textContent = msg || "";
  document.getElementById(id).classList.toggle("bad", Boolean(msg));
  return !msg;
}

function checkUsername() {
  var value = document.getElementById("username").value.trim();

  if (!value) return errOf("username", "errUsername", "用户名不能为空");
  if (!/^[A-Za-z0-9_]{3,12}$/.test(value)) {
    return errOf("username", "errUsername", "用 3 - 12 位字母、数字或下划线");
  }

  var users = readStore(KEYS.users, []);
  for (var i = 0; i < users.length; i++) {
    if (users[i].username.toLowerCase() === value.toLowerCase()) {
      return errOf("username", "errUsername", "这个用户名已经有人用了");
    }
  }
  return errOf("username", "errUsername", "");
}

function checkPassword() {
  var value = document.getElementById("password").value;

  if (!value) return errOf("password", "errPassword", "密码不能为空");
  if (value.length < 6 || value.length > 16) {
    return errOf("password", "errPassword", "密码长度要在 6 - 16 位之间");
  }
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    return errOf("password", "errPassword", "密码里字母和数字都要有");
  }
  return errOf("password", "errPassword", "");
}

function checkRepeat() {
  var pwd = document.getElementById("password").value;
  var repeat = document.getElementById("repeat").value;

  if (!repeat) return errOf("repeat", "errRepeat", "请再输入一次密码");
  if (repeat !== pwd) return errOf("repeat", "errRepeat", "两次输入的密码不一样");
  return errOf("repeat", "errRepeat", "");
}

function checkMobile() {
  var value = document.getElementById("mobile").value.trim();

  if (!value) return errOf("mobile", "errMobile", "手机号不能为空");
  if (!/^1[3-9]\d{9}$/.test(value)) {
    return errOf("mobile", "errMobile", "手机号是 11 位数字，以 1 开头");
  }
  return errOf("mobile", "errMobile", "");
}

function checkEmail() {
  var value = document.getElementById("email").value.trim();
  if (!value) return errOf("email", "errEmail", "");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return errOf("email", "errEmail", "邮箱格式不太对");
  }
  return errOf("email", "errEmail", "");
}

function checkCity() {
  var province = document.getElementById("province").value;
  var city = document.getElementById("city").value;

  if (!province || !city) {
    document.getElementById("errCity").textContent = "省份和城市都要选";
    return false;
  }
  document.getElementById("errCity").textContent = "";
  return true;
}

function checkCaptcha() {
  var value = document.getElementById("captcha").value.trim();

  if (!value) return errOf("captcha", "errCaptcha", "验证码不能为空");
  if (value.toUpperCase() !== captchaCode) {
    drawCaptcha();
    return errOf("captcha", "errCaptcha", "验证码不对，已经换了一张");
  }
  return errOf("captcha", "errCaptcha", "");
}

function checkAgree() {
  var agree = document.getElementById("agree");
  var err = document.getElementById("errAgree");

  if (!agree.checked) {
    err.textContent = "要先勾选这一项才能注册";
    return false;
  }
  err.textContent = "";
  return true;
}

/* ---------- 提交 ---------- */
function initRegister() {
  initCity();
  drawCaptcha();

  document.getElementById("captchaCanvas").addEventListener("click", drawCaptcha);

  // 输入时先清掉旧提示，离开输入框再校验
  var fields = [
    ["username", "errUsername", checkUsername],
    ["password", "errPassword", checkPassword],
    ["repeat", "errRepeat", checkRepeat],
    ["mobile", "errMobile", checkMobile],
    ["email", "errEmail", checkEmail],
    ["captcha", "errCaptcha", checkCaptcha]
  ];

  for (var i = 0; i < fields.length; i++) {
    (function (item) {
      var input = document.getElementById(item[0]);
      input.addEventListener("input", function () {
        document.getElementById(item[1]).textContent = "";
        input.classList.remove("bad");
      });
      input.addEventListener("blur", function () {
        item[2]();
      });
    })(fields[i]);
  }

  var form = document.getElementById("registerForm");
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    // 每一项都要跑一遍，这样一次能把所有问题都显示出来
    var okUser = checkUsername();
    var okPwd = checkPassword();
    var okRepeat = checkRepeat();
    var okMobile = checkMobile();
    var okEmail = checkEmail();
    var okCity = checkCity();
    var okCode = checkCaptcha();
    var okAgree = checkAgree();

    if (!(okUser && okPwd && okRepeat && okMobile && okEmail && okCity && okCode && okAgree)) {
      toast("有几项还不对，按红字改一下");
      return;
    }

    var users = readStore(KEYS.users, []);
    users.push({
      username: document.getElementById("username").value.trim(),
      password: document.getElementById("password").value,
      mobile: document.getElementById("mobile").value.trim(),
      email: document.getElementById("email").value.trim(),
      sex: document.querySelector('input[name="sex"]:checked').value,
      birth: document.getElementById("birth").value,
      province: document.getElementById("province").value,
      city: document.getElementById("city").value
    });
    writeStore(KEYS.users, users);

    toast("注册成功，去登录吧");
    setTimeout(function () {
      location.href = "login.html?registered=1";
    }, 800);
  });
}

document.addEventListener("DOMContentLoaded", initRegister);
