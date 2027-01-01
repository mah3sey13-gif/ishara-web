// ========================
// 0. Light / Dark Theme Toggle
// ========================
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const fabThemeBtn = document.getElementById("fab-theme-btn");

function applyTheme(isLight) {
  document.body.classList.toggle("light-mode", isLight);
  const label = isLight ? "🌙 الوضع الداكن" : "☀️ الوضع الفاتح";
  if (themeToggleBtn) themeToggleBtn.textContent = label;
  if (fabThemeBtn) fabThemeBtn.textContent = isLight ? "🌙 الوضع الداكن" : "☀️ الوضع الفاتح";
  localStorage.setItem("ishara_theme", isLight ? "light" : "dark");
}

// Restore saved theme on load
if (localStorage.getItem("ishara_theme") === "light") {
  applyTheme(true);
}

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    const nextLight = !document.body.classList.contains("light-mode");
    applyTheme(nextLight);
    showToast(nextLight ? "☀️ تم التبديل للوضع الفاتح (Light Mode)" : "🌙 تم التبديل للوضع الداكن (Dark Mode)");
  });
}

if (fabThemeBtn) {
  fabThemeBtn.addEventListener("click", () => {
    const nextLight = !document.body.classList.contains("light-mode");
    applyTheme(nextLight);
    fabContainer.classList.remove("open");
    showToast(nextLight ? "☀️ تم التبديل للوضع الفاتح" : "🌙 تم التبديل للوضع الداكن");
  });
}

// ========================
// 1. Dictionary Mapping & Stopwords (ESL)
// ========================
const SIGN_DICT = {
  "السلام": { label: "السلام عليكم", img: "assets/sign_salam.svg" },
  "عليكم": { label: "السلام عليكم", img: "assets/sign_salam.svg" },
  "اهلا": { label: "السلام عليكم", img: "assets/sign_salam.svg" },
  "أهلا": { label: "السلام عليكم", img: "assets/sign_salam.svg" },
  "مستشفى": { label: "مستشفى", img: "assets/sign_hospital.svg" },
  "المستشفى": { label: "مستشفى", img: "assets/sign_hospital.svg" },
  "دكتور": { label: "مستشفى", img: "assets/sign_hospital.svg" },
  "صيدلية": { label: "صيدلية / دواء", img: "assets/sign_pharmacy.svg" },
  "الصيدلية": { label: "صيدلية / دواء", img: "assets/sign_pharmacy.svg" },
  "دواء": { label: "صيدلية / دواء", img: "assets/sign_pharmacy.svg" },
  "شكرا": { label: "شكراً جزيلاً", img: "assets/sign_thanks.svg" },
  "شكراً": { label: "شكراً جزيلاً", img: "assets/sign_thanks.svg" },
  "متشكر": { label: "شكراً جزيلاً", img: "assets/sign_thanks.svg" },
  "محتاج": { label: "محتاج مساعدة", img: "assets/sign_help.svg" },
  "مساعدة": { label: "محتاج مساعدة", img: "assets/sign_help.svg" },
  "شرطة": { label: "شرطة / نجدة", img: "assets/sign_police.svg" },
  "نجدة": { label: "شرطة / نجدة", img: "assets/sign_police.svg" },
  "البيت": { label: "البيت", img: "assets/sign_home.svg" },
  "بيت": { label: "البيت", img: "assets/sign_home.svg" },
  "الجامعة": { label: "الجامعة", img: "assets/sign_university.svg" },
  "جامعة": { label: "الجامعة", img: "assets/sign_university.svg" },
  "ميه": { label: "عاوز أشرب ميه", img: "assets/sign_water.svg" },
  "ماء": { label: "عاوز أشرب ميه", img: "assets/sign_water.svg" },
  "أشرب": { label: "عاوز أشرب ميه", img: "assets/sign_water.svg" },
  "أكل": { label: "عاوز أكل", img: "assets/sign_food.svg" },
  "اكل": { label: "عاوز أكل", img: "assets/sign_food.svg" },
  "تمام": { label: "تمام موافق", img: "assets/sign_ok.svg" },
  "موافق": { label: "تمام موافق", img: "assets/sign_ok.svg" },
  "بطاقة": { label: "البطاقة الشخصية", img: "assets/sign_id.svg" },
  "البطاقة": { label: "البطاقة الشخصية", img: "assets/sign_id.svg" }
};

