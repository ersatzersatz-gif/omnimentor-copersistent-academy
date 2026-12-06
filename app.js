/* ==========================================================================
   OmniMentor Core Application Controller, Accessibility I/O & Co-Persistence
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "omnimentor_copersist_v1";

  const AVATAR_PRESETS = [
    {
      label: "Dr. Amina (Afro-Diasporic Mentor)",
      cfg: { name: "Dr. Amina", archetype: "human", heritage: "afro-diasporic", skinTone: "#6b3e26", ageGroup: "educator", hairStyle: "locs-braids", hairColor: "#1b1716", outfit: "woven-traditional", outfitColor: "#2b6cb0", accentColor: "#f6ad55", eyewear: "scholar-frames" }
    },
    {
      label: "Elder Tahoma (Indigenous Scholar)",
      cfg: { name: "Elder Tahoma", archetype: "human", heritage: "indigenous-first-nations", skinTone: "#9c5f3c", ageGroup: "wise-elder", hairStyle: "twin-braids", hairColor: "#cbd5e1", outfit: "woven-traditional", outfitColor: "#744210", accentColor: "#4fd1c5", eyewear: "none" }
    },
    {
      label: "Aether-9 (Empathetic Android)",
      cfg: { name: "Aether-9", archetype: "android", heritage: "synth-iridescent", skinTone: "#94a3b8", ageGroup: "educator", hairStyle: "cyber-crest", hairColor: "#4fd1c5", outfit: "exo-suit", outfitColor: "#1e293b", accentColor: "#4fd1c5", eyewear: "ar-visor" }
    },
    {
      label: "Mateo (Youth Peer Buddy)",
      cfg: { name: "Mateo", archetype: "human", heritage: "latine", skinTone: "#b97c50", ageGroup: "child-peer", hairStyle: "short-taper", hairColor: "#241914", outfit: "streetwear", outfitColor: "#0d9488", accentColor: "#ffd166", eyewear: "none" }
    },
    {
      label: "Prof. Mei-Ling (Systems Architect)",
      cfg: { name: "Prof. Mei-Ling", archetype: "human", heritage: "east-asian", skinTone: "#e6be9a", ageGroup: "professor", hairStyle: "top-bun", hairColor: "#18181b", outfit: "lab-coat", outfitColor: "#334155", accentColor: "#38bdf8", eyewear: "round-glasses" }
    },
    {
      label: "Dr. Arjun (Grid & Physics Sage)",
      cfg: { name: "Dr. Arjun", archetype: "human", heritage: "south-asian", skinTone: "#824f32", ageGroup: "professor", hairStyle: "turban", hairColor: "#1c1917", outfit: "academic-regalia", outfitColor: "#1e3a8a", accentColor: "#f59e0b", eyewear: "scholar-frames" }
    },
    {
      label: "Ustadha Layla (Ethics & Logic)",
      cfg: { name: "Layla", archetype: "human", heritage: "mena", skinTone: "#cfa07a", ageGroup: "educator", hairStyle: "hijab", hairColor: "#1f1a17", outfit: "cozy-sweater", outfitColor: "#4c1d95", accentColor: "#f6ad55", eyewear: "round-glasses" }
    },
    {
      label: "Nova-Bit (Child-Friendly Bot)",
      cfg: { name: "Nova-Bit", archetype: "companion-bot", heritage: "synth-iridescent", skinTone: "#e2e8f0", ageGroup: "child-peer", hairStyle: "cyber-crest", hairColor: "#38bdf8", outfit: "exo-suit", outfitColor: "#0f766e", accentColor: "#ffd166", eyewear: "none" }
    }
  ];

  const SKIN_SWATCHES = [
    "#361c12", "#4e2a1b", "#6b3e26", "#865236", "#9c5f3c", "#b97c50",
    "#cfa07a", "#e2b896", "#f1ceb1", "#f8dfd0", "#94a3b8", "#38bdf8"
  ];

  const state = {
    lang: "en-US",
    theme: "dark",
    activeCourseId: "robotics",
    depthIdx: 0,
    pivotIdx: 0,
    masteredIds: [],
    customCourses: [],
    maslow: { physiological: 7, safety: 7, belonging: 8, esteem: 8, actualization: 9 },
    accessibility: {
      fontScale: 100,
      dyslexia: false,
      bionic: false,
      ruler: false,
      reducedMotion: false,
      switchScan: false,
      scanMs: 1800,
      dwellClick: false,
      sonify: false
    },
    ollamaUrl: "",
    avatar: Object.assign({}, AVATAR_PRESETS[0].cfg)
  };

  let sim3D = null;
  let avatar3D = null;
  let sonifier = null;
  let scanTimer = null;
  let scanIndex = 0;
  let dwellTimer = null;
  let broadcast = null;

  /* -------------------- Persistence & Co-Persistence Sync -------------------- */
  function loadState() {
    try {
      // Check URL Share Seed first
      if (window.location.hash && window.location.hash.startsWith("#seed=")) {
        const raw = decodeURIComponent(window.location.hash.slice(6));
        const parsed = JSON.parse(atob(raw));
        if (parsed && typeof parsed === "object") {
          Object.assign(state, parsed);
        }
      } else {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          Object.assign(state, parsed);
          if (parsed.avatar) state.avatar = Object.assign({}, AVATAR_PRESETS[0].cfg, parsed.avatar);
          if (parsed.accessibility) state.accessibility = Object.assign(state.accessibility, parsed.accessibility);
          if (parsed.maslow) state.maslow = Object.assign(state.maslow, parsed.maslow);
        }
      }
    } catch (_) {}
  }

  function saveState(skipBroadcast) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (!skipBroadcast && broadcast) {
        broadcast.postMessage({ type: "STATE_SYNC", payload: state });
      }
    } catch (_) {}
  }

  function initCoPersistenceChannel() {
    if ("BroadcastChannel" in window) {
      broadcast = new BroadcastChannel("omnimentor-copersist");
      broadcast.onmessage = (ev) => {
        if (ev.data && ev.data.type === "STATE_SYNC") {
          Object.assign(state, ev.data.payload);
          applyAllStateToUI();
          logCoPersist("Co-persistent peer tab synchronized.");
        }
      };
    }
  }

  function logCoPersist(msg) {
    const el = document.getElementById("copersist-log");
    if (el) {
      const ts = new Date().toLocaleTimeString();
      el.textContent = `[${ts}] ${msg}\n` + el.textContent.slice(0, 600);
    }
  }

  /* -------------------- Helpers -------------------- */
  function getAllCourses() {
    return OmniCurriculum.CORE_COURSES.concat(state.customCourses || []);
  }

  function getActiveCourse() {
    const all = getAllCourses();
    return all.find((c) => c.id === state.activeCourseId) || all[0];
  }

  function formatBionic(text) {
    if (!state.accessibility.bionic) return escapeHTML(text).replace(/\n/g, "<br>");
    return escapeHTML(text)
      .split(/(\s+)/)
      .map((tok) => {
        if (/^\s+$/.test(tok) || tok.length < 2) return tok;
        const cut = Math.ceil(tok.length * 0.45);
        return `<b class="bionic-lead">${tok.slice(0, cut)}</b>${tok.slice(cut)}`;
      })
      .join("")
      .replace(/\n/g, "<br>");
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function setMentorSpeech(text, autoSpeak) {
    const box = document.getElementById("mentor-speech");
    if (box) box.textContent = text;
    if (autoSpeak) speakText(text);
  }

  /* -------------------- Speech Synthesis (TTS) & Voice Input (STT) -------------------- */
  function populateVoices() {
    if (!("speechSynthesis" in window)) return;
    const sel = document.getElementById("av-voice-select");
    if (!sel) return;
    const voices = window.speechSynthesis.getVoices();
    const prev = sel.value;
    sel.innerHTML = `<option value="">Auto-Match Language (${state.lang})</option>`;
    voices.forEach((v, idx) => {
      const opt = document.createElement("option");
      opt.value = String(idx);
      opt.textContent = `${v.name} (${v.lang})`;
      sel.appendChild(opt);
    });
    if (prev) sel.value = prev;
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) {
      avatar3D.speaking = true;
      setTimeout(() => { avatar3D.speaking = false; }, 2200);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = state.lang;
    utter.rate = Number(state.avatar.voiceRate || 1.0);
    utter.pitch = Number(state.avatar.voicePitch || 1.0);

    const sel = document.getElementById("av-voice-select");
    const voices = window.speechSynthesis.getVoices();
    if (sel && sel.value !== "" && voices[Number(sel.value)]) {
      utter.voice = voices[Number(sel.value)];
    } else {
      const langPrefix = state.lang.split("-")[0];
      const match = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix.toLowerCase()));
      if (match) utter.voice = match;
    }

    utter.onstart = () => { if (avatar3D) avatar3D.speaking = true; };
    utter.onend = () => { if (avatar3D) avatar3D.speaking = false; };
    utter.onerror = () => { if (avatar3D) avatar3D.speaking = false; };
    window.speechSynthesis.speak(utter);
  }

  function startVoiceInput() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setMentorSpeech("Browser speech recognition is unavailable offline on this engine—type anytime in the chat box or use Single-Switch / Keyboard controls!", false);
      return;
    }
    const rec = new SR();
    rec.lang = state.lang;
    rec.interimResults = false;
    setMentorSpeech("Listening... Speak a question or command ('rotate left', 'zoom in', 'explain simpler', 'sanctuary', or 'teach me ...')!", false);
    rec.onresult = (ev) => {
      const transcript = ev.results[0][0].transcript || "";
      handleVoiceOrChatCommand(transcript, true);
    };
    rec.onerror = () => {
      setMentorSpeech("I didn't catch clear audio—feel free to try again or type your request below.", false);
    };
    rec.start();
  }

  async function handleVoiceOrChatCommand(input, fromVoice) {
    const clean = input.trim();
    if (!clean) return;
    appendChat("learner", clean);

    const low = clean.toLowerCase();
    if (low.includes("rotate left")) { sim3D.yaw -= 0.35; setMentorSpeech("Rotated the 3D model left for you!", fromVoice); return; }
    if (low.includes("rotate right")) { sim3D.yaw += 0.35; setMentorSpeech("Rotated the 3D model right!", fromVoice); return; }
    if (low.includes("zoom in")) { sim3D.zoom = Math.min(3.0, sim3D.zoom * 1.25); setMentorSpeech("Zoomed closer into the 3D structure.", fromVoice); return; }
    if (low.includes("zoom out")) { sim3D.zoom = Math.max(0.45, sim3D.zoom * 0.8); setMentorSpeech("Zoomed out for the big-picture view.", fromVoice); return; }
    if (low.includes("sanctuary") || low.includes("stressed") || low.includes("tired")) {
      switchTab("maslow");
      setMentorSpeech("Opening your Sanctuary & Thriving space. Your well-being always comes first.", true);
      return;
    }

    const course = getActiveCourse();
    const reply = await OmniCurriculum.generateMentorReply(
      clean,
      course,
      state.depthIdx,
      state.avatar,
      state.lang,
      state.ollamaUrl
    );
    appendChat("mentor", reply);
    setMentorSpeech(reply, fromVoice);
  }

  function appendChat(role, text) {
    const log = document.getElementById("chat-log");
    if (!log) return;
    const div = document.createElement("div");
    div.className = "msg " + role;
    div.textContent = (role === "mentor" ? `${state.avatar.name}: ` : "You: ") + text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  /* -------------------- Rendering UI Sections -------------------- */
  function applyLocalization() {
    const s = OmniI18n.getStrings(state.lang);
    document.documentElement.lang = state.lang;
    document.documentElement.dir = OmniI18n.isRTL(state.lang) ? "rtl" : "ltr";

    const map = {
      "app-title": s.appTitle,
      "app-sub": s.appSub,
      "tab-learn-lbl": s.tabLearn,
      "tab-avatar-lbl": s.tabAvatar,
      "tab-research-lbl": s.tabResearch,
      "tab-maslow-lbl": s.tabMaslow,
      "tab-access-lbl": s.tabAccess,
      "btn-speak-lbl": s.speakBtn,
      "btn-voice-lbl": s.listenBtn,
      "btn-pivot-lbl": s.pivotBtn,
      "btn-design-course": s.designBtn
    };
    Object.keys(map).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = map[id];
    });
    const inp = document.getElementById("custom-subject-input");
    if (inp) inp.placeholder = s.designPlaceholder;
  }

  function renderCourseStrip() {
    const strip = document.getElementById("course-strip");
    if (!strip) return;
    strip.innerHTML = "";
    getAllCourses().forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pillar-card" + (c.id === state.activeCourseId ? " selected" : "");
      const done = state.masteredIds.includes(c.id) ? " ★ Mastered" : "";
      btn.innerHTML = `<div class="pillar-tag">${escapeHTML(c.tag)}${done}</div><div class="pillar-name">${escapeHTML(c.title)}</div>`;
      btn.addEventListener("click", () => {
        state.activeCourseId = c.id;
        state.pivotIdx = 0;
        renderCourseStrip();
        renderActiveLesson();
        saveState();
      });
      strip.appendChild(btn);
    });

    const badge = document.getElementById("mastery-badge");
    if (badge) {
      badge.textContent = `Mastered: ${state.masteredIds.length} | Zero Failures`;
    }
  }

  function renderActiveLesson() {
    const course = getActiveCourse();
    if (!course) return;

    if (sim3D) {
      sim3D.setScene(course.scene, course.customTopic || course.title, course.customLabels);
    }

    document.getElementById("lesson-title").textContent = course.title;
    document.getElementById("lesson-summary").textContent = course.summary;
    document.getElementById("label-slider-a").textContent = course.sliderALabel || "Parameter A";
    document.getElementById("label-slider-b").textContent = course.sliderBLabel || "Parameter B";

    const liveBadge = document.getElementById("live-web-badge");
    if (liveBadge) {
      liveBadge.textContent = course.sourceUrl ? `Grounded Open Web Source: ${course.sourceUrl}` : "100% Off-Grid Ready Module";
    }

    // Depth Chips
    const depthBar = document.getElementById("depth-bar");
    depthBar.innerHTML = "";
    OmniCurriculum.DEPTH_LABELS.forEach((lbl, idx) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "depth-chip" + (idx === state.depthIdx ? " active" : "");
      chip.textContent = lbl;
      chip.addEventListener("click", () => {
        state.depthIdx = idx;
        renderActiveLesson();
        saveState();
      });
      depthBar.appendChild(chip);
    });

    // Lesson Explanation
    const contentEl = document.getElementById("lesson-content");
    contentEl.innerHTML = formatBionic(course.levels[state.depthIdx] || course.levels[0]);

    // Zero-Failure Mastery Check
    document.getElementById("scenario-prompt").textContent = course.scenario.prompt;
    const choicesEl = document.getElementById("scenario-choices");
    const pivotBox = document.getElementById("pivot-box");
    pivotBox.style.display = "none";
    choicesEl.innerHTML = "";

    course.scenario.options.forEach((opt) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "choice-btn";
      b.textContent = opt.text;
      b.addEventListener("click", () => {
        pivotBox.style.display = "block";
        if (opt.mastery) {
          b.classList.add("mastered");
          if (!state.masteredIds.includes(course.id)) {
            state.masteredIds.push(course.id);
            renderCourseStrip();
            saveState();
          }
          pivotBox.innerHTML = `<strong>Mastery Unlocked!</strong> ${escapeHTML(opt.praise)}`;
          setMentorSpeech(opt.praise, false);
        } else {
          // ZERO FAILURE: Validate intuition & pivot instruction immediately!
          b.classList.add("pivoted");
          const pivotMsg = course.pivots[state.pivotIdx % course.pivots.length];
          state.pivotIdx++;
          pivotBox.innerHTML =
            `<strong>Zero-Failure Pedagogical Pivot:</strong> ${escapeHTML(opt.diagnosis)}<br><br>` +
            `<em>New Teaching Angle:</em> ${escapeHTML(pivotMsg)}`;
          setMentorSpeech(`${opt.diagnosis} Let's look at it from a clearer angle: ${pivotMsg}`, false);
        }
      });
      choicesEl.appendChild(b);
    });
  }

  function triggerManualPivot() {
    const course = getActiveCourse();
    const pivotMsg = course.pivots[state.pivotIdx % course.pivots.length];
    state.pivotIdx++;
    const pivotBox = document.getElementById("pivot-box");
    if (pivotBox) {
      pivotBox.style.display = "block";
      pivotBox.innerHTML = `<strong>Fresh Angle #${state.pivotIdx} (Infinite Patience Mode):</strong> ${escapeHTML(pivotMsg)}`;
    }
    setMentorSpeech(pivotMsg, false);
  }

  /* -------------------- Avatar Studio Controls -------------------- */
  function initAvatarStudioUI() {
    const presetStrip = document.getElementById("preset-strip");
    presetStrip.innerHTML = "";
    AVATAR_PRESETS.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-sm";
      btn.textContent = p.label;
      btn.addEventListener("click", () => {
        Object.assign(state.avatar, p.cfg);
        syncAvatarInputsFromState();
        avatar3D.setConfig(state.avatar);
        document.getElementById("avatar-name-badge").textContent = state.avatar.name;
        saveState();
      });
      presetStrip.appendChild(btn);
    });

    const swatchRow = document.getElementById("skin-swatches");
    swatchRow.innerHTML = "";
    SKIN_SWATCHES.forEach((hex) => {
      const sw = document.createElement("button");
      sw.type = "button";
      sw.className = "color-swatch";
      sw.style.backgroundColor = hex;
      sw.title = hex;
      sw.setAttribute("aria-label", "Complexion tone " + hex);
      sw.addEventListener("click", () => {
        state.avatar.skinTone = hex;
        document.getElementById("av-skin-color").value = hex;
        avatar3D.setConfig(state.avatar);
        saveState();
      });
      swatchRow.appendChild(sw);
    });

    const bindings = [
      ["av-name", "name"],
      ["av-archetype", "archetype"],
      ["av-heritage", "heritage"],
      ["av-skin-color", "skinTone"],
      ["av-age", "ageGroup"],
      ["av-hair", "hairStyle"],
      ["av-hair-color", "hairColor"],
      ["av-outfit", "outfit"],
      ["av-outfit-color", "outfitColor"],
      ["av-accent-color", "accentColor"],
      ["av-eyewear", "eyewear"],
      ["av-voice-rate", "voiceRate"],
      ["av-voice-pitch", "voicePitch"]
    ];

    bindings.forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => {
        state.avatar[key] = el.value;
        avatar3D.setConfig(state.avatar);
        document.getElementById("avatar-name-badge").textContent = state.avatar.name;
        saveState();
      });
    });

    document.getElementById("btn-test-voice").addEventListener("click", () => {
      speakText(`Hello! I am ${state.avatar.name}, your custom co-persistent instructor. Together, we can master any subject at your pace!`);
    });
  }

  function syncAvatarInputsFromState() {
    const map = {
      "av-name": state.avatar.name,
      "av-archetype": state.avatar.archetype,
      "av-heritage": state.avatar.heritage,
      "av-skin-color": state.avatar.skinTone,
      "av-age": state.avatar.ageGroup,
      "av-hair": state.avatar.hairStyle,
      "av-hair-color": state.avatar.hairColor,
      "av-outfit": state.avatar.outfit,
      "av-outfit-color": state.avatar.outfitColor,
      "av-accent-color": state.avatar.accentColor,
      "av-eyewear": state.avatar.eyewear,
      "av-voice-rate": state.avatar.voiceRate,
      "av-voice-pitch": state.avatar.voicePitch
    };
    Object.keys(map).forEach((id) => {
      const el = document.getElementById(id);
      if (el && map[id] !== undefined) el.value = map[id];
    });
    document.getElementById("avatar-name-badge").textContent = state.avatar.name;
  }

  /* -------------------- Maslow Sanctuary & Income Engine -------------------- */
  function renderMaslowSection() {
    const diag = OmniMaslow.diagnoseNeeds(state.maslow);
    const diagEl = document.getElementById("maslow-diagnosis");
    if (diagEl) {
      diagEl.textContent = diag.modeRecommendation;
      // Automatically shift to gentle depth 0 if severe physiological/safety stress detected
      if (diag.lowestVal <= 3 && state.depthIdx > 1) {
        state.depthIdx = 0;
        renderActiveLesson();
      }
    }

    const pb = document.getElementById("maslow-playbook");
    if (pb) {
      pb.innerHTML = "";
      OmniMaslow.MASLOW_TIERS.forEach((tier) => {
        const card = document.createElement("div");
        card.className = "maslow-tier";
        card.style.borderInlineStartColor = tier.color;
        card.innerHTML =
          `<strong>${escapeHTML(tier.name)}</strong>` +
          `<div style="font-size:0.82rem;color:var(--text-muted);margin:0.2rem 0 0.45rem;">${escapeHTML(tier.prompt)}</div>` +
          `<ul style="margin:0;padding-inline-start:1.2rem;font-size:0.84rem;">` +
          tier.quickActions.map((a) => `<li style="margin-bottom:0.25rem;">${escapeHTML(a)}</li>`).join("") +
          `</ul>`;
        pb.appendChild(card);
      });
    }
  }

  /* -------------------- Accessibility & Switch/Dwell I/O -------------------- */
  function applyAccessibility() {
    const acc = state.accessibility;
    document.documentElement.style.setProperty("--font-scale", String((acc.fontScale || 100) / 100));
    document.body.classList.toggle("dyslexia-mode", !!acc.dyslexia);
    document.body.classList.toggle("reading-ruler-on", !!acc.ruler);
    document.body.classList.toggle("reduced-motion", !!acc.reducedMotion);

    if (sonifier) sonifier.enabled = !!acc.sonify;

    // Single-Switch Auto-Scanner
    if (scanTimer) {
      clearInterval(scanTimer);
      scanTimer = null;
      document.querySelectorAll(".switch-scan-target").forEach((el) => el.classList.remove("switch-scan-target"));
    }
    if (acc.switchScan) {
      scanTimer = setInterval(() => {
        const focusables = Array.from(
          document.querySelectorAll("button:not([disabled]), select, input, a[href], canvas[tabindex]")
        ).filter((el) => el.offsetParent !== null);
        if (!focusables.length) return;
        document.querySelectorAll(".switch-scan-target").forEach((el) => el.classList.remove("switch-scan-target"));
        scanIndex = (scanIndex + 1) % focusables.length;
        const target = focusables[scanIndex];
        target.classList.add("switch-scan-target");
        target.focus({ preventScroll: false });
      }, Number(acc.scanMs || 1800));
    }
  }

  function initAccessibilityEvents() {
    // Reading Ruler Tracking
    window.addEventListener("mousemove", (e) => {
      if (state.accessibility.ruler) {
        const ruler = document.getElementById("reading-ruler");
        if (ruler) ruler.style.top = (e.clientY - 20) + "px";
      }
    });

    // Dwell-Click (Hover for 1.1s to click without pressing mouse button!)
    const ring = document.getElementById("dwell-ring");
    document.addEventListener("mouseover", (e) => {
      if (!state.accessibility.dwellClick) return;
      const clickable = e.target.closest("button, .nav-tab, .pillar-card, .choice-btn, .depth-chip");
      if (!clickable) return;
      clearTimeout(dwellTimer);
      if (ring) {
        const r = clickable.getBoundingClientRect();
        ring.style.left = (r.left + r.width * 0.5) + "px";
        ring.style.top = (r.top + r.height * 0.5) + "px";
        ring.style.display = "block";
      }
      dwellTimer = setTimeout(() => {
        if (ring) ring.style.display = "none";
        clickable.click();
      }, 1150);
    });
    document.addEventListener("mouseout", () => {
      clearTimeout(dwellTimer);
      if (ring) ring.style.display = "none";
    });
  }

  /* -------------------- Navigation Tabs -------------------- */
  function switchTab(tabKey) {
    const keys = ["learn", "avatar", "research", "maslow", "access"];
    keys.forEach((k) => {
      const btn = document.getElementById("tab-" + k);
      const sec = document.getElementById("view-" + k);
      const active = k === tabKey;
      if (btn) btn.setAttribute("aria-selected", active ? "true" : "false");
      if (sec) sec.classList.toggle("active", active);
    });
    if (tabKey === "learn" && sim3D) {
      setTimeout(() => sim3D.resize(), 30);
    }
  }

  function updateNetworkIndicator() {
    const online = navigator.onLine;
    const dot = document.getElementById("net-dot");
    const lbl = document.getElementById("net-status-label");
    if (dot) dot.classList.toggle("offline", !online);
    if (lbl) lbl.textContent = online ? "Online + Off-Grid Ready" : "Off-Grid Autonomous Mode";
  }

  function applyAllStateToUI() {
    document.documentElement.setAttribute("data-theme", state.theme === "dark" ? "" : state.theme);
    document.getElementById("theme-select").value = state.theme;
    document.getElementById("lang-select").value = state.lang;
    applyLocalization();
    syncAvatarInputsFromState();
    if (avatar3D) avatar3D.setConfig(state.avatar);
    applyAccessibility();
    renderCourseStrip();
    renderActiveLesson();
    renderMaslowSection();
  }

  /* -------------------- Bootstrapping -------------------- */
  window.addEventListener("DOMContentLoaded", () => {
    loadState();
    initCoPersistenceChannel();

    sonifier = new OmniEngine3D.SpatialSonifier();
    avatar3D = new OmniEngine3D.Avatar3DStudio(document.getElementById("avatar-canvas"));
    avatar3D.setConfig(state.avatar);

    sim3D = new OmniEngine3D.Sim3DEngine(
      document.getElementById("sim3d-canvas"),
      sonifier,
      (node) => {
        const insp = document.getElementById("node-inspector-text");
        if (insp) insp.textContent = `${node.label}: ${node.detail}`;
        setMentorSpeech(`${node.label} — ${node.detail}`, false);
      }
    );

    // Language Dropdown
    const langSel = document.getElementById("lang-select");
    OmniI18n.LANGUAGES.forEach((l) => {
      const opt = document.createElement("option");
      opt.value = l.code;
      opt.textContent = l.label;
      langSel.appendChild(opt);
    });
    langSel.value = state.lang;
    langSel.addEventListener("change", () => {
      state.lang = langSel.value;
      applyLocalization();
      populateVoices();
      setMentorSpeech(OmniI18n.getStrings(state.lang).welcome, false);
      saveState();
    });

    // Theme Dropdown
    const themeSel = document.getElementById("theme-select");
    themeSel.value = state.theme;
    themeSel.addEventListener("change", () => {
      state.theme = themeSel.value;
      document.documentElement.setAttribute("data-theme", state.theme === "dark" ? "" : state.theme);
      saveState();
    });

    // Voices
    populateVoices();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = populateVoices;
    }

    // Tabs
    ["learn", "avatar", "research", "maslow", "access"].forEach((k) => {
      document.getElementById("tab-" + k).addEventListener("click", () => switchTab(k));
    });
    document.getElementById("quick-edit-avatar").addEventListener("click", () => switchTab("avatar"));

    // 3D Viewport Controls
    document.getElementById("btn-rot-left").addEventListener("click", () => { sim3D.yaw -= 0.28; });
    document.getElementById("btn-rot-right").addEventListener("click", () => { sim3D.yaw += 0.28; });
    document.getElementById("btn-zoom-in").addEventListener("click", () => { sim3D.zoom = Math.min(3.0, sim3D.zoom * 1.18); });
    document.getElementById("btn-zoom-out").addEventListener("click", () => { sim3D.zoom = Math.max(0.45, sim3D.zoom * 0.84); });
    document.getElementById("btn-explode").addEventListener("click", () => { sim3D.explode = sim3D.explode > 0.1 ? 0 : 0.65; });
    document.getElementById("btn-autorotate").addEventListener("click", () => { sim3D.autoRotate = !sim3D.autoRotate; });
    document.getElementById("btn-reset-cam").addEventListener("click", () => { sim3D.resetCamera(); });
    document.getElementById("btn-sonify").addEventListener("click", () => {
      state.accessibility.sonify = !state.accessibility.sonify;
      document.getElementById("acc-sonify").checked = state.accessibility.sonify;
      applyAccessibility();
      setMentorSpeech(
        state.accessibility.sonify
          ? "3D Spatial Audio Sonification ON: Hover or click 3D spheres to hear stereo pitch elevation!"
          : "3D Spatial Audio Sonification paused.",
        false
      );
    });

    document.getElementById("slider-a").addEventListener("input", (e) => { sim3D.paramA = Number(e.target.value); });
    document.getElementById("slider-b").addEventListener("input", (e) => { sim3D.paramB = Number(e.target.value); });

    // Mentor Audio & Pivot Controls
    document.getElementById("btn-speak").addEventListener("click", () => {
      const c = getActiveCourse();
      speakText(`${c.title}. ${c.levels[state.depthIdx]}`);
    });
    document.getElementById("btn-stop-speak").addEventListener("click", () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      if (avatar3D) avatar3D.speaking = false;
    });
    document.getElementById("btn-voice-in").addEventListener("click", startVoiceInput);
    document.getElementById("btn-instant-pivot").addEventListener("click", triggerManualPivot);
    document.getElementById("btn-next-pivot").addEventListener("click", triggerManualPivot);

    // Chat
    document.getElementById("btn-chat-send").addEventListener("click", () => {
      const inp = document.getElementById("chat-input");
      const val = inp.value;
      inp.value = "";
      handleVoiceOrChatCommand(val, false);
    });
    document.getElementById("chat-input").addEventListener("keydown", (e) => {
      if (e.key === "Enter") document.getElementById("btn-chat-send").click();
    });

    // Self-Designing Universal Subject Architect
    document.getElementById("btn-design-course").addEventListener("click", async () => {
      const inp = document.getElementById("custom-subject-input");
      const raw = inp.value.trim();
      if (!raw) return;
      setMentorSpeech(`Self-designing a custom 5-level interactive 3D course on "${raw}"... checking live open-access sources if online!`, false);
      const live = await OmniCurriculum.fetchLiveTopicKnowledge(raw, state.lang);
      const course = OmniCurriculum.synthesizeCustomCourse(raw, live);
      course.sourceUrl = live.sourceUrl || "";
      state.customCourses = state.customCourses.filter((c) => c.id !== course.id);
      state.customCourses.push(course);
      state.activeCourseId = course.id;
      state.depthIdx = 0;
      inp.value = "";
      renderCourseStrip();
      renderActiveLesson();
      saveState();
      setMentorSpeech(`Your custom 3D course on "${course.title}" is ready! Rotate its 3D concept sculpture or switch between all 5 mastery levels.`, false);
    });

    // Avatar Studio
    initAvatarStudioUI();

    // Research & Grant Studio
    document.getElementById("btn-research-search").addEventListener("click", async () => {
      const q = document.getElementById("research-query").value.trim() || "Embodied AI Agriculture";
      const out = document.getElementById("research-output");
      out.textContent = `Searching open scholarly knowledge for "${q}"...`;
      const live = await OmniCurriculum.fetchLiveTopicKnowledge(q, state.lang);
      if (live.online && (live.summary || live.papers.length)) {
        const lines = [
          `=== LIVE OPEN-SCIENCE DISCOVERY: ${q.toUpperCase()} ===`,
          live.summary ? `\nDomain Synthesis:\n${live.summary}` : "",
          live.papers.length
            ? `\nPeer-Reviewed OpenAlex Literature:\n` + live.papers.map((p, i) => `${i + 1}. ${p.title} (${p.year || "n.d."}) ${p.url}`).join("\n")
            : ""
        ];
        out.textContent = lines.join("\n");
      } else {
        out.textContent = `Off-Grid Research Synthesis for "${q}":\n• Define measurable baseline metrics & resource budgets.\n• Formulate 1 falsifiable causal hypothesis.\n• Design multi-seed ablation isolating each architectural module.\n(Reconnect to internet anytime to pull live arXiv/OpenAlex citations!)`;
      }
    });

    document.getElementById("btn-gen-paper").addEventListener("click", () => {
      document.getElementById("research-output").textContent = OmniCurriculum.generateResearchBlueprint(
        "paper",
        document.getElementById("res-domain").value,
        document.getElementById("res-problem").value,
        document.getElementById("res-impact").value
      );
    });

    document.getElementById("btn-gen-grant").addEventListener("click", () => {
      document.getElementById("research-output").textContent = OmniCurriculum.generateResearchBlueprint(
        "grant",
        document.getElementById("res-domain").value,
        document.getElementById("res-problem").value,
        document.getElementById("res-impact").value
      );
    });

    // Maslow Sliders & Breath Reset & Income Generator
    [
      ["m-phys", "physiological"],
      ["m-safe", "safety"],
      ["m-belong", "belonging"],
      ["m-esteem", "esteem"],
      ["m-actual", "actualization"]
    ].forEach(([id, key]) => {
      const sl = document.getElementById(id);
      sl.value = state.maslow[key];
      sl.addEventListener("input", () => {
        state.maslow[key] = Number(sl.value);
        renderMaslowSection();
        saveState();
      });
    });

    document.getElementById("btn-breath-reset").addEventListener("click", () => {
      sonifier.playBreathTone(261.63, 3.5);
      setMentorSpeech("Breathe in gently for 4 seconds... hold softly for 7... and release slowly for 8. You are safe, capable, and never behind.", true);
    });

    document.getElementById("btn-gen-income").addEventListener("click", () => {
      const course = getActiveCourse();
      const skillInput = document.getElementById("inc-skill").value.trim() || course.title;
      const bp = OmniMaslow.generateIncomeBlueprint({
        skill: skillInput,
        environment: document.getElementById("inc-env").value,
        hours: document.getElementById("inc-hours").value
      });
      document.getElementById("income-output").textContent = bp;
    });

    document.getElementById("btn-copy-income").addEventListener("click", () => {
      const txt = document.getElementById("income-output").textContent;
      if (navigator.clipboard && txt) navigator.clipboard.writeText(txt);
      setMentorSpeech("Copied your Livelihood & Outreach Blueprint to the clipboard!", false);
    });

    // Accessibility Bindings
    initAccessibilityEvents();
    const accChecks = [
      ["acc-dyslexia", "dyslexia"],
      ["acc-bionic", "bionic"],
      ["acc-ruler", "ruler"],
      ["acc-reduced-motion", "reducedMotion"],
      ["acc-switch-scan", "switchScan"],
      ["acc-dwell", "dwellClick"],
      ["acc-sonify", "sonify"]
    ];
    accChecks.forEach(([id, key]) => {
      const el = document.getElementById(id);
      el.checked = !!state.accessibility[key];
      el.addEventListener("change", () => {
        state.accessibility[key] = el.checked;
        applyAccessibility();
        renderActiveLesson();
        saveState();
      });
    });

    const fontSlider = document.getElementById("acc-font-scale");
    fontSlider.value = state.accessibility.fontScale || 100;
    fontSlider.addEventListener("input", () => {
      state.accessibility.fontScale = Number(fontSlider.value);
      applyAccessibility();
      saveState();
    });

    const ollamaInp = document.getElementById("ollama-url");
    ollamaInp.value = state.ollamaUrl || "";
    ollamaInp.addEventListener("change", () => {
      state.ollamaUrl = ollamaInp.value.trim();
      saveState();
      logCoPersist("Updated optional local LLM endpoint.");
    });

    // Co-Persistence Export / Import / Share Link
    document.getElementById("btn-export-state").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `omnimentor-${state.avatar.name.toLowerCase().replace(/\s+/g, "-")}.copersist.json`;
      a.click();
      logCoPersist("Exported Co-Persistence Capsule (.copersist.json).");
    });

    document.getElementById("file-import-state").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result));
          Object.assign(state, imported);
          applyAllStateToUI();
          saveState();
          logCoPersist("Imported Co-Persistence Capsule successfully!");
        } catch (_) {
          logCoPersist("Could not parse capsule file.");
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("btn-share-link").addEventListener("click", () => {
      const compact = {
        lang: state.lang,
        activeCourseId: state.activeCourseId,
        customCourses: state.customCourses.slice(-2),
        avatar: state.avatar
      };
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(compact))));
      const url = window.location.href.split("#")[0] + "#seed=" + encodeURIComponent(encoded);
      document.getElementById("share-link-box").value = url;
      if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
      logCoPersist("Generated & copied shareable Co-Persistent Seed URL!");
    });

    // Network status & Service Worker
    updateNetworkIndicator();
    window.addEventListener("online", updateNetworkIndicator);
    window.addEventListener("offline", updateNetworkIndicator);

    if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }

    applyAllStateToUI();
    setMentorSpeech(OmniI18n.getStrings(state.lang).welcome, false);
    appendChat("mentor", "Ask me anything—about WSU's 4 AI Pillars, Ph.D. research & grants, or ANY custom craft, trade, science, art, or livelihood skill!");
  });
})();
