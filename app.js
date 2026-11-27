document.addEventListener("DOMContentLoaded", () => {
  // --- Навигация по главным вкладкам ---
  const navBtns = document.querySelectorAll(".nav-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  function switchMainTab(tabName) {
    navBtns.forEach(b => b.classList.toggle("active", b.dataset.tab === tabName));
    tabPanels.forEach(p => p.classList.toggle("active", p.id === `tab-${tabName}`));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navBtns.forEach(btn => {
    btn.addEventListener("click", () => switchMainTab(btn.dataset.tab));
  });

  document.querySelectorAll("[data-goto]").forEach(btn => {
    btn.addEventListener("click", () => switchMainTab(btn.dataset.goto));
  });

  // --- Toast уведомления ---
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2100);
  }

  // --- ВКЛАДКА 2: Карта 6–7 абзацев и визуальный маршрут ---
  const timelineEl = document.getElementById("structure-timeline");
  const routeFlowEl = document.getElementById("route-flow");
  const modeBtns = document.querySelectorAll(".mode-btn");

  function renderTimeline(mode) {
    const blocks = STRUCTURE_PLANS[mode];

    routeFlowEl.innerHTML = blocks.map((b, idx) => `
      <span class="route-step ${b.isBridge ? "bridge" : ""}">${b.shortStep}</span>
      ${idx < blocks.length - 1 ? '<span class="route-arrow">→</span>' : ''}
    `).join("");

    timelineEl.innerHTML = blocks.map(block => `
      <article class="para-card ${block.isBridge ? "bridge" : ""}">
        <div class="para-top">
          <div class="para-title">
            <span class="para-num">${block.num}</span>
            <h3>${block.title}</h3>
          </div>
          <span class="word-badge">Норма: ${block.words}</span>
        </div>
        <div class="para-body">
          <div>
            <p class="para-goal"><strong>Что делаем в этом абзаце:</strong> ${block.goal}</p>
            <ul class="para-steps">
              ${block.steps.map(s => `<li>${s}</li>`).join("")}
            </ul>
            <div class="para-checklist">
              <strong>Чек-лист самопроверки:</strong>
              <ul>
                ${block.checklist.map(c => `<li>${c}</li>`).join("")}
              </ul>
            </div>
          </div>
          <div class="para-example">
            <span class="para-example-label">Живой образец (клише выделены цветом)</span>
            ${block.exampleHtml}
          </div>
        </div>
      </article>
    `).join("");
  }

  modeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      modeBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderTimeline(Number(btn.dataset.paragraphs));
    });
  });

  renderTimeline(6);

  // --- ВКЛАДКА 3: База клише и стоп-лист ---
  const filtersEl = document.getElementById("cliche-filters");
  const clichesGridEl = document.getElementById("cliches-grid");
  const stoplistGridEl = document.getElementById("stoplist-grid");
  const searchInput = document.getElementById("cliche-search");

  const categories = ["Все", ...new Set(CLICHES_DB.map(c => c.category))];
  let activeCategory = "Все";

  function renderFilters() {
    filtersEl.innerHTML = categories.map(cat => `
      <button class="filter-chip ${cat === activeCategory ? "active" : ""}" data-cat="${cat}">${cat}</button>
    `).join("");

    filtersEl.querySelectorAll(".filter-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        activeCategory = chip.dataset.cat;
        renderFilters();
        renderCliches();
      });
    });
  }

  function renderCliches() {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = CLICHES_DB.filter(item => {
      const matchCat = activeCategory === "Все" || item.category === activeCategory;
      const matchQuery = !query ||
        item.template.toLowerCase().includes(query) ||
        item.sample.toLowerCase().includes(query) ||
        item.whenToUse.toLowerCase().includes(query) ||
        item.tag.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });

    if (filtered.length === 0) {
      clichesGridEl.innerHTML = `<p class="muted">Ничего не найдено. Попробуй изменить поисковый запрос.</p>`;
      return;
    }

    clichesGridEl.innerHTML = filtered.map(item => `
      <div class="cliche-card" data-copy="${item.template.replace(/"/g, "&quot;")}" title="Нажми, чтобы скопировать шаблон">
        <div>
          <div class="cliche-meta">
            <span class="cliche-cat">${item.category}</span>
            <span class="cliche-tag">${item.tag}</span>
          </div>
          <div class="cliche-when"><strong>Когда брать:</strong> ${item.whenToUse}</div>
          <p class="cliche-template">${item.template}</p>
        </div>
        <p class="cliche-sample"><strong>Как звучит в тексте:</strong> ${item.sample}</p>
      </div>
    `).join("");

    clichesGridEl.querySelectorAll(".cliche-card").forEach(card => {
      card.addEventListener("click", () => {
        navigator.clipboard.writeText(card.dataset.copy);
        showToast("Шаблон клише скопирован!");
      });
    });
  }

  function renderStoplist() {
    stoplistGridEl.innerHTML = STOPLIST_DB.map(item => `
      <div class="stop-card">
        <div class="stop-bad">✕ Не писать: ${item.bad}</div>
        <p class="stop-why">${item.why}</p>
        <div class="stop-good">✓ Замена: ${item.good}</div>
      </div>
    `).join("");
  }

  searchInput.addEventListener("input", renderCliches);
  renderFilters();
  renderCliches();
  renderStoplist();

  // --- ВКЛАДКА 4: Переключение 3 этапов тренажёра ---
  const stageBtns = document.querySelectorAll(".stage-btn");
  const stagePanels = document.querySelectorAll(".stage-panel");

  stageBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      stageBtns.forEach(b => b.classList.remove("active"));
      stagePanels.forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`stage-${btn.dataset.stage}`).classList.add("active");
    });
  });

  // --- ЭТАП 1: Сборка скелета из 6 абзацев ---
  let currentPuzzle = [];
  let puzzleChecked = false;
  const puzzleListEl = document.getElementById("puzzle-list");
  const puzzleResultEl = document.getElementById("puzzle-result");

  function initPuzzle() {
    puzzleChecked = false;
    puzzleResultEl.innerHTML = "";
    currentPuzzle = [...SKELETON_PUZZLE_DATA];
    // Гарантированно перемешиваем
    for (let i = currentPuzzle.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [currentPuzzle[i], currentPuzzle[j]] = [currentPuzzle[j], currentPuzzle[i]];
    }
    if (currentPuzzle.every((item, idx) => item.correctPos === idx + 1)) {
      [currentPuzzle[0], currentPuzzle[1]] = [currentPuzzle[1], currentPuzzle[0]];
    }
    renderPuzzle();
  }

  function renderPuzzle() {
    puzzleListEl.innerHTML = currentPuzzle.map((item, idx) => {
      const isRight = puzzleChecked && item.correctPos === idx + 1;
      const isWrong = puzzleChecked && item.correctPos !== idx + 1;
      return `
        <div class="puzzle-item ${isRight ? "correct" : ""} ${isWrong ? "wrong" : ""}">
          <div class="puzzle-controls">
            <span class="pos-badge">№ ${idx + 1}</span>
            <div class="move-btns">
              <button class="move-btn" data-dir="-1" data-idx="${idx}" ${idx === 0 ? "disabled" : ""} title="Поднять выше">↑</button>
              <button class="move-btn" data-dir="1" data-idx="${idx}" ${idx === currentPuzzle.length - 1 ? "disabled" : ""} title="Опустить ниже">↓</button>
            </div>
          </div>
          <div>
            <p class="puzzle-text">${item.text}</p>
            ${puzzleChecked ? `
              <p class="puzzle-explain">
                ${isRight
                  ? `✓ Верно! Это <strong>${item.role}</strong>. ${item.why}`
                  : `✕ Сейчас этот блок стоит на месте № ${idx + 1}, но на самом деле это <strong>${item.role}</strong>. ${item.why}`
                }
              </p>
            ` : ""}
          </div>
        </div>
      `;
    }).join("");

    puzzleListEl.querySelectorAll(".move-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        const dir = Number(btn.dataset.dir);
        const target = idx + dir;
        if (target < 0 || target >= currentPuzzle.length) return;
        [currentPuzzle[idx], currentPuzzle[target]] = [currentPuzzle[target], currentPuzzle[idx]];
        puzzleChecked = false;
        puzzleResultEl.innerHTML = "";
        renderPuzzle();
      });
    });
  }

  document.getElementById("check-puzzle-btn").addEventListener("click", () => {
    puzzleChecked = true;
    renderPuzzle();
    const rightCount = currentPuzzle.filter((item, idx) => item.correctPos === idx + 1).length;
    puzzleResultEl.innerHTML = `
      <div class="quiz-feedback" style="margin-top: 14px; background: ${rightCount === 6 ? "var(--accent-soft)" : "var(--primary-soft)"};">
        <strong>Результат: ${rightCount} из 6 абзацев на своих местах.</strong>
        ${rightCount === 6
          ? " Идеально! Логика композиции освоена полностью — можно переходить ко 2-му этапу."
          : " Подними или опусти выделенные красным блоки стрелками и проверь ещё раз."}
      </div>
    `;
  });

  document.getElementById("shuffle-skeleton-btn").addEventListener("click", initPuzzle);
  initPuzzle();

  // --- ЭТАП 2: Тренажёр мостиков ---
  let quizIdx = 0;
  let quizScore = 0;
  const quizContainer = document.getElementById("quiz-container");
  const quizProgress = document.getElementById("quiz-progress");

  function renderBridgeQuiz() {
    if (quizIdx >= BRIDGE_QUIZ_DATA.length) {
      quizProgress.textContent = "Этап пройден";
      quizContainer.innerHTML = `
        <div class="quiz-feedback" style="background: var(--accent-soft);">
          <p style="font-size: 16px; font-weight: 700; margin-bottom: 6px;">Отлично! Правильных ответов: ${quizScore} из ${BRIDGE_QUIZ_DATA.length}</p>
          <p style="margin-bottom: 12px;">Теперь можно переходить на Этап 3 и попробовать собрать свой собственный каркас по подсказкам.</p>
          <button id="restart-bridge-quiz" class="btn-primary">Пройти ещё раз</button>
        </div>
      `;
      document.getElementById("restart-bridge-quiz").addEventListener("click", () => {
        quizIdx = 0;
        quizScore = 0;
        renderBridgeQuiz();
      });
      return;
    }

    const q = BRIDGE_QUIZ_DATA[quizIdx];
    quizProgress.textContent = `Задание ${quizIdx + 1} из ${BRIDGE_QUIZ_DATA.length}`;

    quizContainer.innerHTML = `
      <div class="quiz-context">
        <p style="margin-bottom: 8px;">${q.contextBefore}</p>
        <span class="quiz-gap">${q.gapLabel}</span>
      </div>
      <p class="quiz-question">${q.question}</p>
      <div class="quiz-options">
        ${q.options.map((opt, idx) => `<button class="quiz-opt" data-idx="${idx}">${opt}</button>`).join("")}
      </div>
      <div id="quiz-fb"></div>
    `;

    const optBtns = quizContainer.querySelectorAll(".quiz-opt");
    optBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const chosen = Number(btn.dataset.idx);
        optBtns.forEach(b => b.disabled = true);
        if (chosen === q.correct) {
          btn.classList.add("correct");
          quizScore++;
        } else {
          btn.classList.add("wrong");
          optBtns[q.correct].classList.add("correct");
        }
        document.getElementById("quiz-fb").innerHTML = `
          <div class="quiz-feedback">
            <p style="margin-bottom: 10px;">${q.explanation}</p>
            <button id="next-bridge-btn" class="btn-primary">Следующее задание →</button>
          </div>
        `;
        document.getElementById("next-bridge-btn").addEventListener("click", () => {
          quizIdx++;
          renderBridgeQuiz();
        });
      });
    });
  }

  renderBridgeQuiz();

  // --- ЭТАП 3: Пошаговый конструктор с автосохранением и подсказками ---
  let builderMode = 6;
  const builderTopicSel = document.getElementById("builder-topic");
  const builderFieldsEl = document.getElementById("builder-fields");
  const wordCounterEl = document.getElementById("builder-words");
  const wordProgressEl = document.getElementById("word-progress-bar");

  builderTopicSel.innerHTML = BUILDER_TOPICS_DATA.map((t, i) => `<option value="${i}">${t.title}</option>`).join("");

  function getStorageKey() {
    return `is_draft_t${builderTopicSel.value}_m${builderMode}`;
  }

  function countFipiWords(text) {
    const cleaned = text
      .replace(/[«»"()—–,:;!?]/g, " ")
      .replace(/\s-\s/g, " ")
      .trim();
    if (!cleaned) return 0;

    const tokens = cleaned.split(/\s+/);
    let count = 0;

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (!/[а-яА-ЯёЁa-zA-Z]/.test(token)) continue;

      if (/^[А-ЯЁ]\.([А-ЯЁ]\.)?$/.test(token) && i + 1 < tokens.length && /^[А-ЯЁ][а-яё-]+$/.test(tokens[i + 1])) {
        count += 1;
        i += 1;
        continue;
      }
      if (/^[А-ЯЁ]\.$/.test(token) && i + 2 < tokens.length && /^[А-ЯЁ]\.$/.test(tokens[i + 1]) && /^[А-ЯЁ][а-яё-]+$/.test(tokens[i + 2])) {
        count += 1;
        i += 2;
        continue;
      }
      count += 1;
    }
    return count;
  }

  function updateWordsAndSave() {
    const textareas = Array.from(builderFieldsEl.querySelectorAll("textarea"));
    const values = textareas.map(ta => ta.value);
    localStorage.setItem(getStorageKey(), JSON.stringify(values));

    const total = countFipiWords(values.join(" "));
    wordCounterEl.textContent = total;
    const pct = Math.min(100, Math.round((total / 350) * 100));
    wordProgressEl.style.width = `${pct}%`;
    wordProgressEl.classList.toggle("good", total >= 350);
  }

  function getHintForBlock(topicObj, mode, idx) {
    const h = topicObj.hints;
    if (mode === 6) {
      const map6 = [
        `${h.intro} ${h.thesis}`,
        h.arg1,
        h.bridge,
        h.arg2,
        h.compare,
        h.outro
      ];
      return map6[idx] || "";
    } else {
      const map7 = [h.intro, h.thesis, h.arg1, h.bridge, h.arg2, h.compare, h.outro];
      return map7[idx] || "";
    }
  }

  function renderBuilder() {
    const blocks = STRUCTURE_PLANS[builderMode];
    const topicObj = BUILDER_TOPICS_DATA[Number(builderTopicSel.value)];
    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem(getStorageKey()) || "[]");
    } catch (e) {
      saved = [];
    }

    builderFieldsEl.innerHTML = blocks.map((block, idx) => {
      const relevantCliches = CLICHES_DB.filter(c =>
        c.paraKeys.some(k => block.paraKeys.includes(k))
      );
      const hintText = getHintForBlock(topicObj, builderMode, idx);

      return `
        <div class="field-group">
          <div class="field-top">
            <label for="bfield-${idx}">${block.num}. ${block.title} <span class="muted small">(${block.words})</span></label>
            <div class="field-tools">
              <select class="quick-insert" data-target="bfield-${idx}">
                <option value="">+ Вставить клише для этого абзаца...</option>
                ${relevantCliches.map(c => `<option value="${c.template.replace(/"/g, "&quot;")}">${c.tag}: ${c.template.slice(0, 42)}...</option>`).join("")}
              </select>
              <button type="button" class="hint-toggle-btn" data-hint="bhint-${idx}">Подсмотреть пример</button>
            </div>
          </div>
          <p class="field-prompt"><strong>Подсказка:</strong> ${block.goal}</p>
          <div id="bhint-${idx}" class="field-hint-box">
            <strong>Образец для этой темы:</strong> ${hintText}
          </div>
          <textarea id="bfield-${idx}" placeholder="Напиши этот абзац своими словами, опираясь на подсказку и клише...">${saved[idx] || ""}</textarea>
        </div>
      `;
    }).join("");

    builderFieldsEl.querySelectorAll(".quick-insert").forEach(sel => {
      sel.addEventListener("change", () => {
        if (!sel.value) return;
        const ta = document.getElementById(sel.dataset.target);
        ta.value = ta.value ? `${ta.value.trim()} ${sel.value}` : sel.value;
        sel.value = "";
        updateWordsAndSave();
      });
    });

    builderFieldsEl.querySelectorAll(".hint-toggle-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const box = document.getElementById(btn.dataset.hint);
        const isOpen = box.classList.toggle("open");
        btn.textContent = isOpen ? "Скрыть пример" : "Подсмотреть пример";
      });
    });

    builderFieldsEl.querySelectorAll("textarea").forEach(ta => {
      ta.addEventListener("input", updateWordsAndSave);
    });

    updateWordsAndSave();
  }

  document.querySelectorAll(".builder-mode-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".builder-mode-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      builderMode = Number(btn.dataset.bmode);
      renderBuilder();
    });
  });

  builderTopicSel.addEventListener("change", renderBuilder);

  document.getElementById("copy-skeleton-btn").addEventListener("click", () => {
    const topic = BUILDER_TOPICS_DATA[Number(builderTopicSel.value)].title;
    const paragraphs = Array.from(builderFieldsEl.querySelectorAll("textarea"))
      .map(ta => ta.value.trim())
      .filter(Boolean);

    if (paragraphs.length === 0) {
      showToast("Сначала заполни хотя бы один абзац");
      return;
    }
    navigator.clipboard.writeText(`Тема: ${topic}\n\n${paragraphs.join("\n\n")}`);
    showToast("Текст сочинения скопирован!");
  });

  document.getElementById("clear-skeleton-btn").addEventListener("click", () => {
    localStorage.removeItem(getStorageKey());
    builderFieldsEl.querySelectorAll("textarea").forEach(ta => ta.value = "");
    updateWordsAndSave();
    showToast("Черновик очищен");
  });

  renderBuilder();
});