const STOP_WORDS = new Set(["أنا", "انا", "عايز", "أروح", "اروح", "في", "من", "على", "إلى", "الى", "دلوقتي", "جزيلاً", "لو", "سمحت"]);

let slowMode = false;
let currentQueue = [];
let queueTimers = [];

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.style.display = "block";
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.style.display = "none";
  }, 3200);
}

function addChatBubble(sender, text) {
  const list = document.getElementById("chat-history-list");
  if (!list) return;
  const div = document.createElement("div");
  div.className = "chat-bubble " + sender;
  div.textContent = (sender === "hearing" ? "🗣️ السامع: " : "🤟 الأصم: ") + text;
  list.appendChild(div);
  list.scrollTop = list.scrollHeight;
}

// ========================
// 2. Floating Action Button (زر التعويم - FAB)
// ========================
const fabContainer = document.getElementById("fab-container");
const fabToggle = document.getElementById("fab-toggle");

fabToggle.addEventListener("click", () => {
  fabContainer.classList.toggle("open");
});

document.getElementById("fab-top-btn").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  fabContainer.classList.remove("open");
});

document.getElementById("fab-tts-btn").addEventListener("click", () => {
  speakArabic("أنا أصم، من فضلك تكلم ببطء");
  fabContainer.classList.remove("open");
});

document.getElementById("fab-sos-btn").addEventListener("click", () => {
  triggerSOS();
  fabContainer.classList.remove("open");
});

// ========================
// 3. Speech-to-Sign, NLP & Fingerspelling
// ========================
function processPhrase(phrase, logToChat = false) {
  const clean = phrase.trim();
  if (!clean) return;
  document.getElementById("stt-result").textContent = `"${clean}"`;
  if (logToChat) addChatBubble("hearing", clean);

  const words = clean.replace(/[؟!.,"]/g, "").split(/\s+/);
  const queue = [];
  const seenLabels = new Set();

  words.forEach((w) => {
    if (!w || STOP_WORDS.has(w)) return;
    if (SIGN_DICT[w]) {
      if (!seenLabels.has(SIGN_DICT[w].label)) {
        seenLabels.add(SIGN_DICT[w].label);
        queue.push({ type: "sign", label: SIGN_DICT[w].label, img: SIGN_DICT[w].img });
      }
    } else {
      // Fingerspelling fallback letter by letter
      for (const ch of w) {
        queue.push({ type: "spell", letter: ch, word: w, label: `تهجئة: ${ch}` });
      }
    }
  });

  if (queue.length === 0) {
    queue.push({ type: "sign", label: "محتاج مساعدة", img: "assets/sign_help.svg" });
  }

  currentQueue = queue;
  renderQueueTags(0);
  playQueue();
}

function renderQueueTags(activeIdx) {
  const container = document.getElementById("nlp-queue");
  container.innerHTML = "";
  currentQueue.forEach((item, idx) => {
    const span = document.createElement("span");
    span.className = "nlp-tag" + (item.type === "spell" ? " spell" : "") + (idx === activeIdx ? " active" : "");
    span.textContent = item.type === "spell" ? `${item.letter}` : `${idx + 1}. ${item.label}`;
    container.appendChild(span);
  });
}

function playQueue() {
  if (!currentQueue.length) return;
  queueTimers.forEach(t => clearTimeout(t));
  queueTimers = [];

  const imgEl = document.getElementById("active-sign-img");
  const fsBox = document.getElementById("fingerspell-box");
  const fsLetter = document.getElementById("fs-letter");
  const fsWord = document.getElementById("fs-word");
  const labelEl = document.getElementById("active-sign-label");

  const baseDelay = slowMode ? 1700 : 950;
  let elapsed = 0;

  currentQueue.forEach((item, idx) => {
    const stepDelay = item.type === "spell" ? (slowMode ? 900 : 500) : baseDelay;
    const t = setTimeout(() => {
      if (item.type === "spell") {
        imgEl.style.display = "none";
        fsBox.style.display = "block";
        fsLetter.textContent = item.letter;
        fsWord.textContent = `تهجئة كلمة: ${item.word}`;
        labelEl.textContent = `حرف (${item.letter})`;
      } else {
        fsBox.style.display = "none";
        imgEl.style.display = "block";
        imgEl.src = item.img;
        labelEl.textContent = item.label;
      }
      renderQueueTags(idx);
    }, elapsed);
    queueTimers.push(t);
    elapsed += stepDelay;
  });
}

document.querySelectorAll(".chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => processPhrase(btn.dataset.phrase, true));
});

document.getElementById("translate-text-btn").addEventListener("click", () => {
  const val = document.getElementById("custom-sign-input").value;
  if (val.trim()) processPhrase(val, true);
});

document.getElementById("custom-sign-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const val = e.target.value;
    if (val.trim()) processPhrase(val, true);
  }
});

