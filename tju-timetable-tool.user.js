// ==UserScript==
// @name         同济大学个人课表查询
// @namespace    https://xlsabc.github.io/tju-timetable-tool/
// @version      1.0.0
// @description  在教务系统页面添加“个人课表”按钮，只读查询个人课表
// @homepageURL  https://xlsabc.github.io/tju-timetable-tool/
// @supportURL   https://github.com/XLSabc/tju-timetable-tool
// @match        https://1.tongji.edu.cn/*
// @grant        unsafeWindow
// @run-at       document-idle
// @noframes
// @downloadURL  https://xlsabc.github.io/tju-timetable-tool/tju-timetable-tool.user.js
// @updateURL    https://xlsabc.github.io/tju-timetable-tool/tju-timetable-tool.user.js
// ==/UserScript==

(function () {
  "use strict";

  var RUNTIME_URL = "https://xlsabc.github.io/tju-timetable-tool/timetable_bookmarklet.js";

  function pageWindow() {
    try {
      return (typeof unsafeWindow !== "undefined" && unsafeWindow) ? unsafeWindow : window;
    } catch (e) {
      return window;
    }
  }

  function openTimetable() {
    var w = pageWindow();
    w.__TJU_TIMETABLE_CFG__ = {
      calendarId: "123",
      termLabel: "2026-2027学年第2学期",
      studentCode: ""
    };
    var oldLoader = document.getElementById("tju-tt-loader");
    if (oldLoader) oldLoader.remove();
    var s = document.createElement("script");
    s.id = "tju-tt-loader";
    s.src = RUNTIME_URL + "?v=" + Date.now();
    s.onload = function () { s.remove(); };
    s.onerror = function () {
      s.remove();
      alert("加载课表脚本失败，请检查网络或稍后重试。");
    };
    (document.body || document.documentElement).appendChild(s);
  }

  function addButton() {
    if (!document.body || document.getElementById("tju-tt-launcher")) return;
    var b = document.createElement("button");
    b.id = "tju-tt-launcher";
    b.type = "button";
    b.textContent = "个人课表";
    b.title = "只读查询个人课表";
    b.style.cssText = "position:fixed;right:18px;bottom:24px;z-index:2147483646;height:42px;padding:0 16px;border:0;border-radius:999px;background:#0f766e;color:#fff;font:700 14px/42px \"Segoe UI\",\"Microsoft YaHei\",Arial,sans-serif;box-shadow:0 10px 28px rgba(15,118,110,.35);cursor:pointer;";
    b.addEventListener("click", openTimetable);
    document.body.appendChild(b);
  }

  if (document.body) {
    addButton();
  } else {
    window.addEventListener("DOMContentLoaded", addButton, { once: true });
  }
})();