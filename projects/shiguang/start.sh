#!/usr/bin/env bash
# 拾光小铺：本地起一个静态服务器再打开浏览器
cd "$(dirname "$0")" || exit 1
PORT=8123

if command -v python3 >/dev/null 2>&1; then
  echo "地址：http://localhost:$PORT/index.html"
  echo "按 Ctrl+C 停止服务。"
  if command -v xdg-open >/dev/null 2>&1; then
    (sleep 1; xdg-open "http://localhost:$PORT/index.html" >/dev/null 2>&1) &
  elif command -v open >/dev/null 2>&1; then
    (sleep 1; open "http://localhost:$PORT/index.html") &
  fi
  python3 -m http.server "$PORT"
else
  echo "没找到 python3，直接打开 index.html。"
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "./index.html"
  elif command -v open >/dev/null 2>&1; then
    open "./index.html"
  else
    echo "请手动打开 index.html"
  fi
fi