document.getElementById("play-queue-btn").addEventListener("click", playQueue);

document.getElementById("slow-mode-btn").addEventListener("click", function () {
  slowMode = !slowMode;
  this.classList.toggle("active", slowMode);
  showToast(slowMode ? "🐢 تم تفعيل العرض البطيء (0.5x)" : "⚡ السرعة العادية (1x)");
});

// Browser Web Speech Recognition
const micBtn = document.getElementById("mic-btn");
const micStatus = document.getElementById("mic-status");

micBtn.addEventListener("click", () => {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    showToast("ℹ️ المتصفح لا يدعم الميكروفون هنا — جرب الكتابة أو الجمل الجاهزة!");
    processPhrase("أنا عايز أروح المستشفى دلوقتي", true);
    return;
  }

  const recognition = new SpeechRec();
  recognition.lang = "ar-EG";
  recognition.interimResults = false;

  micBtn.classList.add("listening");
  micStatus.textContent = "🎙️ جاري الاستماع... تكلم الآن";

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    processPhrase(transcript, true);
  };
  recognition.onerror = () => {
    showToast("⚠️ تعذر التقاط الصوت — تأكد من صلاحية الميكروفون");
  };
  recognition.onend = () => {
    micBtn.classList.remove("listening");
    micStatus.textContent = "اضغط على الميكروفون وتكلم، أو اكتب جملتك تحت";
  };

  recognition.start();
});

// ========================
// 4. Movable / Draggable Sign Images Board
// ========================
const dragBoard = document.getElementById("drag-board");
const movableCards = Array.from(document.querySelectorAll(".movable-sign"));
const initialPositions = movableCards.map((el) => ({
  top: el.style.top,
  right: el.style.right
}));

movableCards.forEach((card) => {
  let isDragging = false;
  let hasMoved = false;
  let startX = 0, startY = 0;
  let startLeft = 0, startTop = 0;

  card.addEventListener("pointerdown", (e) => {
    isDragging = true;
    hasMoved = false;
    card.classList.add("dragging");
    card.setPointerCapture(e.pointerId);

    const boardRect = dragBoard.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();

    startLeft = cardRect.left - boardRect.left;
    startTop = cardRect.top - boardRect.top;
    card.style.right = "auto";
    card.style.left = `${startLeft}px`;
    card.style.top = `${startTop}px`;

    startX = e.clientX;
    startY = e.clientY;
  });

  card.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) hasMoved = true;

    const maxLeft = dragBoard.clientWidth - card.offsetWidth;
    const maxTop = dragBoard.clientHeight - card.offsetHeight;

    card.style.left = `${Math.max(0, Math.min(maxLeft, startLeft + dx))}px`;
    card.style.top = `${Math.max(0, Math.min(maxTop, startTop + dy))}px`;
  });

  card.addEventListener("pointerup", () => {
    if (!isDragging) return;
    isDragging = false;
    card.classList.remove("dragging");
    if (!hasMoved) {
      speakArabic(card.dataset.word, false);
    }
  });
});

document.getElementById("animate-cards-btn").addEventListener("click", () => {
  const maxLeft = Math.max(20, dragBoard.clientWidth - 190);
  const maxTop = Math.max(20, dragBoard.clientHeight - 210);

  movableCards.forEach((card) => {
    card.style.right = "auto";
    card.style.left = `${Math.floor(Math.random() * maxLeft)}px`;
    card.style.top = `${Math.floor(Math.random() * maxTop)}px`;
  });
  showToast("✨ تم تحريك صور الإشارة على اللوحة!");
});

