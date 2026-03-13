const storageKey = "queziopQuizData";
const answerKey = "queziopQuizAnswers";
const scoreKey = "queziopQuizScore";

const defaultQuestions = [
  {
    id: "q1",
    topic: "Тренды",
    question: "Почему кроссплатформенность стала стандартом для многих игр?",
    options: [
      "Игроки хотят играть вместе на разных устройствах",
      "Это снижает требования к графике",
      "Так проще делать одиночные кампании",
      "Это делает игры полностью офлайн",
    ],
    answer: "Игроки хотят играть вместе на разных устройствах",
  },
  {
    id: "q2",
    topic: "Технологии",
    question: "Что дает игрокам поддержка 120+ FPS в современных играх?",
    options: [
      "Более плавную анимацию и отзывчивость",
      "Только более громкий звук",
      "Отсутствие сетевого режима",
      "Полное отключение текстур",
    ],
    answer: "Более плавную анимацию и отзывчивость",
  },
  {
    id: "q3",
    topic: "Сообщество",
    question: "Зачем игровые студии проводят открытые бета-тесты?",
    options: [
      "Собрать обратную связь и проверить баланс",
      "Скрыть игру от аудитории",
      "Заменить маркетинг",
      "Отключить сюжет",
    ],
    answer: "Собрать обратную связь и проверить баланс",
  },
  {
    id: "q4",
    topic: "Жанры",
    question: "Что чаще всего отличает roguelike?",
    options: [
      "Процедурная генерация и перманентная смерть",
      "Полная линейность уровней",
      "Отсутствие развития персонажа",
      "Фиксированные уровни без вариаций",
    ],
    answer: "Процедурная генерация и перманентная смерть",
  },
  {
    id: "q5",
    topic: "Дизайн",
    question: "Почему live-service игры постоянно обновляются?",
    options: [
      "Чтобы удерживать интерес и развивать мету",
      "Чтобы всегда работать офлайн",
      "Чтобы убрать социальные функции",
      "Чтобы запретить кастомизацию",
    ],
    answer: "Чтобы удерживать интерес и развивать мету",
  },
];

const miniQuestions = [
  {
    question: "Что означает термин DLC?",
    options: ["Дополнительный контент", "Настройки графики", "Серверная ошибка", "Оффлайн режим"],
    answer: "Дополнительный контент",
  },
  {
    question: "Что делает жанр battle royale узнаваемым?",
    options: ["Схватка многих игроков и один победитель", "Только одиночный сюжет", "Отсутствие лута", "Без оружия"],
    answer: "Схватка многих игроков и один победитель",
  },
  {
    question: "Что чаще всего значит термин metagame?",
    options: ["Стратегии, которые работают в текущем балансе", "Сюжетные кат-сцены", "Ошибки загрузки", "Только кооператив"],
    answer: "Стратегии, которые работают в текущем балансе",
  },
];

const questionsContainer = document.getElementById("questions");
const progressFill = document.getElementById("progressFill");
const progressRing = document.getElementById("progressRing");
const progressRingText = document.getElementById("progressRingText");
const totalQuestions = document.getElementById("totalQuestions");
const totalPoints = document.getElementById("totalPoints");
const progressPercent = document.getElementById("progressPercent");
const scoreValue = document.getElementById("scoreValue");
const miniQuestion = document.getElementById("miniQuestion");
const miniOptions = document.getElementById("miniOptions");

const state = {
  questions: [],
  answers: {},
  score: 0,
  miniIndex: 0,
};

const getStoredQuestions = () => {
  const stored = localStorage.getItem(storageKey);
  if (!stored) return defaultQuestions;
  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.length ? parsed : defaultQuestions;
  } catch (err) {
    return defaultQuestions;
  }
};

const saveQuestions = () => {
  localStorage.setItem(storageKey, JSON.stringify(state.questions));
};

const saveAnswers = () => {
  localStorage.setItem(answerKey, JSON.stringify(state.answers));
};

const saveScore = () => {
  localStorage.setItem(scoreKey, String(state.score));
};

