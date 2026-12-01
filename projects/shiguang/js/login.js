/* ============================================================
   登录脚本
   只在本机做非空校验和账号比对，账号数据来自 localStorage。
   ============================================================ */

function setErr(inputId, errId, msg) {
  var input = document.getElementById(inputId);
  var err = document.getElementById(errId);

  err.textContent = msg || "";
  if (input) {
    input.classList.toggle("bad", Boolean(msg));
  }
}

// 登录时允许用用户名，也允许用注册时填的手机号
function findUser(users, account) {
  var key = account.toLowerCase();

  for (var i = 0; i < users.length; i++) {
    if (users[i].username.toLowerCase() === key) return users[i];
    if (users[i].mobile === account) return users[i];
  }
  return null;
}

function initLogin() {
  var form = document.getElementById("loginForm");
  var username = document.getElementById("username");
  var password = document.getElementById("password");
  var remember = document.getElementById("remember");

  // 从注册页跳过来时提示一下
  if (new URLSearchParams(location.search).get("registered") === "1") {
    toast("注册成功，可以登录了");
  }

  // 记住过的用户名
  var saved = localStorage.getItem(KEYS.remember);
  if (saved) {
    username.value = saved;
    remember.checked = true;
  }

  username.addEventListener("input", function () {
    setErr("username", "errUsername", "");
  });

  password.addEventListener("input", function () {
    setErr("password", "errPassword", "");
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var account = username.value.trim();
    var pwd = password.value;
    var pass = true;

    if (!account) {
      setErr("username", "errUsername", "用户名不能为空");
      pass = false;
    }
    if (!pwd) {
      setErr("password", "errPassword", "密码不能为空");
      pass = false;
    }
    if (!pass) return;

    var users = readStore(KEYS.users, []);
    if (!users.length) {
      setErr("username", "errUsername", "本机还没有注册过账号，先去注册一个");
      return;
    }

    var user = findUser(users, account);
    if (!user) {
      setErr("username", "errUsername", "这个用户名没有注册过");
      return;
    }

    if (user.password !== pwd) {
      setErr("password", "errPassword", "密码不对，再试一次");
      return;
    }

    // 登录状态单独存一份，页头读它来显示用户名
    writeStore(KEYS.user, {
      name: user.username,
      mobile: user.mobile,
      loginAt: new Date().toLocaleString()
    });

    if (remember.checked) {
      localStorage.setItem(KEYS.remember, user.username);
    } else {
      localStorage.removeItem(KEYS.remember);
    }

    toast("登录成功，正在返回首页");
    setTimeout(function () {
      location.href = "index.html";
    }, 700);
  });
}

document.addEventListener("DOMContentLoaded", initLogin);
