// 个人课表查询书签运行时脚本
// 读取 window.__TJU_TIMETABLE_CFG__ 配置；由短书签或油猴脚本设置。
(function () {
  var CFG = window.__TJU_TIMETABLE_CFG__ || {};
  var HOST_ID = "tj-timetable-tool-overlay";
  var old = document.getElementById(HOST_ID);
  if (old) old.remove();

  if (location.hostname !== "1.tongji.edu.cn") {
    alert("请先登录同济大学教学管理信息系统（https://1.tongji.edu.cn），打开个人课表页面，再点击这个书签。");
    return;
  }

  var studentCode = CFG.studentCode || "";
  if (!studentCode) {
    try {
      var entries = performance.getEntriesByType("resource");
      for (var i = entries.length - 1; i >= 0; i--) {
        var m = /[?&]studentCode=([^&]+)/.exec(entries[i].name);
        if (m) {
          studentCode = decodeURIComponent(m[1]);
          break;
        }
      }
    } catch (e) {}
  }
  if (!studentCode) {
    studentCode = prompt("没有自动识别到 studentCode。\n请在个人课表页面再试一次，或粘贴加密后的 studentCode：", "");
  }
  studentCode = String(studentCode || "").trim();
  if (!studentCode) {
    alert("缺少 studentCode，已取消查询。");
    return;
  }

  var calendarId = String(CFG.calendarId || "123").trim() || "123";
  var termLabel = CFG.termLabel || ("calendarId=" + calendarId);
  var apiUrl = "/api/electionservice/reportManagement/findSchoolTimetab2?calendarId=" +
    encodeURIComponent(calendarId) + "&studentCode=" + encodeURIComponent(studentCode);

  var prevOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";

  var host = document.createElement("div");
  host.id = HOST_ID;
  host.style.cssText = "position:fixed;inset:0;z-index:2147483647;";
  document.documentElement.appendChild(host);
  var shadow = host.attachShadow({ mode: "open" });
  var closed = false;
  var state = { json: null, text: "", list: [], total: 0, term: termLabel };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function close() {
    if (closed) return;
    closed = true;
    document.removeEventListener("keydown", onKey, true);
    if (host.parentNode) host.parentNode.removeChild(host);
    document.body.style.overflow = prevOverflow;
  }

  function onKey(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  }
  document.addEventListener("keydown", onKey, true);

  var css = `
:host { all: initial; }
* { box-sizing: border-box; }
.backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, .62); display: flex; align-items: center; justify-content: center; padding: 20px; font-family: "Segoe UI", "Microsoft YaHei", Arial, sans-serif; color: #0f172a; }
.panel { width: min(1180px, 100%); max-height: 92vh; background: #eef2f7; border-radius: 18px; overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 30px 90px rgba(2, 6, 23, .42); }
header { background: linear-gradient(135deg, #0b5d4b, #0f766e); color: #fff; padding: 18px 24px; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex: none; }
h1 { margin: 0; font-size: 21px; font-weight: 700; letter-spacing: .02em; }
.sub { margin: 5px 0 0; font-size: 13px; color: rgba(255,255,255,.86); }
.x { appearance: none; border: 0; background: rgba(255,255,255,.16); color: #fff; width: 34px; height: 34px; border-radius: 10px; font-size: 22px; line-height: 1; cursor: pointer; flex: none; }
.x:hover { background: rgba(255,255,255,.28); }
.body { padding: 18px 24px 22px; overflow: auto; flex: 1; }
.meta { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.pill { background: #e0f2fe; color: #075985; border: 1px solid #bae6fd; padding: 5px 11px; border-radius: 999px; font-size: 12px; font-weight: 600; }
.toolbar { display: flex; flex-wrap: wrap; gap: 9px; align-items: center; margin-bottom: 12px; }
.search { flex: 1; min-width: 220px; border: 1px solid #cbd5e1; border-radius: 10px; background: #fff; color: #0f172a; padding: 9px 12px; font-size: 13px; outline: none; }
.search:focus { border-color: #0f766e; box-shadow: 0 0 0 3px rgba(15,118,110,.14); }
.btn { border: 1px solid #cbd5e1; background: #fff; color: #0f172a; padding: 9px 13px; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; }
.btn:hover { border-color: #94a3b8; background: #f8fafc; }
.btn.primary { background: #0f766e; border-color: #0f766e; color: #fff; }
.btn.primary:hover { background: #0d625d; }
.table-wrap { background: #fff; border: 1px solid #d9e2ec; border-radius: 14px; overflow: auto; }
table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
th { position: sticky; top: 0; z-index: 1; background: #f1f5f9; color: #475569; font-size: 11.5px; letter-spacing: .04em; text-align: left; padding: 10px 12px; white-space: nowrap; }
td { border-top: 1px solid #e2e8f0; padding: 11px 12px; vertical-align: top; line-height: 1.55; }
tbody tr:hover { background: #f8fafc; }
.course { font-weight: 700; color: #0f172a; }
.sm { color: #64748b; font-size: 12px; margin-top: 3px; }
.credit { display: inline-block; min-width: 36px; text-align: center; background: #dcfce7; color: #166534; border-radius: 7px; padding: 3px 7px; font-size: 12px; font-weight: 700; }
.slot { margin-bottom: 3px; color: #334155; }
.loading { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 46px 20px; color: #334155; text-align: center; }
.spinner { width: 30px; height: 30px; border: 3px solid #cbd5e1; border-top-color: #0f766e; border-radius: 50%; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.error { background: #fff; border: 1px solid #fecaca; border-radius: 14px; padding: 22px; color: #7f1d1d; }
.error h2 { margin: 0 0 8px; font-size: 17px; }
.error p { margin: 6px 0; font-size: 13px; line-height: 1.6; }
.foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; margin-top: 12px; color: #64748b; font-size: 12px; }
@media (max-width: 720px) {
  .backdrop { padding: 0; align-items: stretch; }
  .panel { max-height: 100vh; border-radius: 0; }
  header { padding: 16px; }
  .body { padding: 14px; }
  table { min-width: 760px; }
}
`;

  function shell(inner) {
    shadow.innerHTML = `<style>${css}</style><div class="backdrop"><section class="panel" role="dialog" aria-modal="true" aria-label="个人课表"><header><div><h1>个人课表</h1><p class="sub">${esc(state.term)}</p></div><button type="button" class="x" data-close="1" aria-label="关闭">×</button></header>${inner}</section></div>`;
  }

  function showLoading() {
    shell(`<div class="body"><div class="loading"><span class="spinner"></span><div>正在读取个人课表…</div><div class="sm">只读查询，不会修改教务数据</div></div></div>`);
  }

  function showError(message) {
    shell(`<div class="body"><div class="error"><h2>没有取到课表</h2><p>${esc(message)}</p><p class="sm">请确认：已登录同济大学教学管理信息系统；当前打开了个人课表页面；这个书签是在 https://1.tongji.edu.cn 页面里运行的。</p></div><div class="toolbar" style="margin-top:14px"><button type="button" class="btn" data-action="refresh">重试</button><button type="button" class="btn" data-close="1">关闭</button></div></div>`);
  }

  function showData() {
    var list = state.list;
    var rows = list.map(function (c) {
      var time = String(c.time || "未安排").replace(/\uFF0C/g, ",");
      var slots = time.split(/,\s*(?=星期)/).map(function (part) {
        return '<div class="slot">' + esc(part) + "</div>";
      }).join("");
      var meta = [];
      if (c.courseCode) meta.push(c.courseCode);
      if (c.className) meta.push(c.className);
      var haystack = [c.courseName, c.teacherName, c.courseCode, c.className, c.time].join(" ").toLowerCase();
      return '<tr data-search="' + esc(haystack) + '"><td><div class="course">' + esc(c.courseName || "未命名课程") + '</div><div class="sm">' + esc(meta.join(" · ")) + '</div></td><td><span class="credit">' + esc(c.credits != null ? c.credits : "-") + '</span></td><td>' + esc(c.teacherName || "—") + '</td><td>' + slots + '</td></tr>';
    }).join("");
    var now = new Date().toLocaleString("zh-CN", { hour12: false });
    var inner = '<div class="body">' +
      '<div class="meta"><span class="pill">' + list.length + " 门课程</span><span class=\"pill\">" + esc(state.total) + " 学分</span><span class=\"pill\">只读查询</span></div>" +
      '<div class="toolbar">' +
        '<input id="search" class="search" type="search" placeholder="搜索课程、教师、时间或地点…" autocomplete="off">' +
        '<button type="button" class="btn" data-action="refresh">刷新</button>' +
        '<button type="button" class="btn" data-action="copy">复制文本</button>' +
        '<button type="button" class="btn primary" data-action="csv">下载 CSV</button>' +
        '<button type="button" class="btn" data-action="json">下载 JSON</button>' +
      '</div>' +
      '<div class="table-wrap"><table><thead><tr><th>课程</th><th>学分</th><th>教师</th><th>时间与地点</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="foot"><span>数据来源：findSchoolTimetab2 · ' + esc(state.term) + '</span><span>查询时间：' + esc(now) + '</span></div>' +
    '</div>';
    shell(inner);
  }

  function fallbackCopy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    ta.style.top = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      done();
    } catch (e) {
      alert(text);
    }
    document.body.removeChild(ta);
  }

  function copyText(btn) {
    var lines = [termLabel + " 个人课表", state.list.length + " 门 / " + state.total + " 学分", ""];
    state.list.forEach(function (c, i) {
      lines.push((i + 1) + ". " + (c.courseName || "") + "（" + (c.credits != null ? c.credits : "") + " 学分） " + (c.teacherName || ""));
      lines.push("   " + (c.time || ""));
    });
    var text = lines.join("\n");
    function done() {
      if (!btn) return;
      var oldText = btn.textContent;
      btn.textContent = "已复制";
      setTimeout(function () { if (btn.isConnected) btn.textContent = oldText; }, 1500);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }

  function download(name, content, type) {
    var blob = new Blob([content], { type: type });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  function safeName(s) {
    return String(s).replace(/[\\/:*?"<>|]/g, "_").slice(0, 80);
  }

  function downloadCSV() {
    var rows = [["课程代码", "课程名称", "学分", "任课教师", "上课时间与地点", "教学班"]];
    state.list.forEach(function (c) {
      rows.push([c.courseCode || "", c.courseName || "", c.credits != null ? c.credits : "", c.teacherName || "", c.time || "", c.className || ""]);
    });
    var csv = "\uFEFF" + rows.map(function (row) {
      return row.map(function (cell) {
        return '"' + String(cell == null ? "" : cell).replace(/"/g, '""') + '"';
      }).join(",");
    }).join("\r\n");
    download(safeName(termLabel + "_个人课表") + ".csv", csv, "text/csv;charset=utf-8");
  }

  function downloadJSON() {
    var content = state.json ? JSON.stringify(state.json, null, 2) : state.text;
    download(safeName(termLabel + "_个人课表") + ".json", content, "application/json;charset=utf-8");
  }

  function load() {
    showLoading();
    var httpStatus = 0;
    fetch(apiUrl, { method: "GET", credentials: "include", cache: "no-store" })
      .then(function (r) { httpStatus = r.status; return r.text(); })
      .then(function (text) {
        state.text = text;
        var j;
        try {
          j = JSON.parse(text);
        } catch (e) {
          throw new Error("接口没有返回有效的 JSON，可能需要重新登录或接口地址有变化。");
        }
        state.json = j;
        if (!j || j.code !== 200) {
          if (httpStatus === 401 || httpStatus === 403) {
            throw new Error("登录状态已失效，请重新登录教务系统后再试。");
          }
          throw new Error((j && (j.msg || j.message)) || ("查询失败（code " + (j && j.code) + "）"));
        }
        var d = j.data;
        var list = Array.isArray(d) ? d : (d && Array.isArray(d.list) ? d.list : []);
        if (!list.length) {
          throw new Error((j.msg || "没有查到课程") + "（该学期可能尚未开放课表）");
        }
        state.list = list;
        if (d && !Array.isArray(d) && d.totalCredits != null) {
          state.total = d.totalCredits;
        } else {
          state.total = list.reduce(function (sum, c) { return sum + (parseFloat(c.credits) || 0); }, 0);
        }
        showData();
      })
      .catch(function (err) {
        showError(String(err && err.message || err));
      });
  }

  shadow.addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains("backdrop")) {
      close();
      return;
    }
    var el = t && t.closest ? t.closest("[data-close],[data-action]") : null;
    if (!el) return;
    if (el.hasAttribute("data-close")) {
      close();
      return;
    }
    var action = el.getAttribute("data-action");
    if (action === "refresh") load();
    else if (action === "copy") copyText(el);
    else if (action === "csv") downloadCSV();
    else if (action === "json") downloadJSON();
  });

  shadow.addEventListener("input", function (e) {
    var t = e.target;
    if (!t || t.id !== "search") return;
    var q = String(t.value || "").trim().toLowerCase();
    var trs = shadow.querySelectorAll("tbody tr");
    for (var k = 0; k < trs.length; k++) {
      var hay = trs[k].getAttribute("data-search") || "";
      trs[k].style.display = !q || hay.indexOf(q) >= 0 ? "" : "none";
    }
  });

  load();
})();