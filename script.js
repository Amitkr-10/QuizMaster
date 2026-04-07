const QUIZ_TIME_PER_QUESTION = 15;

const questionBank = [
  {
    question: "Which country hosted the 2024 Summer Olympics?",
    options: ["Japan", "France", "United States", "Australia"],
    answer: "France"
  },
  {
    question: "Who is currently serving as the Secretary-General of the United Nations (2026)?",
    options: ["António Guterres", "Ban Ki-moon", "Kofi Annan", "Jens Stoltenberg"],
    answer: "António Guterres"
  },
  {
    question: "Which mission successfully landed near the Moon's south pole in 2023?",
    options: ["Artemis I", "Luna-25", "Chandrayaan-3", "Chang'e 6"],
    answer: "Chandrayaan-3"
  },
  {
    question: "What is the capital city of Canada?",
    options: ["Toronto", "Vancouver", "Ottawa", "Montreal"],
    answer: "Ottawa"
  },
  {
    question: "Which organization releases the World Economic Outlook report?",
    options: ["World Bank", "IMF", "WTO", "UNDP"],
    answer: "IMF"
  },
  {
    question: "Who won the ICC Men's Cricket World Cup 2023?",
    options: ["India", "Australia", "England", "New Zealand"],
    answer: "Australia"
  },
  {
    question: "Which gas is most abundant in the Earth's atmosphere?",
    options: ["Oxygen", "Carbon Dioxide", "Hydrogen", "Nitrogen"],
    answer: "Nitrogen"
  },
  {
    question: "The G20 Summit 2023 was hosted by which country?",
    options: ["Brazil", "India", "Indonesia", "South Africa"],
    answer: "India"
  },
  {
    question: "Who is known as the Father of the Indian Constitution?",
    options: ["Mahatma Gandhi", "Jawaharlal Nehru", "B. R. Ambedkar", "Sardar Patel"],
    answer: "B. R. Ambedkar"
  },
  {
    question: "Which continent is the Sahara Desert located in?",
    options: ["Asia", "South America", "Africa", "Australia"],
    answer: "Africa"
  },
  {
    question: "Which city is known as the financial capital of India?",
    options: ["Delhi", "Bengaluru", "Mumbai", "Hyderabad"],
    answer: "Mumbai"
  },
  {
    question: "COP28 climate conference was held in which city?",
    options: ["Dubai", "Glasgow", "Sharm El Sheikh", "Doha"],
    answer: "Dubai"
  },
  {
    question: "Who won the Ballon d'Or 2023 (Men's)?",
    options: ["Erling Haaland", "Lionel Messi", "Kylian Mbappé", "Kevin De Bruyne"],
    answer: "Lionel Messi"
  },
  {
    question: "Which is the largest planet in our solar system?",
    options: ["Saturn", "Earth", "Jupiter", "Neptune"],
    answer: "Jupiter"
  },
  {
    question: "What does GDP stand for?",
    options: [
      "General Domestic Product",
      "Gross Domestic Product",
      "Global Development Plan",
      "Gross Development Potential"
    ],
    answer: "Gross Domestic Product"
  },
  {
    question: "Which country became the newest full member of BRICS in 2024?",
    options: ["Argentina", "Saudi Arabia", "Ethiopia", "Pakistan"],
    answer: "Ethiopia"
  },
  {
    question: "Which is the longest river in the world (commonly accepted in GK quizzes)?",
    options: ["Amazon", "Nile", "Yangtze", "Mississippi"],
    answer: "Nile"
  },
  {
    question: "The Nobel Peace Prize 2023 was awarded to:",
    options: ["Narges Mohammadi", "Greta Thunberg", "UNICEF", "Volodymyr Zelenskyy"],
    answer: "Narges Mohammadi"
  },
  {
    question: "Which currency is used in Japan?",
    options: ["Won", "Yuan", "Yen", "Ringgit"],
    answer: "Yen"
  },
  {
    question: "Where is the headquarters of the World Health Organization (WHO)?",
    options: ["New York", "Geneva", "Vienna", "Paris"],
    answer: "Geneva"
  }
];

const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const startBtn = document.getElementById("start-btn");
const nextBtn = document.getElementById("next-btn");
const restartBtn = document.getElementById("restart-btn");

const progressText = document.getElementById("progress-text");
const progressFill = document.getElementById("progress-fill");
const timerEl = document.getElementById("timer");
const streakText = document.getElementById("streak-text");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const feedbackText = document.getElementById("feedback-text");

const totalQuestionsEl = document.getElementById("total-questions");
const correctAnswersEl = document.getElementById("correct-answers");
const finalScoreEl = document.getElementById("final-score");
const scoreMessageEl = document.getElementById("score-message");
const badgeTextEl = document.getElementById("badge-text");
const bestScoreEl = document.getElementById("best-score");

let quizQuestions = [];
let currentIndex = 0;
let score = 0;
let timeLeft = QUIZ_TIME_PER_QUESTION;
let timerId = null;
let hasAnswered = false;
let streak = 0;

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function beep(isCorrect) {
  // Tiny feedback tone using Web Audio API without external files.
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  const audioCtx = new AudioContextClass();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = isCorrect ? 820 : 280;
  gainNode.gain.value = 0.05;

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 0.14);
}