const loadState = () => {
  state.questions = getStoredQuestions();
  const storedAnswers = localStorage.getItem(answerKey);
  state.answers = storedAnswers ? JSON.parse(storedAnswers) : {};
  const storedScore = localStorage.getItem(scoreKey);
  state.score = storedScore ? Number(storedScore) : 0;
};

const updateProgress = () => {
  const total = state.questions.length;
  const answered = Object.keys(state.answers).length;
  const percent = total ? Math.round((answered / total) * 100) : 0;
  progressFill.style.width = `${percent}%`;
  progressRing.style.background = `conic-gradient(var(--neon-blue) ${percent * 3.6}deg, rgba(255,255,255,0.08) 0deg)`;
  progressRingText.textContent = `${percent}%`;
  totalQuestions.textContent = total;
  totalPoints.textContent = state.score;
  progressPercent.textContent = `${percent}%`;
};

const createOptionButton = (option, questionId) => {
  const button = document.createElement("button");
  button.className = "option-btn";
  button.textContent = option;
  if (state.answers[questionId] === option) {
    button.classList.add("selected");
  }
  button.addEventListener("click", () => {
    state.answers[questionId] = option;
    saveAnswers();
    highlightCard(questionId);
    renderQuestions();
  });
  return button;
};

const renderQuestions = () => {
  questionsContainer.innerHTML = "";
  state.questions.forEach((item) => {
    const card = document.createElement("article");
    card.className = "question-card reveal";
    card.dataset.id = item.id;
    if (state.answers[item.id]) {
      card.classList.add("active");
    }
    card.innerHTML = `
      <div class="question-meta">${item.topic}</div>
      <h4>${item.question}</h4>
    `;
    const options = document.createElement("div");
    options.className = "options";
    item.options.forEach((option) => {
      options.appendChild(createOptionButton(option, item.id));
    });
    card.appendChild(options);
    questionsContainer.appendChild(card);
  });
  observeReveal();
  updateProgress();
};

const highlightCard = (questionId) => {
  const cards = document.querySelectorAll(".question-card");
  cards.forEach((card) => {
    card.classList.toggle("active", card.dataset.id === questionId);
  });
};

const observeReveal = () => {
  const elements = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  elements.forEach((el) => observer.observe(el));
};

const addQuestion = () => {
  const topic = document.getElementById("topicInput").value.trim();
  const question = document.getElementById("questionInput").value.trim();
  const optionsInput = document.getElementById("optionsInput").value.trim();
  const answer = document.getElementById("answerInput").value.trim();
  if (!topic || !question || !optionsInput || !answer) return;
  const options = optionsInput.split(",").map((opt) => opt.trim()).filter(Boolean);
  if (!options.length) return;
  const id = `q${Date.now()}`;
  state.questions.unshift({ id, topic, question, options, answer });
  saveQuestions();
  renderQuestions();
  document.getElementById("topicInput").value = "";
  document.getElementById("questionInput").value = "";
  document.getElementById("optionsInput").value = "";
  document.getElementById("answerInput").value = "";
};

const startQuiz = () => {
  document.getElementById("quiz").scrollIntoView({ behavior: "smooth" });
};

const startMiniGame = () => {
  const current = miniQuestions[state.miniIndex % miniQuestions.length];
  miniQuestion.textContent = current.question;
  miniOptions.innerHTML = "";
  current.options.forEach((option) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = option;
    btn.addEventListener("click", () => {
      const correct = option === current.answer;
      if (correct) state.score += 5;
      if (!correct && state.score > 0) state.score -= 2;
      saveScore();
      updateProgress();
      scoreValue.textContent = state.score;
      miniQuestion.textContent = correct ? "Верно! Продолжай серию." : "Промах! Попробуй снова.";
      miniOptions.innerHTML = "";
    });
    miniOptions.appendChild(btn);
  });
  state.miniIndex += 1;
};

const init = () => {
  loadState();
  renderQuestions();
  scoreValue.textContent = state.score;
  updateProgress();
  document.getElementById("addQuestion").addEventListener("click", addQuestion);
  document.getElementById("startQuiz").addEventListener("click", startQuiz);
  document.getElementById("addQuestionCta").addEventListener("click", () => {
    document.getElementById("about").scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("miniStart").addEventListener("click", startMiniGame);
  observeReveal();
};

init();
