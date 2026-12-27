// ============================================================================
// AIO 2026 Study Hub — Interactive Application Engine
// ============================================================================

(() => {
  "use strict";

  const STORAGE_KEYS = {
    theme: "aio-color-scheme",
    notes: "aio-study-notes-v1",
    codeNotes: "aio-code-notes-v1",
    customQA: "aio-custom-qa-v1",
    knownTerms: "aio-known-terms-v1",
    quizAnswers: "aio-quiz-answers-v1",
    quizBest: "aio-quiz-best-v1",
    ptDrillsSolved: "aio-pt-drills-v1",
    ptQuizAnswers: "aio-pt-quiz-v1"
  };

  const state = {
    view: "lesson", // "lesson" | "glossary" | "pytorch" | "notes"
    courseId: window.AIO_DEFAULT_COURSE || "module5",
    lessonId: window.AIO_DEFAULT_LESSON || "m5-mlp-to-cnn",
    tab: "lecture", // "lecture" | "math" | "glossary" | "code" | "deepqa" | "quiz"
    ptTab: "drills", // "cheatsheet" | "drills" | "quiz"
    ptDrillCat: "all",
    ptQuizFilter: "all",
    fcIndex: 0,
    fcFlipped: false,
    fcOnlyUnknown: false,
    showCodeComments: true,
    quizFilter: "all", // "all" | "official" | "extra" | "wrong"
    selectedText: "",
    notes: loadJSON(STORAGE_KEYS.notes, []),
    codeNotes: loadJSON(STORAGE_KEYS.codeNotes, {}),
    customQA: loadJSON(STORAGE_KEYS.customQA, {}),
    knownTerms: new Set(loadJSON(STORAGE_KEYS.knownTerms, [])),
    quizAnswers: loadJSON(STORAGE_KEYS.quizAnswers, {}),
    quizBest: loadJSON(STORAGE_KEYS.quizBest, {}),
    ptDrillsSolved: new Set(loadJSON(STORAGE_KEYS.ptDrillsSolved, [])),
    ptQuizAnswers: loadJSON(STORAGE_KEYS.ptQuizAnswers, {}),
    voices: [],
    selectedVoiceURI: ""
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Formats inline English text with bilingual annotations like:
   * term ("nghĩa tiếng Việt") -> highlighted cleanly, while preserving KaTeX ($...$).
   */
  function formatBilingualHtml(text) {
    const safe = escapeHtml(text);
    // Bold **...**
    const withBold = safe.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    // Inline code `...`
    const withCode = withBold.replace(/`([^`]+)`/g, "<code>$1</code>");
    // Highlight ("Vietnamese meaning") right after technical terms
    return withCode.replace(/\(&quot;([^&]+?)&quot;\)/g, '<span class="bi-vi">("$1")</span>');
  }

  // --------------------------------------------------------------------------
  // Toast notifications
  // --------------------------------------------------------------------------
  let toastTimer = null;
  function showToast(msg) {
    const box = document.getElementById("toastBox");
    if (!box) return;
    box.textContent = msg;
    box.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove("show"), 2600);
  }

  // --------------------------------------------------------------------------
  // Color Scheme Toggle (Two-state divergence model per modern-web-guidance)
  // --------------------------------------------------------------------------
  const darkMedia = window.matchMedia("(prefers-color-scheme: dark)");

  function getSystemScheme() {
    return darkMedia.matches ? "dark" : "light";
  }

  function applyStoredScheme() {
    let stored = null;
    try {
      stored = localStorage.getItem(STORAGE_KEYS.theme);
    } catch (_) {}
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.content = stored === "dark" || stored === "light" ? stored : "light dark";
    }
  }

  function toggleColorScheme() {
    let stored = null;
    try {
      stored = localStorage.getItem(STORAGE_KEYS.theme);
    } catch (_) {}
    const currentRendered = stored === "dark" || stored === "light" ? stored : getSystemScheme();
    const target = currentRendered === "dark" ? "light" : "dark";
    const system = getSystemScheme();

    try {
      if (target === system) {
        localStorage.removeItem(STORAGE_KEYS.theme);
      } else {
        localStorage.setItem(STORAGE_KEYS.theme, target);
      }
    } catch (_) {}

    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.content = target === system ? "light dark" : target;
    }
    showToast(target === system ? `Theme: System (${system})` : `Theme pinned: ${target}`);
  }

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEYS.theme) applyStoredScheme();
  });

  // --------------------------------------------------------------------------
  // Native <dialog> light-dismiss fallback (for browsers without closedby)
  // --------------------------------------------------------------------------
  function attachDialogLightDismissFallback(dialog) {
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  }

  // --------------------------------------------------------------------------
  // Web Speech API (English pronunciation for AI/ML terms)
  // --------------------------------------------------------------------------
  function loadEnglishVoices() {
    if (!("speechSynthesis" in window)) return;
    const all = window.speechSynthesis.getVoices();
    const enVoices = all.filter((v) => /^en[-_]/i.test(v.lang));
    state.voices = enVoices;
    const sel = document.getElementById("voiceSelect");
    if (!sel) return;
    const prev = state.selectedVoiceURI;
    sel.innerHTML = `<option value="">🔊 Voice: Default EN</option>` +
      enVoices
        .map((v) => `<option value="${escapeHtml(v.voiceURI)}">🔊 ${escapeHtml(v.name)} (${escapeHtml(v.lang)})</option>`)
        .join("");
    if (prev && enVoices.some((v) => v.voiceURI === prev)) {
      sel.value = prev;
    }
  }

  function speakEn(text) {
    if (!("speechSynthesis" in window)) {
      showToast("Speech synthesis is not supported in this browser.");
      return;
    }
    const cleaned = String(text || "").replace(/\(".*?"\)/g, "").trim();
    if (!cleaned) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(cleaned);
    utter.lang = "en-US";
    utter.rate = 0.96;
    if (state.selectedVoiceURI) {
      const match = state.voices.find((v) => v.voiceURI === state.selectedVoiceURI);
      if (match) utter.voice = match;
    }
    window.speechSynthesis.speak(utter);
  }

  // --------------------------------------------------------------------------
  // Math (KaTeX) & Code (Highlight.js) post-render enhancement
  // --------------------------------------------------------------------------
  function enhanceRenderedContent(rootEl) {
    if (!rootEl) return;
    if (typeof window.renderMathInElement === "function") {
      try {
        window.renderMathInElement(rootEl, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false }
          ],
          throwOnError: false
        });
      } catch (err) {
        console.warn("KaTeX render warning:", err);
      }
    }
    if (window.hljs) {
      rootEl.querySelectorAll("pre code").forEach((block) => {
        try {
          window.hljs.highlightElement(block);
        } catch (_) {}
      });
    }
  }

  // --------------------------------------------------------------------------
  // Course & Lesson Helpers + URL Hash Sync
  // --------------------------------------------------------------------------
  function getCourse(id = state.courseId) {
    return window.AIO_COURSES[id];
  }

  function getCurrentLesson() {
    const course = getCourse();
    return course && course.lessons ? course.lessons[state.lessonId] : null;
  }

  function getAllReadyLessons() {
    const list = [];
    Object.values(window.AIO_COURSES).forEach((course) => {
      Object.values(course.lessons || {}).forEach((lesson) => {
        list.push({ course, lesson });
      });
    });
    return list;
  }

  function syncURL() {
    const params = new URLSearchParams();
    params.set("view", state.view);
    if (state.view === "lesson") {
      params.set("c", state.courseId);
      params.set("l", state.lessonId);
      params.set("t", state.tab);
    } else if (state.view === "pytorch") {
      params.set("pt", state.ptTab);
    }
    const nextHash = "#" + params.toString();
    if (window.location.hash !== nextHash) {
      history.replaceState(null, "", nextHash);
    }
  }

  function initFromURL() {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const params = new URLSearchParams(hash);
    const v = params.get("view");
    const c = params.get("c");
    const l = params.get("l");
    const t = params.get("t");
    const pt = params.get("pt");

    if (c && window.AIO_COURSES[c]) state.courseId = c;
    const course = getCourse();
    if (l && course && course.lessons[l]) state.lessonId = l;
    if (t && ["lecture", "math", "glossary", "code", "deepqa", "quiz"].includes(t)) {
      state.tab = t;
    }
    if (pt && ["cheatsheet", "drills", "quiz"].includes(pt)) {
      state.ptTab = pt;
    }
    if (v && ["lesson", "glossary", "pytorch", "notes"].includes(v)) {
      state.view = v;
    }
  }

  // --------------------------------------------------------------------------
  // Navigation Rendering
  // --------------------------------------------------------------------------
  function updateNotesBadge() {
    const el = document.getElementById("notesBadge");
    const codeNoteCount = Object.values(state.codeNotes || {}).filter((v) => v && v.text && v.text.trim()).length;
    if (el) el.textContent = String(state.notes.length + codeNoteCount);
  }

  function renderCourseTabs() {
    const container = document.getElementById("courseTabsContainer");
    if (!container) return;
    container.innerHTML = Object.values(window.AIO_COURSES)
      .map((course) => {
        const readyCount = Object.keys(course.lessons || {}).length;
        const totalCount = course.roadmap.length;
        const active = state.view === "lesson" && state.courseId === course.id;
        return `
          <button type="button" class="btn-pill ${active ? "active" : ""}" data-course-id="${escapeHtml(course.id)}">
            <span>${escapeHtml(course.code)}</span>
            <span class="pill-count">${readyCount}/${totalCount}</span>
          </button>
        `;
      })
      .join("");

    container.querySelectorAll("[data-course-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.getAttribute("data-course-id");
        selectCourse(cid);
      });
    });

    document.getElementById("btnNavPyTorch")?.classList.toggle("active", state.view === "pytorch");
    document.getElementById("btnNavAllGlossary")?.classList.toggle("active", state.view === "glossary");
    document.getElementById("btnNavNotes")?.classList.toggle("active", state.view === "notes");
  }

  function renderLessonTabs() {
    const container = document.getElementById("lessonTabsContainer");
    const course = getCourse();
    if (!container || !course) return;

    container.innerHTML = course.roadmap
      .map((item) => {
        const isReady = item.status === "ready" && Boolean(course.lessons[item.id]);
        const isActive = state.view === "lesson" && state.lessonId === item.id;
        const icon = isReady ? "✅" : "⏳";
        const dateTag = item.date ? `${item.date} · ` : "";
        return `
          <button
            type="button"
            class="btn-pill ${isActive ? "active" : ""} ${isReady ? "" : "is-planned"}"
            data-lesson-id="${escapeHtml(item.id)}"
            data-ready="${isReady ? "1" : "0"}"
          >
            <span>${icon}</span>
            <span>${escapeHtml(dateTag + item.title)}</span>
          </button>
        `;
      })
      .join("");

    container.querySelectorAll("[data-lesson-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lid = btn.getAttribute("data-lesson-id");
        const isReady = btn.getAttribute("data-ready") === "1";
        if (!isReady) {
          showToast("Planned lesson — ask Antigravity to ingest its Pre-class, Slide & Quiz PDFs!");
          return;
        }
        state.view = "lesson";
        state.lessonId = lid;
        state.fcIndex = 0;
        state.fcFlipped = false;
        renderAll();
        btn.scrollIntoView({ block: "nearest", inline: "nearest" });
      });
    });
  }

  function selectCourse(courseId) {
    const course = window.AIO_COURSES[courseId];
    if (!course) return;
    const readyIds = Object.keys(course.lessons || {});
    if (readyIds.length === 0) {
      state.courseId = courseId;
      renderCourseTabs();
      renderLessonTabs();
      showToast(`${course.code} has ${course.roadmap.length} planned lessons ready to ingest.`);
      return;
    }
    state.view = "lesson";
    state.courseId = courseId;
    if (!course.lessons[state.lessonId]) {
      state.lessonId = readyIds[0];
    }
    state.fcIndex = 0;
    state.fcFlipped = false;
    renderAll();
  }

  // --------------------------------------------------------------------------
  // Lesson Hero & Tabs
  // --------------------------------------------------------------------------
  function renderHero(lesson, course) {
    document.getElementById("heroBadge").textContent = `${course.code} · ${lesson.moduleLabel || course.name}`;
    document.getElementById("heroDate").textContent = lesson.date ? `Session ${lesson.date}` : "";
    document.getElementById("heroTitleEn").textContent = lesson.title;
    document.getElementById("heroTitleVi").textContent = lesson.subtitleVi ? `("${lesson.subtitleVi}")` : "";
    document.getElementById("heroSummary").innerHTML = formatBilingualHtml(lesson.summary);

    const sourcesEl = document.getElementById("heroSources");
    sourcesEl.innerHTML = (lesson.sources || [])
      .map((s) => `<span class="source-chip">📄 ${escapeHtml(s)}</span>`)
      .join("");

    // Progress stats
    const totalTerms = (lesson.glossary || []).length;
    const knownCount = (lesson.glossary || []).filter((g) => state.knownTerms.has(`${lesson.id}::${g.term}`)).length;
    const totalQuiz = (lesson.quizzes || []).length;
    const lessonAnswers = state.quizAnswers[lesson.id] || {};
    let correctNow = 0;
    let answeredNow = 0;
    (lesson.quizzes || []).forEach((q) => {
      if (lessonAnswers[q.id] !== undefined) {
        answeredNow++;
        if (lessonAnswers[q.id] === q.answer) correctNow++;
      }
    });

    document.getElementById("heroStats").innerHTML = `
      <span class="stat-badge">🗂️ Flashcards Mastered: ${knownCount} / ${totalTerms}</span>
      <span class="stat-badge">📝 Quiz Progress: ${correctNow} / ${totalQuiz} correct (${answeredNow} answered)</span>
      <span class="stat-badge">💻 PyTorch Snippets: ${(lesson.codeExamples || []).length}</span>
    `;
  }

  function updateSidebarSelection() {
    const tabs = Array.from(document.querySelectorAll("#sidebarNav [role='tab']"));
    tabs.forEach((tab) => {
      const active = tab.getAttribute("data-tab") === state.tab;
      tab.setAttribute("aria-selected", active ? "true" : "false");
      tab.toggleAttribute("focusgroupstart", active);
    });
    const panel = document.getElementById("lessonContentPanel");
    if (panel) {
      panel.setAttribute("aria-labelledby", `tab-${state.tab}`);
    }
  }

  function renderLessonTabContent(lesson) {
    const panel = document.getElementById("lessonContentPanel");
    if (!panel || !lesson) return;

    if (state.tab === "lecture") renderLectureTab(panel, lesson);
    else if (state.tab === "math") renderMathTab(panel, lesson);
    else if (state.tab === "glossary") renderGlossaryTab(panel, lesson);
    else if (state.tab === "code") renderCodeTab(panel, lesson);
    else if (state.tab === "deepqa") renderDeepQATab(panel, lesson);
    else if (state.tab === "quiz") renderQuizTab(panel, lesson);

    enhanceRenderedContent(panel);
  }

  // --------------------------------------------------------------------------
  // Tab 1: Core Lecture
  // --------------------------------------------------------------------------
  function renderResponsiveTable(table, idx) {
    const capId = `tbl-cap-${idx}-${Math.random().toString(36).slice(2, 7)}`;
    const headers = table.headers || [];
    const rowsHtml = (table.rows || [])
      .map((row) => {
        const cells = row
          .map((cell, cIdx) => {
            if (cIdx === 0) {
              return `<th scope="row">${formatBilingualHtml(cell)}</th>`;
            }
            return `<td data-label="${escapeHtml(headers[cIdx] || "")}">${formatBilingualHtml(cell)}</td>`;
          })
          .join("");
        return `<tr>${cells}</tr>`;
      })
      .join("");

    return `
      <div tabindex="0" role="region" aria-labelledby="${capId}" class="table-wrapper">
        <table class="data-table">
          <caption id="${capId}">${escapeHtml(table.caption || "Comparison Table")}</caption>
          <thead>
            <tr>${headers.map((h) => `<th scope="col">${escapeHtml(h)}</th>`).join("")}</tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  function renderLectureTab(panel, lesson) {
    const sectionsHtml = (lesson.lectureSections || [])
      .map((sec, sIdx) => {
        const blocksHtml = (sec.blocks || [])
          .map((b) => {
            if (b.type === "p") {
              return `<p>${formatBilingualHtml(b.text)}</p>`;
            }
            if (b.type === "h3") {
              return `<h3>${formatBilingualHtml(b.text)}</h3>`;
            }
            if (b.type === "list") {
              const tag = b.ordered ? "ol" : "ul";
              return `<${tag}>${b.items.map((it) => `<li>${formatBilingualHtml(it)}</li>`).join("")}</${tag}>`;
            }
            if (b.type === "callout") {
              return `
                <div class="callout ${escapeHtml(b.variant || "")}">
                  ${b.title ? `<div class="callout-title">${formatBilingualHtml(b.title)}</div>` : ""}
                  <div>${formatBilingualHtml(b.text)}</div>
                </div>
              `;
            }
            if (b.type === "formula") {
              return `
                <div class="formula-box">
                  ${b.label ? `<div class="formula-label">${escapeHtml(b.label)}</div>` : ""}
                  <div>${b.latex}</div>
                  ${b.note ? `<p style="margin-top:8px;margin-bottom:0;font-size:0.88rem;color:var(--muted);">${formatBilingualHtml(b.note)}</p>` : ""}
                </div>
              `;
            }
            if (b.type === "pipeline") {
              const nodes = b.steps
                .map((st, i) => {
                  const arrow = i < b.steps.length - 1 ? `<span class="pipe-arrow" aria-hidden="true">→</span>` : "";
                  return `
                    <div class="pipe-node ${escapeHtml(st.kind || "fe")}">
                      <div class="pipe-stage">${escapeHtml(st.stage)}</div>
                      <div class="pipe-title">${escapeHtml(st.title)}</div>
                      <div class="pipe-shape">${escapeHtml(st.shape || "")}</div>
                    </div>
                    ${arrow}
                  `;
                })
                .join("");
              return `<div class="pipeline-flow" aria-label="CNN Architecture Flow">${nodes}</div>`;
            }
            if (b.type === "svg") {
              return `
                <figure class="svg-diagram-box">
                  ${b.svg}
                  ${b.caption ? `<figcaption>${formatBilingualHtml(b.caption)}</figcaption>` : ""}
                </figure>
              `;
            }
            if (b.type === "optimizer-playground") {
              return `
                <div class="opt-playground" data-opt-playground="1">
                  <div class="opt-pg-header">
                    <div>
                      <strong style="font-size:0.96rem;">🎮 Interactive 2D Loss Ravine Playground</strong>
                      <div style="font-size:0.82rem;color:var(--muted);">Surface: $L(x, y) = 0.06x^2 + 1.2y^2$ (20× steeper vertically than horizontally) · Start $(-4.2, 2.2)$ → Minimum $(0, 0)$</div>
                    </div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button type="button" class="btn-primary opt-btn-animate" style="padding:6px 12px;font-size:0.82rem;">▶ Animate</button>
                      <button type="button" class="btn-secondary opt-btn-reset" style="padding:6px 12px;font-size:0.82rem;">🔄 Reset</button>
                    </div>
                  </div>
                  <div class="opt-pg-legend">
                    <label class="opt-chip"><input type="checkbox" class="opt-chk" value="sgd" checked /><span class="opt-swatch" style="background:#f87171;"></span>SGD</label>
                    <label class="opt-chip"><input type="checkbox" class="opt-chk" value="momentum" checked /><span class="opt-swatch" style="background:#fbbf24;"></span>SGD + Momentum (β=0.85)</label>
                    <label class="opt-chip"><input type="checkbox" class="opt-chk" value="adagrad" checked /><span class="opt-swatch" style="background:#c084fc;"></span>AdaGrad</label>
                    <label class="opt-chip"><input type="checkbox" class="opt-chk" value="rmsprop" checked /><span class="opt-swatch" style="background:#38bdf8;"></span>RMSProp (β=0.9)</label>
                    <label class="opt-chip"><input type="checkbox" class="opt-chk" value="adam" checked /><span class="opt-swatch" style="background:#34d399;"></span>Adam (β₁=0.9, β₂=0.999)</label>
                  </div>
                  <div class="opt-pg-controls">
                    <label>Learning Rate η = <span class="opt-lr-val">0.35</span>
                      <input type="range" class="opt-lr-slider" min="0.05" max="0.70" step="0.05" value="0.35" />
                    </label>
                    <label>Steps = <span class="opt-steps-val">35</span>
                      <input type="range" class="opt-steps-slider" min="5" max="70" step="5" value="35" />
                    </label>
                  </div>
                  <div class="opt-canvas-wrap">
                    <canvas class="opt-canvas" width="760" height="340"></canvas>
                  </div>
                  <div class="opt-metrics"></div>
                </div>
              `;
            }
            if (b.type === "table") {
              return renderResponsiveTable(b, sIdx);
            }
            return "";
          })
          .join("");

        return `
          <article class="section-card">
            <h2>${escapeHtml(sec.icon || "📘")} ${formatBilingualHtml(sec.title)}</h2>
            ${blocksHtml}
          </article>
        `;
      })
      .join("");

    panel.innerHTML = sectionsHtml;
    panel.querySelectorAll("[data-opt-playground='1']").forEach(initOptimizerPlayground);
  }

  function initOptimizerPlayground(root) {
    const canvas = root.querySelector(".opt-canvas");
    const ctx = canvas?.getContext("2d");
    const lrSlider = root.querySelector(".opt-lr-slider");
    const stepsSlider = root.querySelector(".opt-steps-slider");
    const lrLabel = root.querySelector(".opt-lr-val");
    const stepsLabel = root.querySelector(".opt-steps-val");
    const metricsEl = root.querySelector(".opt-metrics");
    if (!canvas || !ctx) return;

    const OPT_META = {
      sgd: { name: "SGD", color: "#f87171" },
      momentum: { name: "Momentum", color: "#fbbf24" },
      adagrad: { name: "AdaGrad", color: "#c084fc" },
      rmsprop: { name: "RMSProp", color: "#38bdf8" },
      adam: { name: "Adam", color: "#34d399" }
    };

    const lossFn = (x, y) => 0.06 * x * x + 1.2 * y * y;
    const gradFn = (x, y) => [0.12 * x, 2.4 * y];

    function simulate(kind, lr, steps) {
      let x = -4.2, y = 2.2;
      const pts = [[x, y]];
      let vx = 0, vy = 0, sx = 0, sy = 0, mx = 0, my = 0;
      const eps = 1e-8;
      for (let t = 1; t <= steps; t++) {
        const [gx, gy] = gradFn(x, y);
        if (kind === "sgd") {
          x -= lr * gx;
          y -= lr * gy;
        } else if (kind === "momentum") {
          vx = 0.85 * vx + gx;
          vy = 0.85 * vy + gy;
          x -= lr * 0.45 * vx;
          y -= lr * 0.45 * vy;
        } else if (kind === "adagrad") {
          sx += gx * gx;
          sy += gy * gy;
          x -= (lr * 2.2 * gx) / (Math.sqrt(sx) + eps);
          y -= (lr * 2.2 * gy) / (Math.sqrt(sy) + eps);
        } else if (kind === "rmsprop") {
          sx = 0.9 * sx + 0.1 * gx * gx;
          sy = 0.9 * sy + 0.1 * gy * gy;
          x -= (lr * 0.55 * gx) / (Math.sqrt(sx) + eps);
          y -= (lr * 0.55 * gy) / (Math.sqrt(sy) + eps);
        } else if (kind === "adam") {
          mx = 0.9 * mx + 0.1 * gx;
          my = 0.9 * my + 0.1 * gy;
          sx = 0.999 * sx + 0.001 * gx * gx;
          sy = 0.999 * sy + 0.001 * gy * gy;
          const mhx = mx / (1 - Math.pow(0.9, t));
          const mhy = my / (1 - Math.pow(0.9, t));
          const vhx = sx / (1 - Math.pow(0.999, t));
          const vhy = sy / (1 - Math.pow(0.999, t));
          x -= (lr * 0.8 * mhx) / (Math.sqrt(vhx) + eps);
          y -= (lr * 0.8 * mhy) / (Math.sqrt(vhy) + eps);
        }
        if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 12 || Math.abs(y) > 12) {
          pts.push([Math.max(-5, Math.min(5, x || 0)), Math.max(-3, Math.min(3, y || 0))]);
          break;
        }
        pts.push([x, y]);
      }
      return pts;
    }

    const toPx = (x, y) => [((x + 5) / 10) * canvas.width, ((3 - y) / 6) * canvas.height];

    function drawFrame(maxStep) {
      const lr = Number(lrSlider.value);
      const totalSteps = Number(stepsSlider.value);
      lrLabel.textContent = lr.toFixed(2);
      stepsLabel.textContent = String(totalSteps);

      ctx.fillStyle = "#0b1120";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw elliptical loss contours L(x,y) = c
      const levels = [0.05, 0.2, 0.5, 1.0, 2.0, 3.5, 5.5, 8.0];
      levels.forEach((c) => {
        const rx = (Math.sqrt(c / 0.06) / 10) * canvas.width;
        const ry = (Math.sqrt(c / 1.2) / 6) * canvas.height;
        const [cx, cy] = toPx(0, 0);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Axes
      ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.moveTo(canvas.width / 2, 0);
      ctx.lineTo(canvas.width / 2, canvas.height);
      ctx.stroke();

      // Minimum marker ★ (0, 0)
      const [mx, my] = toPx(0, 0);
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "bold 12px ui-monospace, monospace";
      ctx.fillText("★ Min (0,0)", mx + 8, my - 6);

      // Start marker
      const [sx0, sy0] = toPx(-4.2, 2.2);
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.arc(sx0, sy0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText("Start (-4.2, 2.2)", sx0 + 8, sy0 - 4);

      const enabled = Array.from(root.querySelectorAll(".opt-chk:checked")).map((c) => c.value);
      const metricCards = [];

      enabled.forEach((kind) => {
        const pts = simulate(kind, lr, totalSteps);
        const slice = pts.slice(0, Math.min(pts.length, maxStep + 1));
        const meta = OPT_META[kind];
        ctx.strokeStyle = meta.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        slice.forEach(([px, py], i) => {
          const [cx, cy] = toPx(px, py);
          if (i === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        });
        ctx.stroke();

        // Dots on each step + end point
        slice.forEach(([px, py], i) => {
          const [cx, cy] = toPx(px, py);
          ctx.fillStyle = meta.color;
          ctx.beginPath();
          ctx.arc(cx, cy, i === slice.length - 1 ? 4.5 : 2, 0, Math.PI * 2);
          ctx.fill();
        });

        const [ex, ey] = slice[slice.length - 1];
        const finalLoss = lossFn(ex, ey);
        metricCards.push(`
          <div class="opt-metric-card">
            <div class="opt-metric-name"><span class="opt-swatch" style="background:${meta.color};"></span>${meta.name}</div>
            <div class="opt-metric-val">Loss: <strong>${finalLoss.toFixed(4)}</strong></div>
            <div class="opt-metric-val">(${ex.toFixed(2)}, ${ey.toFixed(2)})</div>
          </div>
        `);
      });

      if (metricsEl) metricsEl.innerHTML = metricCards.join("");
    }

    let animTimer = null;
    let rafId = null;
    const stopAnim = () => {
      clearTimeout(animTimer);
      cancelAnimationFrame(rafId);
    };
    const animateRun = () => {
      stopAnim();
      const total = Number(stepsSlider.value);
      let step = 0;
      const tick = () => {
        drawFrame(step);
        if (step < total) {
          step++;
          animTimer = setTimeout(() => {
            rafId = requestAnimationFrame(tick);
          }, 45);
        }
      };
      tick();
    };

    root.querySelector(".opt-btn-animate")?.addEventListener("click", animateRun);
    root.querySelector(".opt-btn-reset")?.addEventListener("click", () => {
      stopAnim();
      lrSlider.value = "0.35";
      stepsSlider.value = "35";
      drawFrame(35);
    });
    lrSlider.addEventListener("input", () => drawFrame(Number(stepsSlider.value)));
    stepsSlider.addEventListener("input", () => drawFrame(Number(stepsSlider.value)));
    root.querySelectorAll(".opt-chk").forEach((c) => c.addEventListener("change", () => drawFrame(Number(stepsSlider.value))));

    drawFrame(Number(stepsSlider.value));
  }

  // --------------------------------------------------------------------------
  // Tab 2: Math & Formulas
  // --------------------------------------------------------------------------
  function renderMathTab(panel, lesson) {
    const formulasHtml = (lesson.formulas || [])
      .map(
        (f) => `
      <article class="section-card">
        <h2>📐 ${formatBilingualHtml(f.title)}</h2>
        <div class="formula-box">
          <div class="formula-label">${escapeHtml(f.category || "Formula")}</div>
          <div>${f.latex}</div>
        </div>
        ${f.intuition ? `<p>${formatBilingualHtml(f.intuition)}</p>` : ""}
        ${
          f.symbols && f.symbols.length
            ? `<h3>Symbol Definitions</h3>
               <ul>${f.symbols.map((s) => `<li>${formatBilingualHtml(s)}</li>`).join("")}</ul>`
            : ""
        }
        ${
          f.workedExample
            ? `<div class="callout success">
                 <div class="callout-title">🧮 Worked Example: ${formatBilingualHtml(f.workedExample.title)}</div>
                 <div>${f.workedExample.steps.map((st) => `<p style="margin-bottom:6px;">${formatBilingualHtml(st)}</p>`).join("")}</div>
               </div>`
            : ""
        }
      </article>
    `
      )
      .join("");

    panel.innerHTML = formulasHtml || `<div class="section-card"><p>No formulas added for this lesson yet.</p></div>`;
  }

  // --------------------------------------------------------------------------
  // Tab 3: Glossary & 3D Flashcards
  // --------------------------------------------------------------------------
  function renderGlossaryTab(panel, lesson) {
    const allTerms = lesson.glossary || [];
    const deck = state.fcOnlyUnknown
      ? allTerms.filter((g) => !state.knownTerms.has(`${lesson.id}::${g.term}`))
      : allTerms;

    if (state.fcIndex >= deck.length) state.fcIndex = 0;
    const current = deck[state.fcIndex];
    const isKnown = current ? state.knownTerms.has(`${lesson.id}::${current.term}`) : false;

    const flashcardSection = current
      ? `
      <section class="section-card">
        <div class="fc-toolbar">
          <h2 style="margin:0;">🗂️ Interactive 3D Flashcards (${state.fcIndex + 1} / ${deck.length})</h2>
          <label class="radio-chip" style="font-size:0.86rem;font-weight:700;">
            <input type="checkbox" id="chkUnknownOnly" ${state.fcOnlyUnknown ? "checked" : ""} />
            Unmastered only
          </label>
        </div>

        <div class="fc-stage">
          <div class="fc-card ${state.fcFlipped ? "flipped" : ""}" id="fcCard" tabindex="0" role="button" aria-label="Flip flashcard">
            <div class="fc-face fc-front">
              <div class="fc-tag">${escapeHtml(current.category || "Core Term")}</div>
              <div class="fc-term">${escapeHtml(current.term)}</div>
              <button type="button" class="btn-sm" id="btnFcSpeak" style="margin-bottom:10px;">🔊 Pronounce</button>
              <div class="fc-hint">Click card (or press Space) to reveal Vietnamese meaning &amp; intuition</div>
            </div>
            <div class="fc-face fc-back">
              <div class="fc-tag">${escapeHtml(current.term)}</div>
              <div class="fc-vi">"${escapeHtml(current.vi)}"</div>
              <div class="fc-def">${formatBilingualHtml(current.definition)}</div>
              ${current.example ? `<div class="fc-example"><strong>Example:</strong> ${formatBilingualHtml(current.example)}</div>` : ""}
            </div>
          </div>
        </div>

        <div class="fc-controls">
          <button type="button" class="btn-secondary" id="btnFcPrev">← Previous</button>
          <button type="button" class="btn-secondary" id="btnFcFlip">🔄 Flip Card</button>
          <button type="button" class="${isKnown ? "btn-primary" : "btn-secondary"}" id="btnFcKnown">
            ${isKnown ? "✅ Mastered" : "☐ Mark Mastered"}
          </button>
          <button type="button" class="btn-secondary" id="btnFcNext">Next →</button>
        </div>
      </section>
    `
      : `
      <section class="section-card">
        <div class="fc-toolbar">
          <h2 style="margin:0;">🎉 All terms in this lesson are mastered!</h2>
          <button type="button" class="btn-secondary" id="btnShowAllFc">Show All Terms</button>
        </div>
      </section>
    `;

    const tableRows = allTerms
      .map((g) => {
        const known = state.knownTerms.has(`${lesson.id}::${g.term}`);
        return `
          <tr>
            <th scope="row">
              <strong>${escapeHtml(g.term)}</strong>
              <button type="button" class="btn-sm speak-term-btn" data-speak="${escapeHtml(g.term)}" style="margin-left:6px;" title="Pronounce">🔊</button>
            </th>
            <td data-label="Vietnamese"><span class="bi-vi">"${escapeHtml(g.vi)}"</span></td>
            <td data-label="Explanation">${formatBilingualHtml(g.definition)}</td>
            <td data-label="Status">
              <button type="button" class="btn-sm toggle-known-btn" data-term="${escapeHtml(g.term)}">
                ${known ? "✅ Known" : "☐ Learn"}
              </button>
            </td>
          </tr>
        `;
      })
      .join("");

    panel.innerHTML = `
      ${flashcardSection}
      <section class="section-card">
        <h2>📖 Lesson Bilingual Glossary (${allTerms.length} terms)</h2>
        <div tabindex="0" role="region" aria-labelledby="glossaryTableCap" class="table-wrapper">
          <table class="data-table">
            <caption id="glossaryTableCap">English Technical Terms &amp; Vietnamese Equivalents</caption>
            <thead>
              <tr>
                <th scope="col">English Term</th>
                <th scope="col">Vietnamese ("Thuật ngữ")</th>
                <th scope="col">Explanation</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>${tableRows}</tbody>
          </table>
        </div>
      </section>
    `;

    // Wire flashcard events
    const fcCard = document.getElementById("fcCard");
    if (fcCard) {
      fcCard.addEventListener("click", (e) => {
        if (e.target.closest("#btnFcSpeak")) return;
        state.fcFlipped = !state.fcFlipped;
        fcCard.classList.toggle("flipped", state.fcFlipped);
      });
      fcCard.addEventListener("keydown", (e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          state.fcFlipped = !state.fcFlipped;
          fcCard.classList.toggle("flipped", state.fcFlipped);
        }
      });
    }

    document.getElementById("btnFcSpeak")?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (current) speakEn(current.term);
    });

    document.getElementById("btnFcFlip")?.addEventListener("click", () => {
      state.fcFlipped = !state.fcFlipped;
      document.getElementById("fcCard")?.classList.toggle("flipped", state.fcFlipped);
    });

    document.getElementById("btnFcPrev")?.addEventListener("click", () => {
      state.fcIndex = (state.fcIndex - 1 + deck.length) % deck.length;
      state.fcFlipped = false;
      renderLessonTabContent(lesson);
    });

    document.getElementById("btnFcNext")?.addEventListener("click", () => {
      state.fcIndex = (state.fcIndex + 1) % deck.length;
      state.fcFlipped = false;
      renderLessonTabContent(lesson);
    });

    document.getElementById("btnFcKnown")?.addEventListener("click", () => {
      if (!current) return;
      toggleKnownTerm(lesson.id, current.term);
      renderHero(lesson, getCourse());
      renderLessonTabContent(lesson);
    });

    document.getElementById("chkUnknownOnly")?.addEventListener("change", (e) => {
      state.fcOnlyUnknown = e.target.checked;
      state.fcIndex = 0;
      state.fcFlipped = false;
      renderLessonTabContent(lesson);
    });

    document.getElementById("btnShowAllFc")?.addEventListener("click", () => {
      state.fcOnlyUnknown = false;
      state.fcIndex = 0;
      renderLessonTabContent(lesson);
    });

    panel.querySelectorAll(".speak-term-btn").forEach((btn) => {
      btn.addEventListener("click", () => speakEn(btn.getAttribute("data-speak")));
    });

    panel.querySelectorAll(".toggle-known-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleKnownTerm(lesson.id, btn.getAttribute("data-term"));
        renderHero(lesson, getCourse());
        renderLessonTabContent(lesson);
      });
    });
  }

  function toggleKnownTerm(lessonId, term) {
    const key = `${lessonId}::${term}`;
    if (state.knownTerms.has(key)) state.knownTerms.delete(key);
    else state.knownTerms.add(key);
    saveJSON(STORAGE_KEYS.knownTerms, Array.from(state.knownTerms));
  }

  // --------------------------------------------------------------------------
  // Tab 4: Code & PyTorch (Inline # Comments Toggle + Personal Code Notes)
  // --------------------------------------------------------------------------
  function stripPythonComments(code) {
    return String(code || "")
      .split("\n")
      .map((line) => {
        if (/^\s*#/.test(line)) return null; // drop full-line comment
        let inSingle = false;
        let inDouble = false;
        for (let i = 0; i < line.length; i++) {
          const ch = line[i];
          if (ch === "\\" && (inSingle || inDouble)) {
            i++;
            continue;
          }
          if (ch === "'" && !inDouble) inSingle = !inSingle;
          else if (ch === '"' && !inSingle) inDouble = !inDouble;
          else if (ch === "#" && !inSingle && !inDouble) {
            return line.slice(0, i).replace(/\s+$/, "");
          }
        }
        return line;
      })
      .filter((l) => l !== null)
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function renderCodeTab(panel, lesson) {
    const cardsHtml = (lesson.codeExamples || [])
      .map((ex, idx) => {
        const noteKey = `${lesson.id}::code::${idx}`;
        const savedNoteObj = state.codeNotes[noteKey];
        const savedNote = savedNoteObj?.text || "";
        const displayedCode = state.showCodeComments ? ex.code : stripPythonComments(ex.code);
        return `
      <article class="code-card">
        <div class="code-header">
          <span>💻 ${escapeHtml(ex.title)}</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn-sm copy-code-btn" data-code-idx="${idx}" style="background:#21262d;color:#f0f6fc;border-color:#30363d;">📋 Copy</button>
          </div>
        </div>
        <pre><code class="language-${escapeHtml(ex.lang || "python")}">${escapeHtml(displayedCode)}</code></pre>
        ${ex.explanation ? `<div class="code-note">${formatBilingualHtml(ex.explanation)}</div>` : ""}
        <details class="code-user-note" ${savedNote ? "open" : ""}>
          <summary>
            <span>📝 My Personal Note for this Code</span>
            ${savedNote ? `<span class="code-note-badge">Saved</span>` : `<span class="code-note-badge muted">Click to add</span>`}
          </summary>
          <div class="code-user-note-body">
            <label class="sr-only" for="codeNoteInput-${idx}">Personal note for ${escapeHtml(ex.title)}</label>
            <textarea
              id="codeNoteInput-${idx}"
              class="note-textarea code-note-textarea"
              rows="3"
              data-note-key="${escapeHtml(noteKey)}"
              data-code-title="${escapeHtml(ex.title)}"
              placeholder="Write your own notes, Colab tweaks, tensor shape reminders, or debugging tips... (Ctrl+Enter to save)"
            >${escapeHtml(savedNote)}</textarea>
            <div class="code-note-actions">
              <span class="code-note-meta">${savedNoteObj?.updatedAt ? `Last saved: ${escapeHtml(savedNoteObj.updatedAt)}` : "Saved locally in your browser (included in Export JSON)"}</span>
              <div style="display:flex;gap:6px;">
                ${savedNote ? `<button type="button" class="btn-sm clear-code-note-btn" data-note-key="${escapeHtml(noteKey)}">🗑️ Clear</button>` : ""}
                <button type="button" class="btn-primary save-code-note-btn" data-idx="${idx}" style="padding:5px 12px;font-size:0.8rem;">💾 Save Note</button>
              </div>
            </div>
          </div>
        </details>
      </article>
    `;
      })
      .join("");

    panel.innerHTML = `
      <section class="section-card">
        <div class="code-toolbar">
          <div>
            <h2 style="margin-bottom:4px;">💻 PyTorch Implementation &amp; Architecture Patterns</h2>
            <p style="margin:0;color:var(--muted);font-size:0.9rem;">Every line includes inline <code>#</code> comments. You can hide comments for clean copying or attach your own study notes below each snippet.</p>
          </div>
          <button type="button" class="btn-secondary" id="btnToggleCodeComments">
            ${state.showCodeComments ? "💬 Line # Comments: ON" : "💬 Line # Comments: OFF"}
          </button>
        </div>
        ${cardsHtml}
      </section>
    `;

    document.getElementById("btnToggleCodeComments")?.addEventListener("click", () => {
      state.showCodeComments = !state.showCodeComments;
      renderLessonTabContent(lesson);
    });

    panel.querySelectorAll(".copy-code-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const idx = Number(btn.getAttribute("data-code-idx"));
        const raw = lesson.codeExamples[idx]?.code || "";
        const code = state.showCodeComments ? raw : stripPythonComments(raw);
        try {
          await navigator.clipboard.writeText(code);
          showToast(state.showCodeComments ? "Copied code (with # comments)!" : "Copied clean code (without comments)!");
        } catch (_) {
          showToast("Select and copy manually (clipboard unavailable).");
        }
      });
    });

    const saveCodeNoteByIdx = (idx) => {
      const textarea = document.getElementById(`codeNoteInput-${idx}`);
      if (!textarea) return;
      const key = textarea.getAttribute("data-note-key");
      const codeTitle = textarea.getAttribute("data-code-title");
      const text = textarea.value.trim();
      if (text) {
        state.codeNotes[key] = {
          courseId: state.courseId,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          codeTitle,
          text,
          updatedAt: new Date().toLocaleString()
        };
      } else {
        delete state.codeNotes[key];
      }
      saveJSON(STORAGE_KEYS.codeNotes, state.codeNotes);
      updateNotesBadge();
      renderLessonTabContent(lesson);
      showToast(text ? "Saved your personal code note!" : "Cleared code note.");
    };

    panel.querySelectorAll(".save-code-note-btn").forEach((btn) => {
      btn.addEventListener("click", () => saveCodeNoteByIdx(Number(btn.getAttribute("data-idx"))));
    });

    panel.querySelectorAll(".code-note-textarea").forEach((ta, idx) => {
      ta.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault();
          saveCodeNoteByIdx(idx);
        }
      });
    });

    panel.querySelectorAll(".clear-code-note-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-note-key");
        delete state.codeNotes[key];
        saveJSON(STORAGE_KEYS.codeNotes, state.codeNotes);
        updateNotesBadge();
        renderLessonTabContent(lesson);
        showToast("Cleared code note.");
      });
    });
  }

  // --------------------------------------------------------------------------
  // Tab 5: Study with AI, Applied Lesson Q&A & Custom User Q&A
  // --------------------------------------------------------------------------
  function renderQABlock(b, idx) {
    if (typeof b === "string") return `<p>${formatBilingualHtml(b)}</p>`;
    if (b.type === "p") return `<p>${formatBilingualHtml(b.text)}</p>`;
    if (b.type === "h3") return `<h3>${formatBilingualHtml(b.text)}</h3>`;
    if (b.type === "list") {
      const tag = b.ordered ? "ol" : "ul";
      return `<${tag}>${b.items.map((it) => `<li>${formatBilingualHtml(it)}</li>`).join("")}</${tag}>`;
    }
    if (b.type === "callout") {
      return `
        <div class="callout ${escapeHtml(b.variant || "")}">
          ${b.title ? `<div class="callout-title">${formatBilingualHtml(b.title)}</div>` : ""}
          <div>${formatBilingualHtml(b.text)}</div>
        </div>
      `;
    }
    if (b.type === "formula") {
      return `
        <div class="formula-box">
          ${b.label ? `<div class="formula-label">${escapeHtml(b.label)}</div>` : ""}
          <div>${b.latex}</div>
        </div>
      `;
    }
    if (b.type === "code") {
      return `
        <div class="code-card" style="margin:10px 0;">
          ${b.title ? `<div class="code-header"><span>💻 ${escapeHtml(b.title)}</span></div>` : ""}
          <pre><code class="language-${escapeHtml(b.lang || "python")}">${escapeHtml(b.code)}</code></pre>
        </div>
      `;
    }
    if (b.type === "pipeline") {
      const nodes = b.steps
        .map((st, i) => {
          const arrow = i < b.steps.length - 1 ? `<span class="pipe-arrow" aria-hidden="true">→</span>` : "";
          return `
            <div class="pipe-node ${escapeHtml(st.kind || "fe")}">
              <div class="pipe-stage">${escapeHtml(st.stage)}</div>
              <div class="pipe-title">${escapeHtml(st.title)}</div>
              <div class="pipe-shape">${escapeHtml(st.shape || "")}</div>
            </div>
            ${arrow}
          `;
        })
        .join("");
      return `<div class="pipeline-flow" aria-label="CNN Architecture Flow">${nodes}</div>`;
    }
    if (b.type === "table") {
      return renderResponsiveTable(b, `qa-${idx}`);
    }
    return "";
  }

  function renderDeepQATab(panel, lesson) {
    const groups = lesson.qaGroups || [];
    const userQAs = state.customQA[lesson.id] || [];

    const groupsHtml = groups
      .map(
        (grp, gIdx) => `
      <section class="section-card">
        <h2>${escapeHtml(grp.icon || "🧠")} ${formatBilingualHtml(grp.title)}</h2>
        ${grp.description ? `<p style="color:var(--muted);">${formatBilingualHtml(grp.description)}</p>` : ""}
        ${grp.items
          .map((item, i) => {
            const blocks = item.answerBlocks || item.answer || [];
            const codeBlockHtml = item.code
              ? `<div class="code-card" style="margin:0 0 12px;">
                   <div class="code-header"><span>💻 Code Snippet</span></div>
                   <pre><code class="language-${escapeHtml(item.lang || "python")}">${escapeHtml(item.code)}</code></pre>
                 </div>`
              : "";
            return `
          <details class="qa-item" ${item.defaultOpen ? "open" : ""}>
            <summary>
              <span><strong>Q${i + 1}.</strong> ${formatBilingualHtml(item.question)}</span>
            </summary>
            <div class="qa-answer">
              ${item.hint ? `<p style="font-size:0.86rem;color:var(--muted);"><em>Hint: ${formatBilingualHtml(item.hint)}</em></p>` : ""}
              ${codeBlockHtml}
              <div>${blocks.map((b, bIdx) => renderQABlock(b, `${gIdx}-${i}-${bIdx}`)).join("")}</div>
            </div>
          </details>
        `;
          })
          .join("")}
      </section>
    `
      )
      .join("");

    const userQAHtml = `
      <section class="section-card">
        <div class="fc-toolbar">
          <div>
            <h2 style="margin-bottom:4px;">✍️ My Custom Lesson Q&amp;A (${userQAs.length})</h2>
            <p style="margin:0;color:var(--muted);font-size:0.88rem;">Save your own questions, PyTorch code walkthroughs, or study insights directly into this lesson.</p>
          </div>
        </div>

        ${userQAs
          .map(
            (uq, idx) => `
          <details class="qa-item">
            <summary>
              <span><strong>My Q${idx + 1}.</strong> ${formatBilingualHtml(uq.question)}</span>
            </summary>
            <div class="qa-answer">
              ${
                uq.code
                  ? `<div class="code-card" style="margin:0 0 12px;">
                       <div class="code-header"><span>💻 Code</span></div>
                       <pre><code class="language-python">${escapeHtml(uq.code)}</code></pre>
                     </div>`
                  : ""
              }
              <div style="white-space:pre-wrap;margin-bottom:10px;">${formatBilingualHtml(uq.answer)}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <span style="font-size:0.78rem;color:var(--muted);">Added: ${escapeHtml(uq.createdAt || "")}</span>
                <button type="button" class="btn-sm del-custom-qa-btn" data-qa-id="${escapeHtml(uq.id)}">🗑️ Delete Q&amp;A</button>
              </div>
            </div>
          </details>
        `
          )
          .join("")}

        <details class="code-user-note" style="border:1px dashed var(--border);border-radius:11px;margin-top:12px;">
          <summary>
            <span>➕ Add a New Question &amp; Answer to this Lesson</span>
            <span class="code-note-badge muted">Saved in browser</span>
          </summary>
          <form id="customQAForm" class="code-user-note-body" style="padding-top:10px;">
            <label for="customQAQuestion" class="form-label">Question:</label>
            <input type="text" id="customQAQuestion" class="search-input" style="margin-bottom:10px;" placeholder="e.g., Why does Conv2d(32, 64, 7) output (1, 64, 20, 20)?" required />

            <label for="customQACode" class="form-label">Optional Python / PyTorch Code Snippet:</label>
            <textarea id="customQACode" class="note-textarea" rows="3" style="margin-bottom:10px;font-family:ui-monospace,monospace;font-size:0.84rem;" placeholder="Optional: paste a code block to explain..."></textarea>

            <label for="customQAAnswer" class="form-label">Explanation / Answer (supports $LaTeX$, **bold**, \`code\`):</label>
            <textarea id="customQAAnswer" class="note-textarea" rows="4" style="margin-bottom:10px;" placeholder="Write or paste the explanation here..." required></textarea>

            <div class="dialog-actions" style="margin-top:4px;">
              <button type="submit" class="btn-primary">💾 Save Q&amp;A</button>
            </div>
          </form>
        </details>
      </section>
    `;

    panel.innerHTML = groupsHtml + userQAHtml;

    document.getElementById("customQAForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = document.getElementById("customQAQuestion").value.trim();
      const code = document.getElementById("customQACode").value.trim();
      const ans = document.getElementById("customQAAnswer").value.trim();
      if (!q || !ans) return;
      if (!state.customQA[lesson.id]) state.customQA[lesson.id] = [];
      state.customQA[lesson.id].push({
        id: "uqa-" + Date.now(),
        question: q,
        code,
        answer: ans,
        createdAt: new Date().toLocaleString()
      });
      saveJSON(STORAGE_KEYS.customQA, state.customQA);
      renderLessonTabContent(lesson);
      showToast("Saved custom Q&A to this lesson!");
    });

    panel.querySelectorAll(".del-custom-qa-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qid = btn.getAttribute("data-qa-id");
        state.customQA[lesson.id] = (state.customQA[lesson.id] || []).filter((u) => u.id !== qid);
        saveJSON(STORAGE_KEYS.customQA, state.customQA);
        renderLessonTabContent(lesson);
        showToast("Deleted custom Q&A.");
      });
    });
  }

  // --------------------------------------------------------------------------
  // Tab 6: Interactive Quiz Practice
  // --------------------------------------------------------------------------
  function renderQuizTab(panel, lesson) {
    const allQuizzes = lesson.quizzes || [];
    const answers = state.quizAnswers[lesson.id] || {};

    const filtered = allQuizzes.filter((q) => {
      if (state.quizFilter === "official") return q.source === "official";
      if (state.quizFilter === "extra") return q.source === "extra";
      if (state.quizFilter === "wrong") {
        const chosen = answers[q.id];
        return chosen === undefined || chosen !== q.answer;
      }
      return true;
    });

    let correctCount = 0;
    let answeredCount = 0;
    allQuizzes.forEach((q) => {
      if (answers[q.id] !== undefined) {
        answeredCount++;
        if (answers[q.id] === q.answer) correctCount++;
      }
    });

    const letters = ["A", "B", "C", "D"];
    const cardsHtml = filtered
      .map((q) => {
        const chosen = answers[q.id];
        const isAnswered = chosen !== undefined;
        const isCorrect = isAnswered && chosen === q.answer;
        const cardState = !isAnswered ? "" : isCorrect ? "answered-correct" : "answered-wrong";
        const srcBadge =
          q.source === "official"
            ? `<span class="quiz-source official">From AIO Quiz</span>`
            : `<span class="quiz-source extra">AI Extra</span>`;

        const optsHtml = q.options
          .map((opt, oIdx) => {
            let cls = "";
            if (isAnswered) {
              if (oIdx === q.answer) cls = "is-correct";
              else if (oIdx === chosen) cls = "is-wrong";
            }
            return `
              <button type="button" class="quiz-opt ${cls}" data-qid="${escapeHtml(q.id)}" data-oidx="${oIdx}" ${isAnswered ? "disabled" : ""}>
                <span class="opt-letter">${letters[oIdx] || oIdx + 1}</span>
                <span>${formatBilingualHtml(opt)}</span>
              </button>
            `;
          })
          .join("");

        return `
          <article class="quiz-card ${cardState}">
            <div class="quiz-meta">
              <span class="quiz-num">Question ${q.number} · ${escapeHtml(q.topic || "")}</span>
              ${srcBadge}
            </div>
            <div class="quiz-prompt">${formatBilingualHtml(q.question)}</div>
            ${q.mathBlock ? `<div class="formula-box" style="margin-bottom:12px;">${q.mathBlock}</div>` : ""}
            <div class="quiz-options">${optsHtml}</div>
            ${
              isAnswered
                ? `<div class="quiz-explanation">
                     <strong>${isCorrect ? "✅ Correct!" : `❌ Incorrect — Correct answer is ${letters[q.answer]}.`}</strong>
                     <div style="margin-top:6px;">${q.explanation.map((line) => `<p style="margin-bottom:6px;">${formatBilingualHtml(line)}</p>`).join("")}</div>
                   </div>`
                : ""
            }
          </article>
        `;
      })
      .join("");

    panel.innerHTML = `
      <section class="section-card">
        <div class="quiz-toolbar">
          <div>
            <h2 style="margin-bottom:4px;">📝 Interactive Quiz Practice</h2>
            <p style="margin:0;color:var(--muted);font-size:0.88rem;">
              Score: <strong>${correctCount} / ${allQuizzes.length}</strong> (${answeredCount} answered)
            </p>
          </div>
          <div class="quiz-filters">
            <button type="button" class="btn-sm ${state.quizFilter === "all" ? "active" : ""}" data-qfilter="all">All (${allQuizzes.length})</button>
            <button type="button" class="btn-sm ${state.quizFilter === "official" ? "active" : ""}" data-qfilter="official">From AIO Quiz</button>
            <button type="button" class="btn-sm ${state.quizFilter === "extra" ? "active" : ""}" data-qfilter="extra">AI Extra</button>
            <button type="button" class="btn-sm ${state.quizFilter === "wrong" ? "active" : ""}" data-qfilter="wrong">Unanswered / Wrong</button>
            <button type="button" class="btn-sm" id="btnResetQuiz">🔄 Reset Quiz</button>
          </div>
        </div>
      </section>
      ${cardsHtml || `<div class="section-card"><p>🎉 No questions match this filter (all correct!).</p></div>`}
    `;

    panel.querySelectorAll("[data-qfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.quizFilter = btn.getAttribute("data-qfilter");
        renderLessonTabContent(lesson);
      });
    });

    panel.querySelectorAll(".quiz-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qid = btn.getAttribute("data-qid");
        const oidx = Number(btn.getAttribute("data-oidx"));
        if (!state.quizAnswers[lesson.id]) state.quizAnswers[lesson.id] = {};
        state.quizAnswers[lesson.id][qid] = oidx;
        saveJSON(STORAGE_KEYS.quizAnswers, state.quizAnswers);
        renderHero(lesson, getCourse());
        renderLessonTabContent(lesson);
      });
    });

    document.getElementById("btnResetQuiz")?.addEventListener("click", () => {
      state.quizAnswers[lesson.id] = {};
      saveJSON(STORAGE_KEYS.quizAnswers, state.quizAnswers);
      renderHero(lesson, getCourse());
      renderLessonTabContent(lesson);
      showToast("Quiz answers cleared for this lesson.");
    });
  }

  // --------------------------------------------------------------------------
  // Cross-Lesson Views: All Glossary & Personal Notes
  // --------------------------------------------------------------------------
  function renderAllGlossaryView() {
    const view = document.getElementById("allGlossaryView");
    const entries = [];
    getAllReadyLessons().forEach(({ course, lesson }) => {
      (lesson.glossary || []).forEach((g) => {
        entries.push({ course, lesson, ...g });
      });
    });

    const rows = entries
      .map(
        (g) => `
      <tr>
        <th scope="row">
          <strong>${escapeHtml(g.term)}</strong>
          <button type="button" class="btn-sm all-speak-btn" data-speak="${escapeHtml(g.term)}" style="margin-left:6px;">🔊</button>
        </th>
        <td data-label="Vietnamese"><span class="bi-vi">"${escapeHtml(g.vi)}"</span></td>
        <td data-label="Explanation">${formatBilingualHtml(g.definition)}</td>
        <td data-label="Lesson">${escapeHtml(g.course.code)}: ${escapeHtml(g.lesson.title)}</td>
      </tr>
    `
      )
      .join("");

    view.innerHTML = `
      <section class="section-card">
        <div class="fc-toolbar">
          <h2 style="margin:0;">📖 All AIO 2026 Bilingual Glossary (${entries.length} terms)</h2>
          <input type="search" id="glossaryFilterInput" class="search-input" style="max-width:320px;" placeholder="Filter English or Vietnamese term..." />
        </div>
        <div tabindex="0" role="region" aria-labelledby="allGlossaryCap" class="table-wrapper">
          <table class="data-table" id="allGlossaryTable">
            <caption id="allGlossaryCap">Cross-module AI/ML Technical Terms (EN + Vietnamese)</caption>
            <thead>
              <tr>
                <th scope="col">English Term</th>
                <th scope="col">Vietnamese ("Thuật ngữ")</th>
                <th scope="col">Explanation</th>
                <th scope="col">Source Lesson</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </section>
    `;

    enhanceRenderedContent(view);

    view.querySelectorAll(".all-speak-btn").forEach((btn) => {
      btn.addEventListener("click", () => speakEn(btn.getAttribute("data-speak")));
    });

    document.getElementById("glossaryFilterInput")?.addEventListener("input", (e) => {
      const q = e.target.value.trim().toLowerCase();
      view.querySelectorAll("#allGlossaryTable tbody tr").forEach((tr) => {
        tr.hidden = q && !tr.textContent.toLowerCase().includes(q);
      });
    });
  }

  // --------------------------------------------------------------------------
  // Cross-Lesson View: 🔥 PyTorch Lab (Cheatsheet, Fill-in-the-Blank & Quiz)
  // --------------------------------------------------------------------------
  function normalizeBlankInput(val) {
    return String(val || "").trim().replace(/\s+/g, "");
  }

  function renderPyTorchLabView() {
    const view = document.getElementById("pytorchLabView");
    const lab = window.AIO_PYTORCH_LAB;
    if (!view || !lab) return;

    const totalDrills = (lab.drills || []).length;
    const solvedDrills = (lab.drills || []).filter((d) => state.ptDrillsSolved.has(d.id)).length;
    const totalQuizzes = (lab.quizzes || []).length;
    const correctQuizzes = (lab.quizzes || []).filter((q) => state.ptQuizAnswers[q.id] === q.answer).length;

    let bodyHtml = "";

    // --- Sub-tab 1: API Cheatsheet & Common Pitfalls ---
    if (state.ptTab === "cheatsheet") {
      const tablesHtml = (lab.cheatsheetSections || [])
        .map(
          (sec, idx) => `
        <article class="section-card pt-cheat-card">
          <h2>${escapeHtml(sec.icon)} ${formatBilingualHtml(sec.title)}</h2>
          ${renderResponsiveTable(sec, `pt-cs-${idx}`)}
        </article>
      `
        )
        .join("");

      const pitfallsHtml = (lab.pitfalls || [])
        .map(
          (pf) => `
        <div class="callout warn">
          <div class="callout-title">⚠️ ${formatBilingualHtml(pf.title)}</div>
          <div>${formatBilingualHtml(pf.text)}</div>
        </div>
      `
        )
        .join("");

      bodyHtml = `
        <section class="section-card">
          <div class="fc-toolbar">
            <h2 style="margin:0;">📘 PyTorch API Quick Reference</h2>
            <input type="search" id="ptCheatFilter" class="search-input" style="max-width:340px;" placeholder="Filter API: Conv2d, kaiming, zero_grad, DataLoader..." />
          </div>
          <p style="margin:0;color:var(--muted);font-size:0.9rem;">Covers <strong>Module 4 (9.25 PyTorch Framework)</strong> + <strong>Module 5 (CNN Training)</strong>.</p>
        </section>
        <section class="section-card">
          <h2>🚨 Top Classic PyTorch Pitfalls ("Cạm bẫy kinh điển")</h2>
          ${pitfallsHtml}
        </section>
        ${tablesHtml}
      `;
    }

    // --- Sub-tab 2: Fill-in-the-Blank Code Drills ---
    else if (state.ptTab === "drills") {
      const cats = ["all", ...Array.from(new Set((lab.drills || []).map((d) => d.category)))];
      const filteredDrills =
        state.ptDrillCat === "all"
          ? lab.drills
          : lab.drills.filter((d) => d.category === state.ptDrillCat);

      const drillCards = filteredDrills
        .map((d) => {
          const solved = state.ptDrillsSolved.has(d.id);
          const codeHtml = d.lines
            .map((line) => {
              const escaped = escapeHtml(line);
              return escaped.replace(/\{\{(\d+)\}\}/g, (_, idxStr) => {
                const bIdx = Number(idxStr);
                const blank = d.blanks[bIdx] || { placeholder: "___", answers: [""] };
                const widthCh = Math.max(10, Math.min(22, (blank.answers[0]?.length || 8) + 3));
                const prefill = solved ? escapeHtml(blank.answers[0]) : "";
                return `<input type="text" class="blank-input ${solved ? "ok" : ""}" style="width:${widthCh}ch;" data-drill-id="${escapeHtml(d.id)}" data-blank-idx="${bIdx}" placeholder="${escapeHtml(blank.placeholder || "___")}" value="${prefill}" autocomplete="off" spellcheck="false" />`;
              });
            })
            .join("\n");

          const hintsHtml = d.blanks
            .map((b, i) => `<li><strong>Blank #${i + 1}:</strong> ${escapeHtml(b.hint)}</li>`)
            .join("");

          return `
        <article class="drill-card ${solved ? "is-solved" : ""}" id="card-${escapeHtml(d.id)}">
          <div class="quiz-meta">
            <span class="quiz-num">${escapeHtml(d.title)} ${solved ? "✅ Solved" : ""}</span>
            <span class="quiz-source official">${escapeHtml(d.category)}</span>
          </div>
          <p style="margin-bottom:6px;">${formatBilingualHtml(d.prompt)}</p>
          <div class="drill-code">${codeHtml}</div>
          <div class="drill-actions">
            <button type="button" class="btn-primary check-drill-btn" data-drill-id="${escapeHtml(d.id)}">✅ Check Answer</button>
            <button type="button" class="btn-sm toggle-hint-btn" data-drill-id="${escapeHtml(d.id)}">💡 Hint</button>
            <button type="button" class="btn-sm reveal-drill-btn" data-drill-id="${escapeHtml(d.id)}">👁️ Show Answer</button>
            <button type="button" class="btn-sm reset-drill-btn" data-drill-id="${escapeHtml(d.id)}">🔄 Clear</button>
          </div>
          <div class="drill-hint-box" id="hint-${escapeHtml(d.id)}" hidden>
            <strong>💡 Hints:</strong>
            <ul style="margin:4px 0 0 18px;">${hintsHtml}</ul>
          </div>
          <div class="quiz-explanation" id="exp-${escapeHtml(d.id)}" ${solved ? "" : "hidden"}>
            <strong>📘 Explanation:</strong> ${formatBilingualHtml(d.explanation)}
          </div>
        </article>
      `;
        })
        .join("");

      bodyHtml = `
        <section class="section-card">
          <div class="quiz-toolbar" style="margin-bottom:0;">
            <div>
              <h2 style="margin-bottom:4px;">✍️ Fill-in-the-Blank PyTorch Code Drills</h2>
              <p style="margin:0;color:var(--muted);font-size:0.88rem;">Type the missing PyTorch API / argument directly in the dark code box and press <strong>Enter</strong> or <strong>Check Answer</strong>.</p>
            </div>
            <div class="quiz-filters">
              ${cats
                .map(
                  (c) =>
                    `<button type="button" class="btn-sm ${state.ptDrillCat === c ? "active" : ""}" data-drill-cat="${escapeHtml(c)}">${c === "all" ? `All (${totalDrills})` : escapeHtml(c)}</button>`
                )
                .join("")}
              <button type="button" class="btn-sm" id="btnResetAllDrills">🔄 Reset All</button>
            </div>
          </div>
        </section>
        ${drillCards}
      `;
    }

    // --- Sub-tab 3: PyTorch Quiz ---
    else if (state.ptTab === "quiz") {
      const allQ = lab.quizzes || [];
      const filteredQ = allQ.filter((q) => {
        if (state.ptQuizFilter === "official") return q.source === "official";
        if (state.ptQuizFilter === "extra") return q.source === "extra";
        if (state.ptQuizFilter === "wrong") {
          const ch = state.ptQuizAnswers[q.id];
          return ch === undefined || ch !== q.answer;
        }
        return true;
      });
      const letters = ["A", "B", "C", "D"];
      const qCards = filteredQ
        .map((q) => {
          const chosen = state.ptQuizAnswers[q.id];
          const isAnswered = chosen !== undefined;
          const isCorrect = isAnswered && chosen === q.answer;
          const cardState = !isAnswered ? "" : isCorrect ? "answered-correct" : "answered-wrong";
          const srcBadge =
            q.source === "official"
              ? `<span class="quiz-source official">From AIO Quiz</span>`
              : `<span class="quiz-source extra">AI Extra</span>`;
          const optsHtml = q.options
            .map((opt, oIdx) => {
              let cls = "";
              if (isAnswered) {
                if (oIdx === q.answer) cls = "is-correct";
                else if (oIdx === chosen) cls = "is-wrong";
              }
              return `
                <button type="button" class="quiz-opt pt-quiz-opt ${cls}" data-pqid="${escapeHtml(q.id)}" data-oidx="${oIdx}" ${isAnswered ? "disabled" : ""}>
                  <span class="opt-letter">${letters[oIdx] || oIdx + 1}</span>
                  <span>${formatBilingualHtml(opt)}</span>
                </button>
              `;
            })
            .join("");

          return `
        <article class="quiz-card ${cardState}">
          <div class="quiz-meta">
            <span class="quiz-num">PyTorch Q${q.number} · ${escapeHtml(q.topic || "")}</span>
            ${srcBadge}
          </div>
          <div class="quiz-prompt">${formatBilingualHtml(q.question)}</div>
          <div class="quiz-options">${optsHtml}</div>
          ${
            isAnswered
              ? `<div class="quiz-explanation">
                   <strong>${isCorrect ? "✅ Correct!" : `❌ Incorrect — Correct answer is ${letters[q.answer]}.`}</strong>
                   <div style="margin-top:6px;">${q.explanation.map((line) => `<p style="margin-bottom:6px;">${formatBilingualHtml(line)}</p>`).join("")}</div>
                 </div>`
              : ""
          }
        </article>
      `;
        })
        .join("");

      bodyHtml = `
        <section class="section-card">
          <div class="quiz-toolbar" style="margin-bottom:0;">
            <div>
              <h2 style="margin-bottom:4px;">📝 PyTorch Multiple-Choice Quiz</h2>
              <p style="margin:0;color:var(--muted);font-size:0.88rem;">Score: <strong>${correctQuizzes} / ${totalQuizzes}</strong> (8 official Module 4 PyTorch Quiz Qs + 6 AI Extra)</p>
            </div>
            <div class="quiz-filters">
              <button type="button" class="btn-sm ${state.ptQuizFilter === "all" ? "active" : ""}" data-pqfilter="all">All (${totalQuizzes})</button>
              <button type="button" class="btn-sm ${state.ptQuizFilter === "official" ? "active" : ""}" data-pqfilter="official">From AIO Quiz</button>
              <button type="button" class="btn-sm ${state.ptQuizFilter === "extra" ? "active" : ""}" data-pqfilter="extra">AI Extra</button>
              <button type="button" class="btn-sm ${state.ptQuizFilter === "wrong" ? "active" : ""}" data-pqfilter="wrong">Unanswered / Wrong</button>
              <button type="button" class="btn-sm" id="btnResetPtQuiz">🔄 Reset Quiz</button>
            </div>
          </div>
        </section>
        ${qCards || `<div class="section-card"><p>🎉 All PyTorch Quiz questions answered correctly!</p></div>`}
      `;
    }

    view.innerHTML = `
      <section class="hero-banner pt-hero">
        <div class="hero-top-row">
          <span class="hero-badge">🔥 PYTORCH LAB · CROSS-MODULE</span>
          <div class="hero-sources">
            <span class="source-chip">📄 Module 4 · 9.25 PyTorch Framework</span>
            <span class="source-chip">📄 Module 5 · CNN &amp; Training</span>
          </div>
        </div>
        <h1 class="hero-heading">
          <span>${escapeHtml(lab.title)}</span>
          <span class="sub-title">("${escapeHtml(lab.subtitleVi)}")</span>
        </h1>
        <p>${formatBilingualHtml(lab.summary)}</p>
        <div class="hero-stats">
          <span class="stat-badge">📘 Cheatsheet Groups: ${(lab.cheatsheetSections || []).length}</span>
          <span class="stat-badge">✍️ Code Drills Solved: ${solvedDrills} / ${totalDrills}</span>
          <span class="stat-badge">📝 PyTorch Quiz Score: ${correctQuizzes} / ${totalQuizzes}</span>
        </div>
      </section>

      <div class="pt-subtabs" role="tablist" aria-label="PyTorch Lab sections">
        <button type="button" role="tab" class="pt-subtab" data-pt-tab="cheatsheet" aria-selected="${state.ptTab === "cheatsheet"}">📘 API Cheatsheet &amp; Pitfalls</button>
        <button type="button" role="tab" class="pt-subtab" data-pt-tab="drills" aria-selected="${state.ptTab === "drills"}">✍️ Fill-in-the-Blank Code Drills (${solvedDrills}/${totalDrills})</button>
        <button type="button" role="tab" class="pt-subtab" data-pt-tab="quiz" aria-selected="${state.ptTab === "quiz"}">📝 PyTorch Quiz (${correctQuizzes}/${totalQuizzes})</button>
      </div>

      ${bodyHtml}
    `;

    enhanceRenderedContent(view);

    // Wire sub-tab switches
    view.querySelectorAll("[data-pt-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.ptTab = btn.getAttribute("data-pt-tab");
        renderPyTorchLabView();
        syncURL();
      });
    });

    // Wire cheatsheet filter
    document.getElementById("ptCheatFilter")?.addEventListener("input", (e) => {
      const q = e.target.value.trim().toLowerCase();
      view.querySelectorAll(".pt-cheat-card tbody tr").forEach((tr) => {
        tr.hidden = q && !tr.textContent.toLowerCase().includes(q);
      });
    });

    // Wire drill category filters
    view.querySelectorAll("[data-drill-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.ptDrillCat = btn.getAttribute("data-drill-cat");
        renderPyTorchLabView();
      });
    });

    // Helper: check a specific drill
    const checkDrill = (drillId) => {
      const drill = (lab.drills || []).find((d) => d.id === drillId);
      if (!drill) return;
      const inputs = Array.from(view.querySelectorAll(`.blank-input[data-drill-id="${drillId}"]`));
      let allRight = true;
      inputs.forEach((inp) => {
        const bIdx = Number(inp.getAttribute("data-blank-idx"));
        const accepted = (drill.blanks[bIdx]?.answers || []).map(normalizeBlankInput);
        const userVal = normalizeBlankInput(inp.value);
        const ok = accepted.includes(userVal);
        inp.classList.toggle("ok", ok);
        inp.classList.toggle("bad", !ok);
        if (!ok) allRight = false;
      });
      const expEl = document.getElementById(`exp-${drillId}`);
      if (allRight) {
        state.ptDrillsSolved.add(drillId);
        saveJSON(STORAGE_KEYS.ptDrillsSolved, Array.from(state.ptDrillsSolved));
        document.getElementById(`card-${drillId}`)?.classList.add("is-solved");
        if (expEl) expEl.hidden = false;
        showToast("🎉 Exact match! Drill solved!");
        renderPyTorchLabView();
      } else {
        showToast("Some blanks need another look (highlighted in red). Try Hint!");
      }
    };

    view.querySelectorAll(".check-drill-btn").forEach((btn) => {
      btn.addEventListener("click", () => checkDrill(btn.getAttribute("data-drill-id")));
    });

    view.querySelectorAll(".blank-input").forEach((inp) => {
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          checkDrill(inp.getAttribute("data-drill-id"));
        }
      });
    });

    view.querySelectorAll(".toggle-hint-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-drill-id");
        const box = document.getElementById(`hint-${id}`);
        if (box) box.hidden = !box.hidden;
      });
    });

    view.querySelectorAll(".reveal-drill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-drill-id");
        const drill = (lab.drills || []).find((d) => d.id === id);
        if (!drill) return;
        view.querySelectorAll(`.blank-input[data-drill-id="${id}"]`).forEach((inp) => {
          const bIdx = Number(inp.getAttribute("data-blank-idx"));
          inp.value = drill.blanks[bIdx]?.answers[0] || "";
          inp.classList.remove("bad");
          inp.classList.add("ok");
        });
        const expEl = document.getElementById(`exp-${id}`);
        if (expEl) expEl.hidden = false;
      });
    });

    view.querySelectorAll(".reset-drill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-drill-id");
        state.ptDrillsSolved.delete(id);
        saveJSON(STORAGE_KEYS.ptDrillsSolved, Array.from(state.ptDrillsSolved));
        renderPyTorchLabView();
      });
    });

    document.getElementById("btnResetAllDrills")?.addEventListener("click", () => {
      state.ptDrillsSolved.clear();
      saveJSON(STORAGE_KEYS.ptDrillsSolved, []);
      renderPyTorchLabView();
      showToast("Reset all PyTorch fill-in-the-blank drills.");
    });

    // Wire PyTorch Quiz
    view.querySelectorAll("[data-pqfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.ptQuizFilter = btn.getAttribute("data-pqfilter");
        renderPyTorchLabView();
      });
    });

    view.querySelectorAll(".pt-quiz-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qid = btn.getAttribute("data-pqid");
        const oidx = Number(btn.getAttribute("data-oidx"));
        state.ptQuizAnswers[qid] = oidx;
        saveJSON(STORAGE_KEYS.ptQuizAnswers, state.ptQuizAnswers);
        renderPyTorchLabView();
      });
    });

    document.getElementById("btnResetPtQuiz")?.addEventListener("click", () => {
      state.ptQuizAnswers = {};
      saveJSON(STORAGE_KEYS.ptQuizAnswers, {});
      renderPyTorchLabView();
      showToast("Reset PyTorch Quiz.");
    });
  }

  function renderMyNotesView() {
    const view = document.getElementById("myNotesView");
    const codeNoteEntries = Object.entries(state.codeNotes || {}).filter(([, v]) => v && v.text && v.text.trim());
    const totalCount = state.notes.length + codeNoteEntries.length;

    const cards = state.notes
      .map(
        (n) => `
      <article class="note-card c-${escapeHtml(n.color || "yellow")}">
        <div class="quiz-meta">
          <span class="quiz-num">${escapeHtml(n.lessonTitle || "Study Note")} · ${escapeHtml(n.createdAt || "")}</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn-sm jump-note-btn" data-cid="${escapeHtml(n.courseId)}" data-lid="${escapeHtml(n.lessonId)}" data-tab="${escapeHtml(n.tab || "lecture")}">↗ Open</button>
            <button type="button" class="btn-sm del-note-btn" data-nid="${escapeHtml(n.id)}">🗑️ Delete</button>
          </div>
        </div>
        <div class="note-quote">"${escapeHtml(n.quote)}"</div>
        ${n.note ? `<p style="margin:0;">${escapeHtml(n.note)}</p>` : `<p style="margin:0;color:var(--muted);font-size:0.84rem;"><em>(Highlight only — no extra comment)</em></p>`}
      </article>
    `
      )
      .join("");

    const codeCards = codeNoteEntries
      .map(
        ([key, cn]) => `
      <article class="note-card">
        <div class="quiz-meta">
          <span class="quiz-num">💻 ${escapeHtml(cn.lessonTitle || "Code Note")} — ${escapeHtml(cn.codeTitle || "")} · ${escapeHtml(cn.updatedAt || "")}</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn-sm jump-note-btn" data-cid="${escapeHtml(cn.courseId)}" data-lid="${escapeHtml(cn.lessonId)}" data-tab="code">↗ Open Code</button>
            <button type="button" class="btn-sm del-codenote-btn" data-ckey="${escapeHtml(key)}">🗑️ Delete</button>
          </div>
        </div>
        <p style="margin:0;white-space:pre-wrap;">${escapeHtml(cn.text)}</p>
      </article>
    `
      )
      .join("");

    view.innerHTML = `
      <section class="section-card">
        <div class="fc-toolbar">
          <div>
            <h2 style="margin-bottom:4px;">📝 Personal Notes &amp; Highlights (${totalCount})</h2>
            <p style="margin:0;color:var(--muted);font-size:0.88rem;">Includes both text highlights and your personal PyTorch code notes.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-secondary" id="btnExportNotes">⬇️ Export JSON</button>
            <label class="btn-secondary" style="cursor:pointer;">
              ⬆️ Import JSON
              <input type="file" id="inputImportNotes" accept="application/json" hidden />
            </label>
          </div>
        </div>
        ${codeCards ? `<h3>💻 Personal Code Notes (${codeNoteEntries.length})</h3>${codeCards}` : ""}
        <h3>🖍️ Reading Highlights &amp; Notes (${state.notes.length})</h3>
        ${cards || `<p style="color:var(--muted);">No reading highlights saved yet. Select any sentence in <strong>Core Lecture</strong> to highlight it!</p>`}
      </section>
    `;

    view.querySelectorAll(".jump-note-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = "lesson";
        state.courseId = btn.getAttribute("data-cid") || state.courseId;
        state.lessonId = btn.getAttribute("data-lid") || state.lessonId;
        state.tab = btn.getAttribute("data-tab") || "lecture";
        renderAll();
      });
    });

    view.querySelectorAll(".del-note-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nid = btn.getAttribute("data-nid");
        state.notes = state.notes.filter((n) => n.id !== nid);
        saveJSON(STORAGE_KEYS.notes, state.notes);
        updateNotesBadge();
        renderMyNotesView();
        showToast("Deleted note.");
      });
    });

    view.querySelectorAll(".del-codenote-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-ckey");
        delete state.codeNotes[key];
        saveJSON(STORAGE_KEYS.codeNotes, state.codeNotes);
        updateNotesBadge();
        renderMyNotesView();
        showToast("Deleted code note.");
      });
    });

    document.getElementById("btnExportNotes")?.addEventListener("click", () => {
      const payload = {
        version: 3,
        notes: state.notes,
        codeNotes: state.codeNotes,
        customQA: state.customQA
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "aio-2026-study-notes.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Exported study notes, code notes & custom Q&A JSON.");
    });

    document.getElementById("inputImportNotes")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result));
          if (Array.isArray(imported)) {
            state.notes = imported;
          } else if (imported && typeof imported === "object") {
            if (Array.isArray(imported.notes)) state.notes = imported.notes;
            if (imported.codeNotes && typeof imported.codeNotes === "object") {
              state.codeNotes = imported.codeNotes;
            }
            if (imported.customQA && typeof imported.customQA === "object") {
              state.customQA = imported.customQA;
            }
          } else {
            throw new Error("Invalid format");
          }
          saveJSON(STORAGE_KEYS.notes, state.notes);
          saveJSON(STORAGE_KEYS.codeNotes, state.codeNotes);
          saveJSON(STORAGE_KEYS.customQA, state.customQA);
          updateNotesBadge();
          renderMyNotesView();
          showToast("Imported study notes, code notes & custom Q&A!");
        } catch (_) {
          showToast("Invalid JSON file.");
        }
      };
      reader.readAsText(file);
    });
  }

  // --------------------------------------------------------------------------
  // Modals: Roadmap & Global Search
  // --------------------------------------------------------------------------
  function openRoadmapDialog() {
    const dialog = document.getElementById("roadmapDialog");
    const body = document.getElementById("roadmapDialogBody");
    if (!dialog || !body) return;

    body.innerHTML = Object.values(window.AIO_COURSES)
      .map(
        (course) => `
      <div class="roadmap-module">
        <h3>${escapeHtml(course.name)}</h3>
        <div class="roadmap-list">
          ${course.roadmap
            .map((item) => {
              const ready = item.status === "ready" && Boolean(course.lessons[item.id]);
              return `
                <div class="roadmap-item ${ready ? "ready" : ""}" data-rm-cid="${escapeHtml(course.id)}" data-rm-lid="${escapeHtml(item.id)}" data-rm-ready="${ready ? "1" : "0"}">
                  <span>${item.date ? `<strong>${escapeHtml(item.date)}</strong> · ` : ""}${escapeHtml(item.title)}</span>
                  <span class="roadmap-status">${ready ? "Ready" : "Planned"}</span>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    `
      )
      .join("");

    body.querySelectorAll("[data-rm-ready='1']").forEach((el) => {
      el.addEventListener("click", () => {
        state.view = "lesson";
        state.courseId = el.getAttribute("data-rm-cid");
        state.lessonId = el.getAttribute("data-rm-lid");
        dialog.close();
        renderAll();
      });
    });

    dialog.showModal();
  }

  function runGlobalSearch(query) {
    const resultsEl = document.getElementById("searchResults");
    if (!resultsEl) return;
    const q = query.trim().toLowerCase();
    const hits = [];

    getAllReadyLessons().forEach(({ course, lesson }) => {
      // Search lecture sections
      (lesson.lectureSections || []).forEach((sec) => {
        const hay = `${sec.title} ${(sec.blocks || []).map((b) => b.text || (b.items || []).join(" ")).join(" ")}`;
        if (!q || hay.toLowerCase().includes(q)) {
          hits.push({
            cat: `${course.code} · Core Lecture`,
            title: `${lesson.title} — ${sec.title}`,
            snippet: hay.slice(0, 140),
            courseId: course.id,
            lessonId: lesson.id,
            tab: "lecture"
          });
        }
      });

      // Search glossary
      (lesson.glossary || []).forEach((g) => {
        const hay = `${g.term} ${g.vi} ${g.definition}`;
        if (q && hay.toLowerCase().includes(q)) {
          hits.push({
            cat: `${course.code} · Glossary`,
            title: `${g.term} ("${g.vi}")`,
            snippet: g.definition.slice(0, 140),
            courseId: course.id,
            lessonId: lesson.id,
            tab: "glossary"
          });
        }
      });

      // Search formulas
      (lesson.formulas || []).forEach((f) => {
        const hay = `${f.title} ${f.intuition || ""}`;
        if (q && hay.toLowerCase().includes(q)) {
          hits.push({
            cat: `${course.code} · Formula`,
            title: f.title,
            snippet: (f.intuition || "").slice(0, 140),
            courseId: course.id,
            lessonId: lesson.id,
            tab: "math"
          });
        }
      });

      // Search Q&A
      (lesson.qaGroups || []).forEach((grp) => {
        (grp.items || []).forEach((item) => {
          const hay = `${item.question} ${item.code || ""} ${(item.answer || []).join(" ")} ${(item.answerBlocks || []).map((b) => b.text || "").join(" ")}`;
          if (q && hay.toLowerCase().includes(q)) {
            hits.push({
              cat: `${course.code} · Q&A`,
              title: item.question.slice(0, 110),
              snippet: grp.title || "",
              courseId: course.id,
              lessonId: lesson.id,
              tab: "deepqa"
            });
          }
        });
      });

      // Search quizzes
      (lesson.quizzes || []).forEach((qz) => {
        const hay = `${qz.question} ${qz.topic || ""}`;
        if (q && hay.toLowerCase().includes(q)) {
          hits.push({
            cat: `${course.code} · Quiz Q${qz.number}`,
            title: qz.question.slice(0, 110),
            snippet: qz.topic || "",
            courseId: course.id,
            lessonId: lesson.id,
            tab: "quiz"
          });
        }
      });
    });

    // Search PyTorch Lab (cheatsheet, drills, quizzes)
    if (window.AIO_PYTORCH_LAB && q) {
      const lab = window.AIO_PYTORCH_LAB;
      (lab.cheatsheetSections || []).forEach((sec) => {
        const hay = `${sec.title} ${(sec.rows || []).map((r) => r.join(" ")).join(" ")}`;
        if (hay.toLowerCase().includes(q)) {
          hits.push({
            cat: "🔥 PyTorch Lab · Cheatsheet",
            title: sec.title,
            snippet: (sec.caption || "").slice(0, 140),
            view: "pytorch",
            ptTab: "cheatsheet"
          });
        }
      });
      (lab.drills || []).forEach((d) => {
        const hay = `${d.title} ${d.prompt} ${d.lines.join(" ")} ${d.explanation}`;
        if (hay.toLowerCase().includes(q)) {
          hits.push({
            cat: "🔥 PyTorch Lab · Fill-in-the-Blank",
            title: d.title,
            snippet: d.prompt.slice(0, 140),
            view: "pytorch",
            ptTab: "drills"
          });
        }
      });
    }

    const top = hits.slice(0, 16);
    if (top.length === 0) {
      resultsEl.innerHTML = `<p style="color:var(--muted);">No matching results for "${escapeHtml(query)}".</p>`;
      return;
    }

    resultsEl.innerHTML = top
      .map(
        (h, i) => `
      <button type="button" class="search-hit" data-hit-idx="${i}">
        <div class="search-hit-cat">${escapeHtml(h.cat)}</div>
        <div class="search-hit-title">${escapeHtml(h.title)}</div>
        <div class="search-hit-snippet">${escapeHtml(h.snippet)}…</div>
      </button>
    `
      )
      .join("");

    resultsEl.querySelectorAll(".search-hit").forEach((btn) => {
      btn.addEventListener("click", () => {
        const h = top[Number(btn.getAttribute("data-hit-idx"))];
        if (h.view === "pytorch") {
          state.view = "pytorch";
          state.ptTab = h.ptTab || "cheatsheet";
        } else {
          state.view = "lesson";
          state.courseId = h.courseId;
          state.lessonId = h.lessonId;
          state.tab = h.tab;
        }
        document.getElementById("searchDialog")?.close();
        renderAll();
      });
    });
  }

  // --------------------------------------------------------------------------
  // Floating Selection Highlight & Note Toolbar
  // --------------------------------------------------------------------------
  function initSelectionToolbar() {
    const toolbar = document.getElementById("hlToolbar");
    if (!toolbar) return;

    document.addEventListener("mouseup", () => {
      setTimeout(() => {
        const sel = window.getSelection();
        const text = sel ? sel.toString().trim() : "";
        const anchorNode = sel?.anchorNode;
        const inLesson = anchorNode && document.getElementById("lessonView")?.contains(anchorNode);

        if (!text || text.length < 3 || !inLesson) {
          toolbar.style.display = "none";
          return;
        }
        state.selectedText = text.slice(0, 380);
        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        toolbar.style.display = "flex";
        const top = Math.max(10, rect.top - 46);
        const left = Math.min(window.innerWidth - 260, Math.max(10, rect.left));
        toolbar.style.top = `${top}px`;
        toolbar.style.left = `${left}px`;
      }, 15);
    });

    toolbar.querySelectorAll("[data-hl-color]").forEach((dot) => {
      dot.addEventListener("click", () => {
        saveHighlightNote(dot.getAttribute("data-hl-color"), "");
        toolbar.style.display = "none";
        window.getSelection()?.removeAllRanges();
      });
    });

    document.getElementById("btnHlSpeak")?.addEventListener("click", () => {
      speakEn(state.selectedText);
      toolbar.style.display = "none";
    });

    document.getElementById("btnHlNote")?.addEventListener("click", () => {
      toolbar.style.display = "none";
      const dlg = document.getElementById("noteDialog");
      document.getElementById("noteQuotePreview").textContent = `"${state.selectedText}"`;
      document.getElementById("noteTextInput").value = "";
      dlg.showModal();
      document.getElementById("noteTextInput").focus();
    });

    document.getElementById("btnCancelNote")?.addEventListener("click", () => {
      document.getElementById("noteDialog")?.close();
    });

    document.getElementById("noteForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const noteText = document.getElementById("noteTextInput").value.trim();
      const color = document.querySelector('input[name="noteColor"]:checked')?.value || "yellow";
      saveHighlightNote(color, noteText);
      document.getElementById("noteDialog")?.close();
      window.getSelection()?.removeAllRanges();
    });
  }

  function saveHighlightNote(color, noteText) {
    if (!state.selectedText) return;
    const lesson = getCurrentLesson();
    state.notes.unshift({
      id: "n-" + Date.now(),
      courseId: state.courseId,
      lessonId: state.lessonId,
      lessonTitle: lesson ? lesson.title : "AIO 2026",
      tab: state.tab,
      quote: state.selectedText,
      note: noteText,
      color,
      createdAt: new Date().toLocaleString()
    });
    saveJSON(STORAGE_KEYS.notes, state.notes);
    updateNotesBadge();
    showToast(noteText ? "Saved highlight + note!" : "Saved highlight to Notes!");
  }

  // --------------------------------------------------------------------------
  // Keyboard fallback for tablist (for browsers without native focusgroup)
  // --------------------------------------------------------------------------
  function initSidebarTabs() {
    const sidebar = document.getElementById("sidebarNav");
    if (!sidebar) return;
    const tabs = Array.from(sidebar.querySelectorAll("[role='tab']"));

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        state.tab = tab.getAttribute("data-tab");
        updateSidebarSelection();
        renderLessonTabContent(getCurrentLesson());
        syncURL();
      });

      tab.addEventListener("keydown", (e) => {
        const idx = tabs.indexOf(tab);
        let nextIdx = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = tabs.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          tabs[nextIdx].focus();
          tabs[nextIdx].click();
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // Master Render
  // --------------------------------------------------------------------------
  function renderAll() {
    renderCourseTabs();
    renderLessonTabs();
    updateNotesBadge();

    const lessonView = document.getElementById("lessonView");
    const glossaryView = document.getElementById("allGlossaryView");
    const pytorchView = document.getElementById("pytorchLabView");
    const notesView = document.getElementById("myNotesView");

    lessonView.hidden = state.view !== "lesson";
    glossaryView.hidden = state.view !== "glossary";
    if (pytorchView) pytorchView.hidden = state.view !== "pytorch";
    notesView.hidden = state.view !== "notes";

    if (state.view === "lesson") {
      const course = getCourse();
      const lesson = getCurrentLesson();
      if (lesson) {
        renderHero(lesson, course);
        updateSidebarSelection();
        renderLessonTabContent(lesson);
      }
    } else if (state.view === "glossary") {
      renderAllGlossaryView();
    } else if (state.view === "pytorch") {
      renderPyTorchLabView();
    } else if (state.view === "notes") {
      renderMyNotesView();
    }

    syncURL();
  }

  // --------------------------------------------------------------------------
  // Bootstrap
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    applyStoredScheme();
    initFromURL();
    initSidebarTabs();
    initSelectionToolbar();

    // Native dialogs + mandatory light-dismiss fallback
    ["roadmapDialog", "searchDialog", "noteDialog"].forEach((id) => {
      attachDialogLightDismissFallback(document.getElementById(id));
    });

    document.getElementById("btnThemeToggle")?.addEventListener("click", toggleColorScheme);
    document.getElementById("btnOpenRoadmap")?.addEventListener("click", openRoadmapDialog);

    document.getElementById("btnNavPyTorch")?.addEventListener("click", () => {
      state.view = "pytorch";
      renderAll();
    });

    document.getElementById("btnNavAllGlossary")?.addEventListener("click", () => {
      state.view = "glossary";
      renderAll();
    });

    document.getElementById("btnNavNotes")?.addEventListener("click", () => {
      state.view = "notes";
      renderAll();
    });

    const openSearch = () => {
      const dlg = document.getElementById("searchDialog");
      const inp = document.getElementById("globalSearchInput");
      dlg.showModal();
      inp.value = "";
      runGlobalSearch("");
      inp.focus();
    };
    document.getElementById("btnOpenSearch")?.addEventListener("click", openSearch);
    document.getElementById("globalSearchInput")?.addEventListener("input", (e) => {
      runGlobalSearch(e.target.value);
    });

    // Global shortcut Ctrl+K / Cmd+K
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      }
    });

    // English TTS voices
    if ("speechSynthesis" in window) {
      loadEnglishVoices();
      window.speechSynthesis.onvoiceschanged = loadEnglishVoices;
    }
    document.getElementById("voiceSelect")?.addEventListener("change", (e) => {
      state.selectedVoiceURI = e.target.value;
    });

    renderAll();
  });
})();