function switchScreen(show) {
  [startScreen, quizScreen, resultScreen].forEach((screen) => {
    screen.classList.remove("active");
  });
  show.classList.add("active");
}

function prepareQuiz() {
  quizQuestions = shuffleArray(questionBank).map((q) => ({
    ...q,
    options: shuffleArray(q.options)
  }));
  currentIndex = 0;
  score = 0;
  streak = 0;
}

function startTimer() {
  clearInterval(timerId);
  timeLeft = QUIZ_TIME_PER_QUESTION;
  timerEl.textContent = `${timeLeft}s`;

  timerId = setInterval(() => {
    timeLeft -= 1;
    timerEl.textContent = `${timeLeft}s`;

    if (timeLeft <= 0) {
      clearInterval(timerId);
      if (!hasAnswered) {
        lockQuestion(null);
      }
    }
  }, 1000);
}

function updateProgress() {
  const questionNo = currentIndex + 1;
  progressText.textContent = `Question ${questionNo} of ${quizQuestions.length}`;
  progressFill.style.width = `${(questionNo / quizQuestions.length) * 100}%`;
}

function loadQuestion() {
  hasAnswered = false;
  nextBtn.disabled = true;
  optionsContainer.innerHTML = "";
  feedbackText.textContent = "";
  feedbackText.className = "feedback-text";

  const currentQuestion = quizQuestions[currentIndex];
  questionText.textContent = currentQuestion.question;
  updateProgress();
  streakText.textContent = `Streak: ${streak}`;

  currentQuestion.options.forEach((option, optionIndex) => {
    const optionBtn = document.createElement("button");
    optionBtn.type = "button";
    optionBtn.className = "option-btn";
    optionBtn.innerHTML = `<strong>${String.fromCharCode(65 + optionIndex)}.</strong> ${option}`;
    optionBtn.addEventListener("click", () => lockQuestion(option));
    optionsContainer.appendChild(optionBtn);
  });

  startTimer();
}

function lockQuestion(selectedOption) {
  if (hasAnswered) return;
  hasAnswered = true;
  clearInterval(timerId);

  const currentQuestion = quizQuestions[currentIndex];
  const optionButtons = optionsContainer.querySelectorAll(".option-btn");

  optionButtons.forEach((btn) => {
    const value = btn.textContent.replace(/^[A-D]\.\s*/, "").trim();

    btn.disabled = true;

    if (value === currentQuestion.answer) {
      btn.classList.add("correct");
    }

    if (selectedOption && value === selectedOption) {
      btn.classList.add("selected");
      if (value !== currentQuestion.answer) {
        btn.classList.add("wrong");
      }
    }
  });

  const isCorrect = selectedOption === currentQuestion.answer;
  if (isCorrect) {
    score += 1;
    streak += 1;
    feedbackText.textContent = "Correct! Nice one.";
    feedbackText.classList.add("correct");
  } else {
    streak = 0;
    feedbackText.textContent = selectedOption
      ? `Not quite. Correct answer: ${currentQuestion.answer}`
      : `Time up! Correct answer: ${currentQuestion.answer}`;
    feedbackText.classList.add("wrong");
  }
  streakText.textContent = `Streak: ${streak}`;
  beep(isCorrect);

  nextBtn.disabled = false;
  if (currentIndex === quizQuestions.length - 1) {
    nextBtn.textContent = "Show Results";
  } else {
    nextBtn.textContent = "Next Question";
  }
}

function showResults() {
  const total = quizQuestions.length;
  const percent = Math.round((score / total) * 100);
  const bestScore = Number(localStorage.getItem("quizBestScore") || 0);
  const finalBest = Math.max(bestScore, percent);
  localStorage.setItem("quizBestScore", String(finalBest));

  totalQuestionsEl.textContent = String(total);
  correctAnswersEl.textContent = String(score);
  finalScoreEl.textContent = String(percent);
  bestScoreEl.textContent = String(finalBest);

  if (percent >= 85) {
    badgeTextEl.textContent = "Legend Badge";
  } else if (percent >= 70) {
    badgeTextEl.textContent = "Expert Badge";
  } else if (percent >= 50) {
    badgeTextEl.textContent = "Challenger Badge";
  } else {
    badgeTextEl.textContent = "Rookie Badge";
  }

  if (percent >= 80) {
    scoreMessageEl.textContent = "Excellent! You are highly updated.";
  } else if (percent >= 60) {
    scoreMessageEl.textContent = "Great job! A little more practice and you'll master it.";
  } else if (percent >= 40) {
    scoreMessageEl.textContent = "Good effort. Keep tracking news and facts daily.";
  } else {
    scoreMessageEl.textContent = "Keep learning! Try again to improve your score.";
  }

  switchScreen(resultScreen);
}

function handleNext() {
  if (!hasAnswered) return;

  currentIndex += 1;
  if (currentIndex < quizQuestions.length) {
    loadQuestion();
  } else {
    showResults();
  }
}

function startQuiz() {
  prepareQuiz();
  switchScreen(quizScreen);
  loadQuestion();
}

startBtn.addEventListener("click", startQuiz);
nextBtn.addEventListener("click", handleNext);
restartBtn.addEventListener("click", () => {
  clearInterval(timerId);
  startQuiz();
});
