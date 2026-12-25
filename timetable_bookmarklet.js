// 个人课表查询书签运行时脚本
// 读取 window.__TJU_TIMETABLE_CFG__ 配置；由短书签或油猴脚本设置。
(function () {
  var CFG = window.__TJU_TIMETABLE_CFG__ || {};
  var SEMESTERS = [
    { id: "125", name: "2027-2028第2学期" },
    { id: "124", name: "2027-2028第1学期" },
    { id: "123", name: "2026-2027第2学期" },
    { id: "122", name: "2026-2027第1学期" },
    { id: "121", name: "2025-2026第2学期" },
    { id: "120", name: "2025-2026第1学期" },
    { id: "119", name: "2024-2025第2学期" },
    { id: "118", name: "2024-2025第1学期" },
    { id: "117", name: "2023-2024第2学期" },
    { id: "116", name: "2023-2024第1学期" },
    { id: "115", name: "2022-2023第2学期" },
    { id: "114", name: "2022-2023第1学期" },
    { id: "113", name: "2021-2022第2学期" },
    { id: "112", name: "2021-2022第1学期" },
    { id: "111", name: "2020-2021第2学期" },
    { id: "110", name: "2020-2021第1学期" },
    { id: "109", name: "2019-2020第2学期" },
    { id: "108", name: "2019-2020第1学期" },
    { id: "107", name: "2018-2019第2学期" },
    { id: "106", name: "2018-2019第1学期" },
    { id: "105", name: "2017-2018第2学期" },
    { id: "104", name: "2017-2018第1学期" },
    { id: "103", name: "2016-2017第2学期" },
    { id: "102", name: "2016-2017第1学期" },
    { id: "101", name: "2015-2016第2学期" },
    { id: "100", name: "2015-2016第1学期" },
    { id: "54", name: "2014-2015第2学期" },
    { id: "53", name: "2014-2015第1学期" },
    { id: "52", name: "2013-2014第2学期" },
    { id: "51", name: "2013-2014第1学期" },
    { id: "50", name: "2012-2013第2学期" },
    { id: "49", name: "2012-2013第1学期" },
    { id: "21", name: "2011-2012第2学期" },
    { id: "3", name: "2011-2012第1学期" },
    { id: "2", name: "2010-2011第2学期" },
    { id: "1", name: "2010-2011第1学期" },
    { id: "23", name: "2009-2010第2学期" },
    { id: "22", name: "2009-2010第1学期" },
    { id: "25", name: "2008-2009第2学期" },
    { id: "24", name: "2008-2009第1学期" },
    { id: "48", name: "2007-2008第2学期" },
    { id: "47", name: "2007-2008第1学期" },
    { id: "46", name: "2006-2007第2学期" },
    { id: "45", name: "2006-2007第1学期" },
    { id: "44", name: "2005-2006第2学期" },
    { id: "43", name: "2005-2006第1学期" },
    { id: "41", name: "2004-2005第2学期" },
    { id: "42", name: "2004-2005第1学期" },
    { id: "61", name: "2003-2004第2学期" },
    { id: "60", name: "2003-2004第1学期" },
    { id: "77", name: "2002-2003第2学期" },
    { id: "76", name: "2002-2003第1学期" },
    { id: "75", name: "2001-2002第2学期" },
    { id: "74", name: "2001-2002第1学期" },
    { id: "73", name: "2000-2001第2学期" },
    { id: "72", name: "2000-2001第1学期" },
    { id: "71", name: "1999-2000第2学期" },
    { id: "70", name: "1999-2000第1学期" },
    { id: "69", name: "1998-1999第2学期" },
    { id: "68", name: "1998-1999第1学期" },
    { id: "67", name: "1997-1998第2学期" },
    { id: "66", name: "1997-1998第1学期" },
    { id: "65", name: "1996-1997第2学期" },
    { id: "64", name: "1996-1997第1学期" },
    { id: "63", name: "1995-1996第2学期" },
    { id: "62", name: "1995-1996第1学期" }
  ];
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
  for (var si = 0; si < SEMESTERS.length; si++) {
    if (SEMESTERS[si].id === calendarId) {
      termLabel = SEMESTERS[si].name;
      break;
    }
  }
  function apiUrlFor() {
    return "/api/electionservice/reportManagement/findSchoolTimetab2?calendarId=" +
      encodeURIComponent(calendarId) + "&studentCode=" + encodeURIComponent(studentCode);
  }

  var prevOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";

  var host = document.createElement("div");
  host.id = HOST_ID;
  host.style.cssText = "position:fixed;inset:0;z-index:2147483647;";
  document.documentElement.appendChild(host);
  var shadow = host.attachShadow({ mode: "open" });
  var closed = false;
  var state = { json: null, text: "", list: [], total: 0, term: termLabel, view: "grid", week: 1, maxWeek: 16, maxPeriod: 13, parsed: [] };
  var loadSeq = 0;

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
.term-pick { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: rgba(255,255,255,.86); }
.term-select { max-width: 260px; border: 1px solid rgba(255,255,255,.28); border-radius: 7px; background: rgba(255,255,255,.14); color: #fff; padding: 2px 6px; font: inherit; font-size: 12px; }
.term-select option { color: #0f172a; background: #fff; }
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
.btn:disabled { opacity: .45; cursor: not-allowed; }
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
.view-tabs { display: inline-flex; background: #e2e8f0; border-radius: 9px; padding: 2px; gap: 2px; }
.view-tab { appearance: none; border: 0; background: transparent; color: #475569; padding: 6px 11px; border-radius: 7px; font: inherit; font-size: 12px; font-weight: 700; cursor: pointer; }
.view-tab.active { background: #fff; color: #0f766e; box-shadow: 0 1px 4px rgba(15, 23, 42, .08); }
.week-pick { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #334155; white-space: nowrap; }
.week-pick select { height: 32px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; color: #0f172a; padding: 0 8px; font: inherit; }
.grid-wrap { background: #fff; border: 1px solid #d9e2ec; border-radius: 14px; overflow: auto; }
.tt { width: 100%; min-width: 960px; border-collapse: collapse; table-layout: fixed; font-size: 12px; }
.tt th, .tt td { border: 1px solid #e2e8f0; padding: 6px; vertical-align: top; }
.tt thead th { background: #f1f5f9; color: #475569; text-align: center; font-size: 12px; }
.tt .period { width: 54px; background: #f8fafc; text-align: center; color: #94a3b8; font-weight: 600; }
.tt .tt-slot { height: 62px; background: #fff; }
.tt .tt-block { border-left: 3px solid #0f766e; background: #e6f4f1; border-radius: 7px; padding: 5px 6px; margin: 2px; box-sizing: border-box; min-height: 52px; }
.tt .tt-block + .tt-block { margin-top: 4px; }
.tt .tt-bname { font-weight: 700; color: #0b3b36; line-height: 1.35; font-size: 12px; margin-bottom: 3px; word-break: break-word; }
.tt .tt-bmeta { color: #475569; font-size: 11px; line-height: 1.4; word-break: break-word; }
.tt .c0 { background: #e6f4f1; border-left-color: #0f766e; }
.tt .c1 { background: #e0f2fe; border-left-color: #0284c7; }
.tt .c2 { background: #fef3c7; border-left-color: #d97706; }
.tt .c3 { background: #fce7f3; border-left-color: #db2777; }
.tt .c4 { background: #ede9fe; border-left-color: #7c3aed; }
.tt .c5 { background: #dcfce7; border-left-color: #16a34a; }
.tt .c6 { background: #ffedd5; border-left-color: #ea580c; }
.tt .c7 { background: #e2e8f0; border-left-color: #475569; }
@media (max-width: 720px) {
  .backdrop { padding: 0; align-items: stretch; }
  .panel { max-height: 100vh; border-radius: 0; }
  header { padding: 16px; }
  .body { padding: 14px; }
  table { min-width: 760px; }
}
`;

  function termSelectHtml() {
    var options = "";
    var found = false;
    for (var i = 0; i < SEMESTERS.length; i++) {
      var s = SEMESTERS[i];
      if (s.id === calendarId) found = true;
      options += '<option value="' + esc(s.id) + '"' + (s.id === calendarId ? " selected" : "") + ">" + esc(s.name) + "</option>";
    }
    if (!found) {
      options = '<option value="' + esc(calendarId) + '" selected>' + esc(termLabel) + "</option>" + options;
    }
    return options;
  }

  function shell(inner) {
    shadow.innerHTML = `<style>${css}</style><div class="backdrop"><section class="panel" role="dialog" aria-modal="true" aria-label="个人课表"><header><div><h1>个人课表</h1><p class="sub"><label class="term-pick">学期 <select class="term-select" id="termSelect" aria-label="选择学期">${termSelectHtml()}</select></label></p></div><button type="button" class="x" data-close="1" aria-label="关闭">×</button></header>${inner}</section></div>`;
  }

  function showLoading() {
    shell(`<div class="body"><div class="loading"><span class="spinner"></span><div>正在读取个人课表…</div><div class="sm">只读查询，不会修改教务数据</div></div></div>`);
  }

  function showError(message) {
    shell(`<div class="body"><div class="error"><h2>没有取到课表</h2><p>${esc(message)}</p><p class="sm">请确认：已登录同济大学教学管理信息系统；当前打开了个人课表页面；这个书签是在 https://1.tongji.edu.cn 页面里运行的。</p></div><div class="toolbar" style="margin-top:14px"><button type="button" class="btn" data-action="refresh">重试</button><button type="button" class="btn" data-close="1">关闭</button></div></div>`);
  }

  function parseWeeks(weekText) {
    if (!weekText) return null;
    var cleaned = String(weekText).replace(/\s+/g, "").replace(/^第/, "").replace(/周$/, "");
    var result = {};
    var parts = cleaned.split(",");
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      if (!part) continue;
      var m = /^(\d+)(?:-(\d+))?(单|双)?$/.exec(part);
      if (!m) continue;
      var start = parseInt(m[1], 10);
      var end = m[2] ? parseInt(m[2], 10) : start;
      var parity = m[3];
      for (var w = start; w <= end; w++) {
        if (parity === "单" && w % 2 === 0) continue;
        if (parity === "双" && w % 2 === 1) continue;
        result[w] = true;
      }
    }
    return result;
  }

  function parseTimeSlots(timeText) {
    var text = String(timeText || "").replace(/\uFF0C/g, ",");
    var out = [];
    var re = /星期([一二三四五六日天])\s*(\d+)(?:\s*-\s*(\d+))?\s*节(?:\[([^\]]*)\])?([^,]*?)(?=(?:,\s*星期)|$)/g;
    var dayMap = { "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "日": 7, "天": 7 };
    var m;
    while ((m = re.exec(text)) !== null) {
      var start = parseInt(m[2], 10);
      var end = m[3] ? parseInt(m[3], 10) : start;
      out.push({
        day: dayMap[m[1]] || 0,
        start: start,
        end: Math.max(start, end),
        weeks: parseWeeks(m[4] || ""),
        room: (m[5] || "").trim()
      });
    }
    return out;
  }

  function shortTeacher(name) {
    var names = String(name || "").split(/[,，]/).filter(Boolean);
    if (!names.length) return "";
    return names.length > 1 ? names[0] + "等" : names[0];
  }

  function buildGridRowsHtml(week) {
    var byDay = [[], [], [], [], [], [], []];
    state.parsed.forEach(function (entry) {
      entry.slots.forEach(function (slot) {
        if (slot.day < 1 || slot.day > 7) return;
        if (slot.weeks && !slot.weeks[week]) return;
        byDay[slot.day - 1].push({ start: slot.start, end: slot.end, entry: entry, room: slot.room });
      });
    });
    for (var d = 0; d < 7; d++) {
      byDay[d].sort(function (a, b) { return a.start - b.start || a.end - b.end; });
      var merged = [];
      byDay[d].forEach(function (blk) {
        var last = merged[merged.length - 1];
        if (last && blk.start <= last.end) {
          last.end = Math.max(last.end, blk.end);
          last.items.push(blk);
        } else {
          merged.push({ start: blk.start, end: blk.end, items: [blk] });
        }
      });
      byDay[d] = merged;
    }
    var indexByDay = [0, 0, 0, 0, 0, 0, 0];
    var activeUntil = [0, 0, 0, 0, 0, 0, 0];
    var html = "";
    for (var period = 1; period <= state.maxPeriod; period++) {
      html += "<tr>";
      html += '<td class="period">第' + period + "节</td>";
      for (var day = 0; day < 7; day++) {
        if (period <= activeUntil[day]) continue;
        var blocks = byDay[day];
        var idx = indexByDay[day];
        var blk = blocks[idx];
        if (blk && blk.start === period) {
          var rowspan = blk.end - blk.start + 1;
          var content = "";
          blk.items.forEach(function (item) {
            var c = item.entry.course;
            var title = [c.courseName || "", c.teacherName || "", item.room || ""].filter(Boolean).join(" · ");
            var meta = [];
            if (item.room) meta.push(item.room);
            if (c.teacherName) meta.push(shortTeacher(c.teacherName));
            content += '<div class="tt-block c' + item.entry.color + '" title="' + esc(title) + '">' +
              '<div class="tt-bname">' + esc(c.courseName || "未命名课程") + '</div>' +
              (meta.length ? '<div class="tt-bmeta">' + esc(meta.join(" · ")) + '</div>' : '') +
            '</div>';
          });
          html += '<td class="tt-slot" rowspan="' + rowspan + '">' + content + "</td>";
          indexByDay[day] = idx + 1;
          activeUntil[day] = blk.end;
        } else {
          html += '<td class="tt-slot"></td>';
        }
      }
      html += "</tr>";
    }
    return html;
  }

  function viewTabsHtml() {
    return '<div class="view-tabs">' +
      '<button type="button" class="view-tab' + (state.view === "grid" ? " active" : "") + '" data-action="view" data-view="grid">周课表</button>' +
      '<button type="button" class="view-tab' + (state.view === "list" ? " active" : "") + '" data-action="view" data-view="list">课程列表</button>' +
    '</div>';
  }

  function weekSelectHtml() {
    var options = "";
    for (var w = 1; w <= state.maxWeek; w++) {
      options += '<option value="' + w + '"' + (w === state.week ? " selected" : "") + ">第" + w + "周</option>";
    }
    return '<label class="week-pick">周次 <select id="weekSelect">' + options + '</select></label>';
  }

  function showData() {
    var list = state.list;
    var isGrid = state.view === "grid";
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
    var toolbar = '<div class="toolbar">' + viewTabsHtml() +
      (isGrid ? ('<button type="button" class="btn" data-action="prev-week"' + (state.week <= 1 ? ' disabled' : '') + '>上一周</button>' + weekSelectHtml() + '<button type="button" class="btn" data-action="next-week"' + (state.week >= state.maxWeek ? ' disabled' : '') + '>下一周</button>') : '<input id="search" class="search" type="search" placeholder="搜索课程、教师、时间或地点…" autocomplete="off">') +
      '<button type="button" class="btn" data-action="refresh">刷新</button>' +
      '<button type="button" class="btn" data-action="copy">复制文本</button>' +
      '<button type="button" class="btn primary" data-action="csv">下载 CSV</button>' +
      '<button type="button" class="btn" data-action="json">下载 JSON</button>' +
    '</div>';
    var content;
    if (isGrid) {
      content = '<div class="grid-wrap"><table class="tt"><thead><tr><th class="period">节次</th><th>周一</th><th>周二</th><th>周三</th><th>周四</th><th>周五</th><th>周六</th><th>周日</th></tr></thead><tbody>' + buildGridRowsHtml(state.week) + '</tbody></table></div>';
    } else {
      content = '<div class="table-wrap"><table><thead><tr><th>课程</th><th>学分</th><th>教师</th><th>时间与地点</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    }
    var meta = '<div class="meta"><span class="pill">' + list.length + ' 门课程</span><span class="pill">' + esc(state.total) + ' 学分</span>' +
      (isGrid ? '<span class="pill">第 ' + state.week + ' 周</span>' : '') + '<span class="pill">只读查询</span></div>';
    var inner = '<div class="body">' + meta + toolbar + content +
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
    var seq = ++loadSeq;
    var httpStatus = 0;
    fetch(apiUrlFor(), { method: "GET", credentials: "include", cache: "no-store" })
      .then(function (r) { httpStatus = r.status; return r.text(); })
      .then(function (text) {
        if (seq !== loadSeq) return;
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
        state.parsed = list.map(function (course, idx) {
          return { course: course, color: idx % 8, slots: parseTimeSlots(course.time) };
        });
        state.maxWeek = 16;
        state.maxPeriod = 13;
        state.parsed.forEach(function (entry) {
          entry.slots.forEach(function (slot) {
            if (slot.end > state.maxPeriod) state.maxPeriod = slot.end;
            if (slot.weeks) {
              Object.keys(slot.weeks).forEach(function (key) {
                var n = parseInt(key, 10);
                if (n > state.maxWeek) state.maxWeek = n;
              });
            }
          });
        });
        if (state.week > state.maxWeek) state.week = state.maxWeek;
        showData();
      })
      .catch(function (err) {
        if (seq !== loadSeq) return;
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
    if (action === "view") {
      var view = el.getAttribute("data-view");
      if (view === "grid" || view === "list") {
        state.view = view;
        showData();
      }
    }
    else if (action === "prev-week") {
      if (state.week > 1) { state.week -= 1; showData(); }
    }
    else if (action === "next-week") {
      if (state.week < state.maxWeek) { state.week += 1; showData(); }
    }
    else if (action === "refresh") load();
    else if (action === "copy") copyText(el);
    else if (action === "csv") downloadCSV();
    else if (action === "json") downloadJSON();
  });

  shadow.addEventListener("change", function (e) {
    var t = e.target;
    if (!t) return;
    if (t.id === "weekSelect") {
      var w = parseInt(t.value, 10);
      if (w > 0) {
        state.week = Math.min(w, state.maxWeek);
        showData();
      }
      return;
    }
    if (t.id === "termSelect") {
      if (t.value === calendarId) return;
      var opt = t.options[t.selectedIndex];
      calendarId = t.value;
      termLabel = opt ? opt.textContent : calendarId;
      state.term = termLabel;
      state.week = 1;
      load();
    }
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