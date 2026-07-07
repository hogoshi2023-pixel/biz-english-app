(function () {
  "use strict";

  var DATA = window.APP_DATA.courses;
  var state = { page: "home", level: "all", courseId: "mail", unitId: "mail-1" };

  /* ---------- 本地存储:进度 / 错题 / 打卡记录 ---------- */

  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  function getProgress() { return loadJSON("bea_progress", {}); }
  function isUnitDone(courseId, unitId) {
    var p = getProgress();
    return !!(p[courseId] && p[courseId][unitId]);
  }
  function markUnitDone(courseId, unitId) {
    var p = getProgress();
    if (!p[courseId]) p[courseId] = {};
    p[courseId][unitId] = true;
    saveJSON("bea_progress", p);
  }
  function courseDoneCount(course) {
    var p = getProgress();
    var done = p[course.id] || {};
    return course.units.filter(function (u) { return done[u.id]; }).length;
  }

  function getMistakes() { return loadJSON("bea_mistakes", []); }
  function addMistake(entry) {
    var list = getMistakes();
    var exists = list.some(function (m) { return m.unitId === entry.unitId && m.token === entry.token; });
    if (!exists) { list.push(entry); saveJSON("bea_mistakes", list); }
  }
  function removeMistake(unitId, token) {
    var list = getMistakes().filter(function (m) { return !(m.unitId === unitId && m.token === token); });
    saveJSON("bea_mistakes", list);
  }

  function recordVisitAndGetStreak() {
    var today = new Date().toISOString().slice(0, 10);
    var visits = loadJSON("bea_visits", []);
    if (visits.indexOf(today) === -1) { visits.push(today); saveJSON("bea_visits", visits); }
    visits.sort();
    var streak = 0;
    var cursor = new Date();
    for (var i = 0; i < 365; i++) {
      var dateStr = cursor.toISOString().slice(0, 10);
      if (visits.indexOf(dateStr) !== -1) { streak++; cursor.setDate(cursor.getDate() - 1); }
      else break;
    }
    return streak;
  }

  /* ---------- 工具函数 ---------- */

  var COLOR_MAP = {
    primary: { bg: "var(--primary-light)", text: "var(--primary-text)", strong: "var(--primary-mid)" },
    warn:    { bg: "var(--warn-bg)",   text: "var(--warn-text)",   strong: "var(--warn-text)" },
    danger:  { bg: "var(--danger-bg)", text: "var(--danger-text)", strong: "var(--danger-text)" },
    success: { bg: "var(--success-bg)",text: "var(--success-text)",strong: "var(--success-text)" }
  };

  function findCourse(id) { return DATA.find(function (c) { return c.id === id; }); }
  function findUnit(course, unitId) { return course.units.find(function (u) { return u.id === unitId; }); }
  function escapeHtml(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function buildBlankSentenceHtml(unit) {
    var sentence = unit.sentence;
    var html = escapeHtml(sentence);
    unit.blanks.forEach(function (b, i) {
      var re = new RegExp("\\b" + b.token + "\\b", "i");
      html = html.replace(re, '<input type="text" class="blank-input" data-token="' + b.token.toLowerCase() + '" id="blank-' + i + '" />');
    });
    return html;
  }

  /* ---------- 页面渲染 ---------- */

  function renderHome() {
    var streak = recordVisitAndGetStreak();
    var mail = findCourse("mail");
    var mailDone = courseDoneCount(mail);
    var nextUnit = mail.units.find(function (u) { return !isUnitDone("mail", u.id); }) || mail.units[mail.units.length - 1];
    var mistakeCount = getMistakes().length;

    var courseRows = DATA.slice(0, 2).map(function (c) {
      var done = courseDoneCount(c);
      var pct = Math.round(done / c.units.length * 100);
      var col = COLOR_MAP[c.color];
      return '<div class="course-row" data-id="' + c.id + '" style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;background:' + col.bg + ';cursor:pointer;">' +
        '<div style="width:28px;height:28px;border-radius:6px;background:' + col.strong + ';display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="fa-solid ' + c.icon + '" style="color:#fff;font-size:13px;"></i></div>' +
        '<div style="flex:1;"><p style="font-size:13px;font-weight:600;color:' + col.text + ';margin:0;">' + c.name + '</p>' +
        '<div class="progress-track" style="margin-top:5px;"><div class="progress-fill" style="background:' + col.strong + ';width:' + pct + '%;"></div></div></div>' +
        '<span style="font-size:11px;color:' + col.text + ';">' + pct + '%</span></div>';
    }).join("");

    return '<p style="font-size:12px;color:var(--text-secondary);margin:0 0 2px;">早上好</p>' +
    '<p style="font-size:18px;font-weight:600;margin:0 0 14px;">今天也来练一段吧</p>' +
    '<div style="background:var(--primary);border-radius:12px;padding:16px;margin-bottom:12px;color:#fff;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
      '<span style="font-size:13px;color:#B5D4F4;">连续学习</span>' +
      '<span style="font-size:13px;font-weight:600;"><i class="fa-solid fa-fire" style="color:#FAC775;margin-right:4px;"></i>' + streak + ' 天</span></div>' +
      '<p style="font-size:14px;line-height:1.6;margin:0 0 12px;">继续「' + mail.name + '」,还剩 ' + (mail.units.length - mailDone) + ' 个练习</p>' +
      '<button id="continueBtn" style="width:100%;background:#fff;color:var(--primary-text);border:none;padding:10px;font-size:14px;font-weight:600;">继续学习 <i class="fa-solid fa-arrow-right"></i></button></div>' +
    '<button id="reviewCard" class="card" style="width:100%;background:#fff;display:flex;align-items:center;gap:10px;margin-bottom:16px;text-align:left;">' +
      '<div style="width:32px;height:32px;border-radius:8px;background:var(--warn-bg);display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="fa-solid fa-rotate" style="color:var(--warn-text);"></i></div>' +
      '<div style="flex:1;"><p style="font-size:13px;font-weight:600;margin:0;">今日复习</p>' +
      '<p style="font-size:12px;color:var(--text-secondary);margin:0;">' + mistakeCount + ' 个待巩固表达</p></div>' +
      '<i class="fa-solid fa-chevron-right" style="color:var(--text-secondary);"></i></button>' +
    '<div style="display:flex;justify-content:space-between;margin-bottom:10px;">' +
      '<p style="font-size:14px;font-weight:600;margin:0;">我的课程</p>' +
      '<button id="seeAllBtn" style="background:none;border:none;font-size:12px;color:var(--text-secondary);">查看全部 <i class="fa-solid fa-chevron-right" style="font-size:10px;"></i></button></div>' +
    '<div style="display:flex;flex-direction:column;gap:8px;">' + courseRows + '</div>';
  }

  function renderCourses() {
    var filtered = DATA.filter(function (c) { return state.level === "all" || c.level === state.level; });
    var tabs = ["all", "入门", "进阶"].map(function (lv) {
      var active = state.level === lv;
      var label = lv === "all" ? "全部" : lv;
      return '<button class="filter-btn" data-level="' + lv + '" style="flex:1;padding:8px;font-size:13px;border-radius:8px;' +
        (active ? "background:var(--primary);color:#fff;border:none;" : "background:var(--bg);color:var(--text-primary);border:1px solid var(--border);") + '">' + label + '</button>';
    }).join("");

    var cards = filtered.map(function (c) {
      var done = courseDoneCount(c);
      var pct = Math.round(done / c.units.length * 100);
      var col = COLOR_MAP[c.color];
      var status = done === 0 ? "尚未开始" : (done === c.units.length ? "已全部完成" : "已完成 " + done + " 个");
      return '<div class="course-card card" data-id="' + c.id + '" style="display:flex;gap:12px;cursor:pointer;">' +
        '<div style="width:44px;height:44px;border-radius:10px;background:' + col.bg + ';display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="fa-solid ' + c.icon + '" style="font-size:19px;color:' + col.text + ';"></i></div>' +
        '<div style="flex:1;"><div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">' +
        '<p style="font-size:14px;font-weight:600;margin:0;">' + c.name + '</p>' +
        '<span class="tag" style="background:' + col.bg + ';color:' + col.text + ';">' + c.level + '</span></div>' +
        '<p style="font-size:12px;color:var(--text-secondary);margin:0 0 6px;">' + c.units.length + ' 个单元 · ' + status + '</p>' +
        '<div class="progress-track"><div class="progress-fill" style="background:' + col.strong + ';width:' + pct + '%;"></div></div></div></div>';
    }).join("");

    return '<p style="font-size:18px;font-weight:600;margin:0 0 14px;">课程</p>' +
      '<div style="display:flex;gap:8px;margin-bottom:16px;">' + tabs + '</div>' +
      '<div style="display:flex;flex-direction:column;gap:10px;">' + cards + '</div>';
  }

  function renderDetail() {
    var c = findCourse(state.courseId);
    var done = courseDoneCount(c);
    var pct = Math.round(done / c.units.length * 100);
    var col = COLOR_MAP[c.color];
    var firstUndone = false;

    var rows = c.units.map(function (u, i) {
      var isDone = isUnitDone(c.id, u.id);
      var isCurrent = !isDone && !firstUndone;
      if (isCurrent) firstUndone = true;
      var circleBg = isDone ? "var(--success-bg)" : (isCurrent ? col.strong : "var(--bg)");
      var iconColor = isDone ? "var(--success-text)" : (isCurrent ? "#fff" : "var(--text-secondary)");
      var icon = isDone ? "fa-check" : (isCurrent ? "fa-play" : "fa-lock");
      var rowBg = isCurrent ? col.bg : "transparent";
      var opacity = (!isDone && !isCurrent) ? "0.5" : "1";
      var clickable = isDone || isCurrent;
      var statusText = isDone ? " · 已完成" : (isCurrent ? " · 进行中" : "完成上一单元后解锁");
      return '<div class="unit-row" data-id="' + u.id + '" data-clickable="' + clickable + '" style="display:flex;align-items:center;gap:12px;padding:12px 4px;border-radius:10px;background:' + rowBg + ';opacity:' + opacity + ';' + (clickable ? "cursor:pointer;" : "") + '">' +
        '<div style="width:30px;height:30px;border-radius:50%;background:' + circleBg + ';display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="fa-solid ' + icon + '" style="font-size:13px;color:' + iconColor + ';"></i></div>' +
        '<div style="flex:1;"><p style="font-size:14px;font-weight:' + (isCurrent ? "600" : "400") + ';margin:0;">' + u.title + '</p>' +
        '<p style="font-size:12px;color:var(--text-secondary);margin:0;">' + (isDone || isCurrent ? u.skillTag + statusText : statusText) + '</p></div>' +
        (isCurrent ? '<i class="fa-solid fa-chevron-right" style="color:' + col.strong + ';"></i>' : "") + '</div>';
    }).join("");

    return '<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">' +
      '<button id="backToCourses" style="background:none;border:none;padding:4px;"><i class="fa-solid fa-chevron-left" style="color:var(--text-secondary);font-size:18px;"></i></button>' +
      '<p style="font-size:16px;font-weight:600;margin:0;">' + c.name + '</p></div>' +
      '<div style="display:flex;align-items:center;gap:10px;padding:12px 0 16px 38px;">' +
      '<span class="tag" style="background:' + col.bg + ';color:' + col.text + ';">' + c.level + '</span>' +
      '<span style="font-size:12px;color:var(--text-secondary);">' + c.units.length + ' 个单元 · 已完成 ' + done + ' 个</span></div>' +
      '<div class="progress-track" style="margin-bottom:20px;"><div class="progress-fill" style="background:' + col.strong + ';width:' + pct + '%;"></div></div>' +
      '<div style="display:flex;flex-direction:column;gap:2px;">' + rows + '</div>';
  }

  function renderPractice() {
    var c = findCourse(state.courseId);
    var u = findUnit(c, state.unitId);
    return '<div style="display:flex;align-items:center;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--border);margin-bottom:14px;">' +
      '<button id="backToDetail" style="background:none;border:none;padding:4px;"><i class="fa-solid fa-chevron-left" style="color:var(--text-secondary);font-size:18px;"></i></button>' +
      '<div><p style="font-weight:600;font-size:14px;margin:0;">' + u.title + '</p>' +
      '<p style="font-size:12px;margin:0;color:var(--text-secondary);">' + c.name + '</p></div></div>' +
    '<div style="background:var(--primary-light);border-radius:12px;border-top-left-radius:4px;padding:10px 14px;font-size:14px;line-height:1.6;color:var(--primary-text);margin-bottom:14px;">' + escapeHtml(u.dialogue) + '</div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      '<p style="font-size:13px;color:var(--text-secondary);margin:0 0 10px;">填空,并点右侧喇叭听一遍原句</p>' +
      '<p id="blankSentence" style="font-size:14px;line-height:2;margin:0 0 12px;">' + buildBlankSentenceHtml(u) + '</p>' +
      '<div style="display:flex;gap:8px;">' +
        '<button id="speakBtn" style="flex:1;background:var(--bg);border:1px solid var(--border);padding:9px;font-size:13px;"><i class="fa-solid fa-volume-high"></i> 听原句</button>' +
        '<button id="checkBtn" style="flex:1;background:var(--primary);color:#fff;border:none;padding:9px;font-size:13px;">检查答案</button>' +
      '</div>' +
      '<div id="feedback" style="margin-top:10px;font-size:13px;min-height:18px;"></div>' +
    '</div>' +
    '<div class="card">' +
      '<p style="font-size:13px;color:var(--text-secondary);margin:0 0 10px;"><i class="fa-solid fa-microphone"></i> 点击麦克风,完整跟读一遍</p>' +
      '<div style="display:flex;align-items:center;gap:10px;">' +
        '<button id="micBtn" class="mic-btn"><i class="fa-solid fa-microphone"></i></button>' +
        '<div id="micHint" style="flex:1;font-size:13px;color:var(--text-secondary);">点击开始跟读</div>' +
      '</div>' +
      '<div id="recogResult" style="margin-top:10px;font-size:13px;display:none;">' +
        '<p style="margin:0;color:var(--text-secondary);">你说的是:<span id="recogText" style="color:var(--text-primary);font-weight:600;"></span></p>' +
        '<p id="matchFeedback" style="margin:6px 0 0;"></p>' +
      '</div>' +
    '</div>' +
    '<div id="completeArea" style="margin-top:14px;display:' + (isUnitDone(c.id, u.id) ? "block" : "none") + ';">' +
      '<button id="doneBtn" style="width:100%;background:var(--success-text);color:#fff;border:none;padding:12px;font-size:14px;font-weight:600;">✓ 已完成,返回单元列表</button>' +
    '</div>';
  }

  function renderReview() {
    var mistakes = getMistakes();
    var list = mistakes.length === 0
      ? '<p style="font-size:13px;color:var(--text-secondary);">暂时没有待复习的内容,继续加油!</p>'
      : mistakes.map(function (m, i) {
          return '<div class="card mistake-item" data-idx="' + i + '" style="margin-bottom:10px;">' +
            '<p style="font-size:12px;color:var(--text-secondary);margin:0 0 6px;">' + escapeHtml(m.sentence) + '</p>' +
            '<div style="display:flex;gap:8px;align-items:center;">' +
            '<input type="text" class="review-input" data-token="' + m.token + '" data-unit="' + m.unitId + '" placeholder="填入正确的词" style="flex:1;" />' +
            '<button class="review-check" data-token="' + m.token + '" data-unit="' + m.unitId + '" style="background:var(--primary);color:#fff;border:none;padding:8px 12px;font-size:12px;">检查</button></div>' +
            '<p class="review-feedback" style="margin:6px 0 0;font-size:12px;"></p></div>';
        }).join("");

    return '<p style="font-size:18px;font-weight:600;margin:0 0 6px;">复习</p>' +
      '<p style="font-size:13px;color:var(--text-secondary);margin:0 0 14px;">练习中答错的词会自动出现在这里</p>' +
      list;
  }

  function renderProfile() {
    var streak = recordVisitAndGetStreak();
    var totalDone = DATA.reduce(function (sum, c) { return sum + courseDoneCount(c); }, 0);
    return '<p style="font-size:18px;font-weight:600;margin:0 0 14px;">我的</p>' +
    '<div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">' +
      '<div style="width:48px;height:48px;border-radius:50%;background:var(--primary-light);display:flex;align-items:center;justify-content:center;"><i class="fa-solid fa-user" style="font-size:20px;color:var(--primary-text);"></i></div>' +
      '<div><p style="font-size:15px;font-weight:600;margin:0;">同学</p><p style="font-size:12px;color:var(--text-secondary);margin:0;">连续学习 ' + streak + ' 天 · 完成 ' + totalDone + ' 个单元</p></div></div>' +
    '<div style="display:flex;flex-direction:column;gap:1px;border:1px solid var(--border);border-radius:12px;overflow:hidden;">' +
      ["学习数据", "语音设置", "通知提醒", "清空本地数据(测试用)", "关于"].map(function (item) {
        return '<button class="profile-item" data-item="' + item + '" style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:var(--bg);border:none;text-align:left;">' +
          '<span style="font-size:14px;">' + item + '</span><i class="fa-solid fa-chevron-right" style="color:var(--text-secondary);font-size:13px;"></i></button>';
      }).join("") + "</div>";
  }

  var PAGES = { home: renderHome, courses: renderCourses, detail: renderDetail, practice: renderPractice, review: renderReview, profile: renderProfile };
  var NAV = [
    { id: "home", icon: "fa-house", label: "首页" },
    { id: "courses", icon: "fa-book", label: "课程" },
    { id: "review", icon: "fa-rotate", label: "复习" },
    { id: "profile", icon: "fa-user", label: "我的" }
  ];

  function renderNav() {
    return NAV.map(function (item) {
      var active = state.page === item.id ||
        (item.id === "home" && state.page === "practice") ||
        (item.id === "courses" && state.page === "detail");
      var color = active ? "var(--primary-mid)" : "var(--text-secondary)";
      return '<button class="nav-btn" data-page="' + item.id + '" style="color:' + color + ';"><i class="fa-solid ' + item.icon + '" style="color:' + color + ';"></i>' + item.label + '</button>';
    }).join("");
  }

  function goPage(p) { state.page = p; draw(); }

  function draw() {
    document.getElementById("screen").innerHTML = PAGES[state.page]();
    document.getElementById("navbar").innerHTML = renderNav();
    document.getElementById("screen").scrollTop = 0;
    attachHandlers();
  }

  /* ---------- 事件绑定 ---------- */

  function attachHandlers() {
    document.querySelectorAll(".nav-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { goPage(btn.dataset.page); });
    });

    if (state.page === "home") {
      var cb = document.getElementById("continueBtn");
      if (cb) cb.addEventListener("click", function () {
        var mail = findCourse("mail");
        var next = mail.units.find(function (u) { return !isUnitDone("mail", u.id); }) || mail.units[0];
        state.courseId = "mail"; state.unitId = next.id; goPage("practice");
      });
      var rc = document.getElementById("reviewCard");
      if (rc) rc.addEventListener("click", function () { goPage("review"); });
      var sa = document.getElementById("seeAllBtn");
      if (sa) sa.addEventListener("click", function () { goPage("courses"); });
      document.querySelectorAll(".course-row").forEach(function (row) {
        row.addEventListener("click", function () { state.courseId = row.dataset.id; goPage("detail"); });
      });
    }

    if (state.page === "courses") {
      document.querySelectorAll(".filter-btn").forEach(function (btn) {
        btn.addEventListener("click", function () { state.level = btn.dataset.level; draw(); });
      });
      document.querySelectorAll(".course-card").forEach(function (card) {
        card.addEventListener("click", function () { state.courseId = card.dataset.id; goPage("detail"); });
      });
    }

    if (state.page === "detail") {
      var back = document.getElementById("backToCourses");
      if (back) back.addEventListener("click", function () { goPage("courses"); });
      document.querySelectorAll(".unit-row").forEach(function (row) {
        if (row.dataset.clickable === "true") {
          row.addEventListener("click", function () { state.unitId = row.dataset.id; goPage("practice"); });
        }
      });
    }

    if (state.page === "practice") attachPracticeHandlers();
    if (state.page === "review") attachReviewHandlers();

    if (state.page === "profile") {
      document.querySelectorAll(".profile-item").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (btn.dataset.item.indexOf("清空") !== -1) {
            if (confirm("确定清空所有本地学习数据吗?此操作不可恢复。")) {
              localStorage.removeItem("bea_progress");
              localStorage.removeItem("bea_mistakes");
              localStorage.removeItem("bea_visits");
              draw();
            }
          }
        });
      });
    }
  }

  function attachPracticeHandlers() {
    var c = findCourse(state.courseId);
    var u = findUnit(c, state.unitId);
    var target = u.sentence;

    var speakBtn = document.getElementById("speakBtn");
    if (speakBtn) speakBtn.addEventListener("click", function () { speak(target); });

    var checkBtn = document.getElementById("checkBtn");
    var feedback = document.getElementById("feedback");
    if (checkBtn) checkBtn.addEventListener("click", function () {
      var allCorrect = true;
      u.blanks.forEach(function (b, i) {
        var input = document.getElementById("blank-" + i);
        var val = input.value.trim().toLowerCase();
        var ok = val === b.token.toLowerCase();
        input.className = "blank-input " + (ok ? "correct" : "wrong");
        if (ok) removeMistake(u.id, b.token.toLowerCase());
        else { allCorrect = false; addMistake({ courseId: c.id, unitId: u.id, sentence: target, token: b.token.toLowerCase() }); }
      });
      if (allCorrect) {
        feedback.style.color = "var(--success-text)";
        feedback.textContent = "全对!这个单元完成啦。";
        markUnitDone(c.id, u.id);
        document.getElementById("completeArea").style.display = "block";
      } else {
        feedback.style.color = "var(--error)";
        feedback.textContent = "有几个空不太对,标红的地方再想想,已经加入复习列表。";
      }
    });

    var doneBtn = document.getElementById("doneBtn");
    if (doneBtn) doneBtn.addEventListener("click", function () { goPage("detail"); });

    var backBtn = document.getElementById("backToDetail");
    if (backBtn) backBtn.addEventListener("click", function () { goPage("detail"); });

    var micBtn = document.getElementById("micBtn");
    var micHint = document.getElementById("micHint");
    var recogResult = document.getElementById("recogResult");
    var recogText = document.getElementById("recogText");
    var matchFeedback = document.getElementById("matchFeedback");
    var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (Recognition && micBtn) {
      var recognizer = new Recognition();
      recognizer.lang = "en-US";
      recognizer.interimResults = false;
      var listening = false;

      recognizer.onstart = function () { listening = true; micHint.textContent = "正在听你说..."; micBtn.classList.add("listening"); };
      recognizer.onend = function () { listening = false; micHint.textContent = "点击开始跟读"; micBtn.classList.remove("listening"); };
      recognizer.onerror = function () { listening = false; micHint.textContent = "识别出错了,再试一次?"; micBtn.classList.remove("listening"); };
      recognizer.onresult = function (e) {
        var said = e.results[0][0].transcript;
        recogResult.style.display = "block";
        recogText.textContent = said;
        var ratio = wordMatchRatio(said, target);
        if (ratio > 0.8) { matchFeedback.style.color = "var(--success-text)"; matchFeedback.textContent = "发音和用词都很不错,继续保持!"; }
        else if (ratio > 0.5) { matchFeedback.style.color = "var(--warn-text)"; matchFeedback.textContent = "大致对了,再听一遍原句。"; }
        else { matchFeedback.style.color = "var(--error)"; matchFeedback.textContent = "差别有点大,点「听原句」再试一次。"; }
      };

      micBtn.addEventListener("click", function () {
        if (listening) { recognizer.stop(); }
        else {
          recogResult.style.display = "none";
          try { recognizer.start(); } catch (e) { micHint.textContent = "当前环境暂不支持麦克风"; }
        }
      });
    } else if (micHint) {
      micHint.textContent = "当前浏览器不支持语音识别,建议用 Chrome / Edge 打开";
      if (micBtn) { micBtn.disabled = true; micBtn.style.opacity = "0.5"; }
    }
  }

  function attachReviewHandlers() {
    document.querySelectorAll(".review-check").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".mistake-item");
        var input = item.querySelector(".review-input");
        var fb = item.querySelector(".review-feedback");
        var ok = input.value.trim().toLowerCase() === btn.dataset.token;
        if (ok) {
          fb.style.color = "var(--success-text)";
          fb.textContent = "答对了!已从复习列表移除。";
          removeMistake(btn.dataset.unit, btn.dataset.token);
          setTimeout(draw, 500);
        } else {
          fb.style.color = "var(--error)";
          fb.textContent = "还不对,再想想。";
        }
      });
    });
  }

  /* ---------- 语音相关 ---------- */

  function speak(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }

  function wordMatchRatio(said, target) {
    function norm(s) { return s.toLowerCase().replace(/[^a-z\s]/g, "").trim(); }
    var saidWords = norm(said).split(/\s+/);
    var targetWords = norm(target).split(/\s+/);
    var matched = 0;
    targetWords.forEach(function (w) { if (saidWords.indexOf(w) !== -1) matched++; });
    return matched / targetWords.length;
  }

  /* ---------- 启动 ---------- */

  draw();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