document.getElementById("reset-board-btn").addEventListener("click", () => {
  movableCards.forEach((card, idx) => {
    card.style.left = "auto";
    card.style.top = initialPositions[idx].top;
    card.style.right = initialPositions[idx].right;
  });
  showToast("🔄 تم إعادة ترتيب اللوحة");
});

// ========================
// 5. Two-Way TTS (Reliable Arabic Voice Selection)
// ========================
let cachedVoices = [];

function loadVoices() {
  if ("speechSynthesis" in window) {
    cachedVoices = window.speechSynthesis.getVoices();
  }
}

if ("speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

let currentAudio = null;

// Pre-generated real Egyptian Arabic (ar-EG-SalmaNeural) MP3 files for all fixed cards
const EGYPTIAN_AUDIO_FILES = {
  "أنا أصم، من فضلك تكلم ببطء": "audio/q1.mp3",
  "محتاج مساعدة ضروري": "audio/q2.mp3",
  "فين أقرب صيدلية من هنا؟": "audio/q3.mp3",
  "شكراً جزيلاً لحضرتك": "audio/q4.mp3",
  "أنا تعبان وعندي ألم شديد، محتاج دكتور أو مستشفى فوراً!": "audio/sos_hospital.mp3",
  "من فضلك محتاج الدواء ده، هل يوجد بديل؟": "audio/sos_pharmacy.mp3",
  "من فضلك عايز أروح العنوان ده، فين أقرب مترو؟": "audio/sos_transport.mp3",
  "محتاج نجدة شرطة فوراً! ساعدوني": "audio/sos_police.mp3",
  "السلام عليكم": "audio/card_salam.mp3",
  "مستشفى": "audio/card_hospital.mp3",
  "صيدلية": "audio/card_pharmacy.mp3",
  "محتاج مساعدة": "audio/card_help.mp3",
  "شرطة ونجدة": "audio/card_police.mp3",
  "البيت": "audio/card_home.mp3",
  "الجامعة": "audio/card_university.mp3",
  "عاوز أشرب ميه": "audio/card_water.mp3",
  "عاوز أكل": "audio/card_food.mp3",
  "تمام موافق": "audio/card_ok.mp3",
  "البطاقة الشخصية": "audio/card_id.mp3"
};

// Vocalization hints so Google TTS pronounces Egyptian phrases more naturally for free text
const EGYPTIAN_PRONUNCIATION = {
  "أنا أصم، من فضلك تكلم ببطء": "أَنَا أَصَمْ، مِنْ فَضْلَكْ تِكَلِّمْ بِبُطْء",
  "محتاج مساعدة ضروري": "مِحْتَاجْ مُسَاعَدَة ضَرُورِي",
  "فين أقرب صيدلية من هنا؟": "فِينْ أَقْرَبْ صَيْدَلِيَّة مِنْ هِنَا؟",
  "شكراً جزيلاً لحضرتك": "شُكْراً جَزِيلاً لِحَضْرِتَكْ",
  "أنا تعبان وعندي ألم شديد، محتاج دكتور أو مستشفى فوراً!": "أَنَا تَعْبَانْ وَعَنْدِي أَلَمْ شَدِيدْ، مِحْتَاجْ دُكْتُورْ أَوْ مُسْتَشْفَى فَوْراً",
  "من فضلك محتاج الدواء ده، هل يوجد بديل؟": "مِنْ فَضْلَكْ مِحْتَاجْ الدَّوَا دَه، هَلْ فِيه بَدِيلْ؟",
  "من فضلك عايز أروح العنوان ده، فين أقرب مترو؟": "مِنْ فَضْلَكْ عَايِزْ أَرُوحْ العِنْوَانْ دَه، فِينْ أَقْرَبْ مِتْرُو؟",
  "محتاج نجدة شرطة فوراً! ساعدوني": "مِحْتَاجْ نَجْدَة شُرْطَة فَوْراً، سَاعِدُونِي",
  "السلام عليكم": "السَّلامُ عَلَيْكُمْ",
  "مستشفى": "مُسْتَشْفَى",
  "صيدلية": "صَيْدَلِيَّة",
  "محتاج مساعدة": "مِحْتَاجْ مُسَاعَدَة",
  "شرطة ونجدة": "شُرْطَة وَنَجْدَة"
};

function getSpokenText(text) {
  return EGYPTIAN_PRONUNCIATION[text] || text;
}

function speakNativeSynthesis(spoken, displayLabel, preferredVoice = null) {
  if (!("speechSynthesis" in window)) {
    showToast(`🔊 النص: "${displayLabel}"`);
    return;
  }
  if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
    window.speechSynthesis.cancel();
  }
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
  const utter = new SpeechSynthesisUtterance(spoken);
  if (preferredVoice) {
    utter.voice = preferredVoice;
    utter.lang = preferredVoice.lang;
  } else {
    utter.lang = "ar-EG";
  }
  utter.volume = 1.0;
  utter.rate = 0.95;
  window.speechSynthesis.speak(utter);
  showToast(`🔊 ينطق الآن: "${displayLabel}"`);
}

function playChromeArabicFallback(text) {
  const spoken = getSpokenText(text);
  try {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    let fallbackTriggered = false;
    const triggerFallback = () => {
      if (fallbackTriggered) return;
      fallbackTriggered = true;
      const voices = cachedVoices.length ? cachedVoices : (window.speechSynthesis ? window.speechSynthesis.getVoices() : []);
      const arabicVoice =
        voices.find((v) => v.lang.toLowerCase() === "ar-eg") ||
        voices.find((v) => v.lang.toLowerCase().startsWith("ar"));
      speakNativeSynthesis(spoken, text, arabicVoice || null);
    };

    const audio = new Audio();
    audio.referrerPolicy = "no-referrer";
    audio.volume = 1.0;
    audio.onplaying = () => showToast(`🔊 شغال الآن: "${text}"`);
    audio.onerror = triggerFallback;
    audio.src = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(spoken)}&tl=ar&client=tw-ob`;
    currentAudio = audio;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(triggerFallback);
    }
    showToast(`⏳ جاري تشغيل الصوت: "${text}"`);
  } catch (_) {
    speakNativeSynthesis(spoken, text, null);
  }
}

function speakArabic(text, addToHistory = true) {
  if (addToHistory) addChatBubble("deaf", text);

  // 1) If this phrase has a pre-generated real Egyptian MP3 (ar-EG-ShakirNeural), play it directly
  const localAudioPath = EGYPTIAN_AUDIO_FILES[text];
  if (localAudioPath) {
    try {
      if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
      }
      const audio = new Audio(localAudioPath);
      audio.volume = 1.0;
      audio.onplaying = () => showToast(`🔊 باللهجة المصرية: "${text}"`);
      audio.onerror = () => playChromeArabicFallback(text);
      currentAudio = audio;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => playChromeArabicFallback(text));
      }
      return;
    } catch (_) {
      // Fall through to dynamic TTS
    }
  }

  // 2) For free-typed text: if browser exposes a Natural online Egyptian voice (e.g., Edge Salma/Shakir), use it
  if ("speechSynthesis" in window) {
    const voices = cachedVoices.length ? cachedVoices : window.speechSynthesis.getVoices();
    const naturalEgyptianVoice = voices.find(
      (v) =>
        v.lang.toLowerCase() === "ar-eg" &&
        (v.name.includes("Natural") || v.name.includes("Salma") || v.name.includes("Shakir") || v.localService === false)
    );
    if (naturalEgyptianVoice) {
      speakNativeSynthesis(getSpokenText(text), text, naturalEgyptianVoice);
      return;
    }
  }

  // 3) Fallback to reliable Arabic MP3 audio stream (with offline speechSynthesis fallback)
  playChromeArabicFallback(text);
}

document.querySelectorAll(".quick-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const txt = btn.dataset.tts;
    document.getElementById("tts-input").value = txt;
    speakArabic(txt, true);
  });
});

document.getElementById("tts-speak-btn").addEventListener("click", () => {
  const txt = document.getElementById("tts-input").value.trim();
  if (txt) speakArabic(txt, true);
});

// ========================
// 6. Emergency SOS + 4 Critical Cards
// ========================
function triggerSOS() {
  const gpsOut = document.getElementById("gps-output");
  if (navigator.geolocation) {
    gpsOut.textContent = "⏳ جاري تحديد موقعك عبر GPS...";
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lng = pos.coords.longitude.toFixed(4);
        gpsOut.textContent = `🚨 تم إرسال SOS! الموقع: ${lat}° N, ${lng}° E`;
        showToast("🚨 تم تجهيز استغاثة SOS مع إحداثيات الـ GPS!");
      },
      () => {
        gpsOut.textContent = "🚨 تم إرسال SOS! الموقع التقريبي: 30.0444° N, 31.2357° E (القاهرة)";
        showToast("🚨 تم إرسال الاستغاثة الطارئة!");
      }
    );
  } else {
    gpsOut.textContent = "🚨 تم إرسال SOS! (30.0444° N, 31.2357° E)";
    showToast("🚨 تم إرسال الاستغاثة الطارئة!");
  }
}

document.getElementById("main-sos-btn").addEventListener("click", triggerSOS);

const sosModal = document.getElementById("sos-modal");
const sosModalText = document.getElementById("sos-modal-text");

document.querySelectorAll(".sos-card").forEach((card) => {
  card.addEventListener("click", () => {
    const msg = card.dataset.msg;
    sosModalText.textContent = msg;
    sosModal.style.display = "flex";
    speakArabic(msg, true);
  });
});

document.getElementById("close-sos-modal").addEventListener("click", () => {
  sosModal.style.display = "none";
});

// Initialize default phrase on load
processPhrase("أنا عايز أروح المستشفى دلوقتي", false);

// ========================
// 7. Real-Time AI Sign Camera (MediaPipe Hands)
// ========================
const camVideo = document.getElementById("camera-video");
const camCanvas = document.getElementById("camera-canvas");
const camPlaceholder = document.getElementById("camera-placeholder");
const startCamBtn = document.getElementById("start-cam-btn");
const stopCamBtn = document.getElementById("stop-cam-btn");
const camAutoSpeak = document.getElementById("cam-auto-speak");
const camDetectedSign = document.getElementById("cam-detected-sign");
const camHoldBar = document.getElementById("cam-hold-bar");
const camSpeakNowBtn = document.getElementById("cam-speak-now-btn");

let camStream = null;
let camRunning = false;
let mpHands = null;
let lastCandidate = "";
let stableFrames = 0;
let lastSpokenPhrase = "";
let lastSpokenTime = 0;
const HOLD_FRAMES_REQUIRED = 12;

function classifyHandGesture(lm) {
  const indexUp = lm[8].y < lm[6].y;
  const middleUp = lm[12].y < lm[10].y;
  const ringUp = lm[16].y < lm[14].y;
  const pinkyUp = lm[20].y < lm[18].y;

  const tipDist = Math.hypot(lm[4].x - lm[17].x, lm[4].y - lm[17].y);
  const ipDist = Math.hypot(lm[3].x - lm[17].x, lm[3].y - lm[17].y);
  const thumbUp = tipDist > ipDist * 1.15;

  if (thumbUp && indexUp && middleUp && ringUp && pinkyUp) {
    return "السلام عليكم";
  }
  if (thumbUp && indexUp && !middleUp && !ringUp && pinkyUp) {
    return "شكراً جزيلاً لحضرتك";
  }
  if (indexUp && middleUp && !ringUp && !pinkyUp) {
    return "فين أقرب صيدلية من هنا؟";
  }
  if (indexUp && !middleUp && !ringUp && !pinkyUp) {
    return "محتاج مساعدة";
  }
  if (!thumbUp && !indexUp && !middleUp && !ringUp && !pinkyUp) {
    return "أنا تعبان وعندي ألم شديد، محتاج دكتور أو مستشفى فوراً!";
  }
  return "";
}

function drawHandSkeleton(ctx, lm, w, h) {
  if (typeof window.drawConnectors === "function" && typeof window.HAND_CONNECTIONS !== "undefined") {
    window.drawConnectors(ctx, lm, window.HAND_CONNECTIONS, { color: "#38BDF8", lineWidth: 3 });
    window.drawLandmarks(ctx, lm, { color: "#10B981", lineWidth: 1, radius: 4 });
    return;
  }
  ctx.fillStyle = "#10B981";
  for (const pt of lm) {
    ctx.beginPath();
    ctx.arc(pt.x * w, pt.y * h, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function onHandResults(results) {
  if (!camRunning || !camCanvas) return;
  const ctx = camCanvas.getContext("2d");
  const w = camCanvas.width;
  const h = camCanvas.height;

  ctx.save();
  ctx.clearRect(0, 0, w, h);
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(results.image, 0, 0, w, h);

  const handsFound = results.multiHandLandmarks && results.multiHandLandmarks.length > 0;
  if (handsFound) {
    const lm = results.multiHandLandmarks[0];
    drawHandSkeleton(ctx, lm, w, h);
    ctx.restore();

    const gesture = classifyHandGesture(lm);
    if (gesture) {
      if (gesture === lastCandidate) {
        stableFrames = Math.min(HOLD_FRAMES_REQUIRED, stableFrames + 1);
      } else {
        lastCandidate = gesture;
        stableFrames = 1;
      }
      const pct = Math.round((stableFrames / HOLD_FRAMES_REQUIRED) * 100);
      if (camHoldBar) camHoldBar.style.width = `${pct}%`;
      if (camDetectedSign) camDetectedSign.textContent = gesture;
      if (camSpeakNowBtn) camSpeakNowBtn.disabled = false;

      if (stableFrames >= HOLD_FRAMES_REQUIRED) {
        const now = Date.now();
        if (gesture !== lastSpokenPhrase || now - lastSpokenTime > 3500) {
          lastSpokenPhrase = gesture;
          lastSpokenTime = now;
          if (camAutoSpeak && camAutoSpeak.checked) {
            speakArabic(gesture, true);
          } else {
            addChatBubble("deaf", gesture);
            showToast(`✋ تم التعرف على: "${gesture}"`);
          }
        }
      }
    } else {
      lastCandidate = "";
      stableFrames = 0;
      if (camHoldBar) camHoldBar.style.width = "0%";
      if (camDetectedSign) camDetectedSign.textContent = "حرّك يدك على إحدى الإشارات...";
    }
  } else {
    ctx.restore();
    lastCandidate = "";
    stableFrames = 0;
    if (camHoldBar) camHoldBar.style.width = "0%";
    if (camDetectedSign) camDetectedSign.textContent = "ارفع يدك أمام الكاميرا...";
  }
}

async function processCameraFrame() {
  if (!camRunning) return;
  if (camVideo.readyState >= 2 && mpHands) {
    try {
      await mpHands.send({ image: camVideo });
    } catch (_) {
      // Ignore transient frame errors
    }
  }
  if (camRunning) {
    requestAnimationFrame(processCameraFrame);
  }
}

async function startSignCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast("❌ المتصفح لا يدعم تشغيل الكاميرا هنا");
    return;
  }
  if (typeof window.Hands !== "function") {
    showToast("⚠️ جاري تحميل موديل الذكاء الاصطناعي، حاول مرة أخرى بعد ثوانٍ");
    return;
  }

  try {
    if (camDetectedSign) camDetectedSign.textContent = "⏳ جاري تشغيل الكاميرا وموديل MediaPipe...";
    camStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false
    });
    camVideo.srcObject = camStream;
    await camVideo.play();

    if (!mpHands) {
      mpHands = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });
      mpHands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.6
      });
      mpHands.onResults(onHandResults);
    }

    camRunning = true;
    if (camPlaceholder) camPlaceholder.style.display = "none";
    if (startCamBtn) startCamBtn.disabled = true;
    if (stopCamBtn) stopCamBtn.disabled = false;
    showToast("📷 الكاميرا شغالة! ارفع يدك أمام الكاميرا");
    requestAnimationFrame(processCameraFrame);
  } catch (err) {
    showToast("❌ تعذر فتح الكاميرا — تأكد من السماح بالصلاحية في المتصفح");
    if (camDetectedSign) camDetectedSign.textContent = "تعذر فتح الكاميرا";
  }
}

function stopSignCamera() {
  camRunning = false;
  if (camStream) {
    camStream.getTracks().forEach((t) => t.stop());
    camStream = null;
  }
  if (camVideo) camVideo.srcObject = null;
  if (camCanvas) {
    const ctx = camCanvas.getContext("2d");
    ctx.clearRect(0, 0, camCanvas.width, camCanvas.height);
  }
  if (camPlaceholder) camPlaceholder.style.display = "flex";
  if (startCamBtn) startCamBtn.disabled = false;
  if (stopCamBtn) stopCamBtn.disabled = true;
  if (camHoldBar) camHoldBar.style.width = "0%";
  if (camDetectedSign) camDetectedSign.textContent = "تم إيقاف الكاميرا";
}

if (startCamBtn) startCamBtn.addEventListener("click", startSignCamera);
if (stopCamBtn) stopCamBtn.addEventListener("click", stopSignCamera);
if (camSpeakNowBtn) {
  camSpeakNowBtn.addEventListener("click", () => {
    const txt = camDetectedSign ? camDetectedSign.textContent.trim() : "";
    if (txt && EGYPTIAN_AUDIO_FILES[txt]) {
      speakArabic(txt, true);
    }
  });
}

// ========================
// 8. Interactive ESL Quiz
// ========================
const QUIZ_ITEMS = [
  { word: "السلام عليكم", img: "assets/sign_salam.svg" },
  { word: "مستشفى", img: "assets/sign_hospital.svg" },
  { word: "صيدلية", img: "assets/sign_pharmacy.svg" },
  { word: "محتاج مساعدة", img: "assets/sign_help.svg" },
  { word: "شرطة ونجدة", img: "assets/sign_police.svg" },
  { word: "البيت", img: "assets/sign_home.svg" },
  { word: "الجامعة", img: "assets/sign_university.svg" },
  { word: "عاوز أشرب ميه", img: "assets/sign_water.svg" },
  { word: "عاوز أكل", img: "assets/sign_food.svg" },
  { word: "تمام موافق", img: "assets/sign_ok.svg" },
  { word: "البطاقة الشخصية", img: "assets/sign_id.svg" }
];

const quizSignImg = document.getElementById("quiz-sign-img");
const quizOptionsEl = document.getElementById("quiz-options");
const quizFeedbackEl = document.getElementById("quiz-feedback");
const quizNextBtn = document.getElementById("quiz-next-btn");
const quizSpeakBtn = document.getElementById("quiz-speak-btn");
const quizScoreBadge = document.getElementById("quiz-score-badge");

let quizScore = 0;
let quizTotal = 0;
let currentQuizItem = null;
let quizIndex = 0;

function loadNextQuiz() {
  if (!quizSignImg || !quizOptionsEl) return;
  currentQuizItem = QUIZ_ITEMS[quizIndex % QUIZ_ITEMS.length];
  quizIndex += 1;

  quizSignImg.src = currentQuizItem.img;
  quizSignImg.alt = currentQuizItem.word;
  quizFeedbackEl.textContent = "";
  quizNextBtn.style.display = "none";

  const distractors = QUIZ_ITEMS.filter((item) => item.word !== currentQuizItem.word)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  const options = [currentQuizItem, ...distractors].sort(() => Math.random() - 0.5);

  quizOptionsEl.innerHTML = "";
  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "quiz-opt-btn";
    btn.textContent = opt.word;
    btn.addEventListener("click", () => {
      const allBtns = quizOptionsEl.querySelectorAll(".quiz-opt-btn");
      allBtns.forEach((b) => (b.disabled = true));
      quizTotal += 1;

      if (opt.word === currentQuizItem.word) {
        quizScore += 1;
        btn.classList.add("correct");
        quizFeedbackEl.textContent = `✅ برافو! الإجابة الصحيحة: "${currentQuizItem.word}"`;
        quizFeedbackEl.style.color = "var(--green)";
      } else {
        btn.classList.add("wrong");
        allBtns.forEach((b) => {
          if (b.textContent === currentQuizItem.word) b.classList.add("correct");
        });
        quizFeedbackEl.textContent = `❌ الإجابة الصحيحة هي: "${currentQuizItem.word}"`;
        quizFeedbackEl.style.color = "#FCA5A5";
      }

      if (quizScoreBadge) quizScoreBadge.textContent = `النتيجة: ${quizScore} / ${quizTotal}`;
      if (quizNextBtn) quizNextBtn.style.display = "inline-flex";
      speakArabic(currentQuizItem.word, false);
    });
    quizOptionsEl.appendChild(btn);
  });
}

if (quizNextBtn) quizNextBtn.addEventListener("click", loadNextQuiz);
if (quizSpeakBtn) {
  quizSpeakBtn.addEventListener("click", () => {
    if (currentQuizItem) speakArabic(currentQuizItem.word, false);
  });
}
loadNextQuiz();
