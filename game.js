"use strict";

const verbs = [
  { infinitive: "aller", participle: "allé", meaning: "se déplacer vers un lieu" },
  { infinitive: "venir", participle: "venu", meaning: "venir" },
  { infinitive: "arriver", participle: "arrivé", meaning: "atteindre un lieu" },
  { infinitive: "partir", participle: "parti", meaning: "quitter un lieu" },
  { infinitive: "entrer", participle: "entré", meaning: "aller à l'intérieur" },
  { infinitive: "sortir", participle: "sorti", meaning: "aller à l'extérieur" },
  { infinitive: "monter", participle: "monté", meaning: "aller vers le haut" },
  { infinitive: "descendre", participle: "descendu", meaning: "aller vers le bas" },
  { infinitive: "naître", participle: "né", meaning: "venir au monde" },
  { infinitive: "mourir", participle: "mort", meaning: "cesser de vivre" },
  { infinitive: "tomber", participle: "tombé", meaning: "chuter" },
  { infinitive: "rester", participle: "resté", meaning: "demeurer" },
  { infinitive: "retourner", participle: "retourné", meaning: "revenir à un lieu" },
  { infinitive: "passer", participle: "passé", meaning: "traverser ou passer" },
  { infinitive: "devenir", participle: "devenu", meaning: "se transformer en" },
  { infinitive: "revenir", participle: "revenu", meaning: "venir de nouveau" },
];

const subjects = [
  { label: "Je", auxiliary: "suis", gender: "m", plural: false },
  { label: "Je", auxiliary: "suis", gender: "f", plural: false },
  { label: "Tu", auxiliary: "es", gender: "m", plural: false },
  { label: "Tu", auxiliary: "es", gender: "f", plural: false },
  { label: "Il", auxiliary: "est", gender: "m", plural: false },
  { label: "Elle", auxiliary: "est", gender: "f", plural: false },
  { label: "Nous", auxiliary: "sommes", gender: "m", plural: true },
  { label: "Nous", auxiliary: "sommes", gender: "f", plural: true },
  { label: "Vous", auxiliary: "êtes", gender: "m", plural: true },
  { label: "Vous", auxiliary: "êtes", gender: "f", plural: true },
  { label: "Ils", auxiliary: "sont", gender: "m", plural: true },
  { label: "Elles", auxiliary: "sont", gender: "f", plural: true },
];

const complements = [
  "à Paris",
  "au musée",
  "chez Marie",
  "à la gare",
  "dans le jardin",
  "en classe",
  "très tôt",
  "hier soir",
];

const state = {
  currentQuestion: 0,
  correct: 0,
  attempts: 0,
  streak: 0,
  bestStreak: 0,
  answered: false,
  quizQuestion: null,
  writingQuestion: null,
};

const views = document.querySelectorAll(".view");
const tabButtons = document.querySelectorAll(".tab-button");
const verbHouse = document.querySelector("#verbHouse");
const startPracticeButton = document.querySelector("#startPracticeButton");
const masteryValue = document.querySelector("#masteryValue");
const masteryBar = document.querySelector("#masteryBar");
const progressNote = document.querySelector("#progressNote");
const questionCount = document.querySelector("#questionCount");
const streakBadge = document.querySelector("#streakBadge");
const quizPrompt = document.querySelector("#quizPrompt");
const answerOptions = document.querySelector("#answerOptions");
const feedback = document.querySelector("#feedback");
const nextButton = document.querySelector("#nextButton");
const resetQuizButton = document.querySelector("#resetQuizButton");
const correctValue = document.querySelector("#correctValue");
const attemptValue = document.querySelector("#attemptValue");
const bestStreakValue = document.querySelector("#bestStreakValue");
const builderPrompt = document.querySelector("#builderPrompt");
const writtenAnswer = document.querySelector("#writtenAnswer");
const builderFeedback = document.querySelector("#builderFeedback");
const checkWrittenButton = document.querySelector("#checkWrittenButton");
const newWrittenButton = document.querySelector("#newWrittenButton");

function getRandomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function addAgreement(participle, subject) {
  let agreed = participle;
  if (subject.gender === "f") agreed += "e";
  if (subject.plural) agreed += "s";
  return agreed;
}

function normalizeAnswer(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "'")
    .replace(/[.,!?]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function buildSentence(subject, verb, complement) {
  return `${subject.label} ${subject.auxiliary} ${addAgreement(verb.participle, subject)} ${complement}.`;
}

function getAvoirAuxiliary(subject) {
  const normalized = subject.label.toLowerCase();
  if (normalized === "je") return "ai";
  if (normalized === "tu") return "as";
  if (normalized === "il" || normalized === "elle") return "a";
  if (normalized === "nous") return "avons";
  if (normalized === "vous") return "avez";
  return "ont";
}

function getSubjectNote(subject) {
  if (subject.label === "Je" || subject.label === "Tu" || subject.label === "Nous" || subject.label === "Vous") {
    return `${subject.label} (${subject.gender === "f" ? "féminin" : "masculin"}${subject.plural ? " pluriel" : ""})`;
  }
  return subject.label;
}

function makeQuestion() {
  const subject = getRandomItem(subjects);
  const verb = getRandomItem(verbs);
  const complement = getRandomItem(complements);
  const correct = buildSentence(subject, verb, complement);
  const wrongAuxiliary = `${subject.label} ${getAvoirAuxiliary(subject)} ${addAgreement(verb.participle, subject)} ${complement}.`;
  const wrongAgreement = `${subject.label} ${subject.auxiliary} ${verb.participle} ${complement}.`;
  const wrongGender = `${subject.label} ${subject.auxiliary} ${addAgreement(verb.participle, { ...subject, gender: subject.gender === "f" ? "m" : "f" })} ${complement}.`;
  const options = shuffle([correct, wrongAuxiliary, wrongAgreement, wrongGender]).filter(
    (option, index, all) => all.indexOf(option) === index
  );

  while (options.length < 4) {
    const extraVerb = getRandomItem(verbs);
    const extra = buildSentence(subject, extraVerb, complement);
    if (!options.includes(extra)) options.push(extra);
  }

  return {
    subject,
    verb,
    complement,
    correct,
    options: shuffle(options.slice(0, 4)),
  };
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function setView(viewId) {
  views.forEach((view) => view.classList.toggle("is-active", view.id === viewId));
  tabButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === viewId);
  });
}

function renderVerbHouse() {
  verbHouse.innerHTML = verbs
    .map(
      (verb) => `
        <div class="verb-chip">
          <b>${verb.infinitive}</b>
          <span>${verb.participle} · ${verb.meaning}</span>
        </div>
      `
    )
    .join("");
}

function renderProgress() {
  const mastery = state.attempts === 0 ? 0 : Math.round((state.correct / state.attempts) * 100);
  masteryValue.textContent = `${mastery}%`;
  masteryBar.style.width = `${mastery}%`;
  correctValue.textContent = state.correct;
  attemptValue.textContent = state.attempts;
  bestStreakValue.textContent = state.bestStreak;
  streakBadge.textContent = `Série ${state.streak}`;

  if (state.attempts === 0) {
    progressNote.textContent = "Complète des exercices pour progresser.";
  } else if (mastery >= 85) {
    progressNote.textContent = "Très bien : tu maîtrises l'auxiliaire et l'accord.";
  } else if (mastery >= 60) {
    progressNote.textContent = "Bon progrès : révise les terminaisons -e, -s, -es.";
  } else {
    progressNote.textContent = "Continue : repère d'abord le sujet et le nombre.";
  }
}

function renderQuiz() {
  state.answered = false;
  state.quizQuestion = makeQuestion();
  questionCount.textContent = `Question ${(state.currentQuestion % 10) + 1} sur 10`;
  quizPrompt.innerHTML = `
    Sujet : <strong>${getSubjectNote(state.quizQuestion.subject)}</strong>.
    Verbe : <strong>${state.quizQuestion.verb.infinitive}</strong>
    (${state.quizQuestion.verb.meaning}).
  `;
  feedback.textContent = "";
  feedback.className = "feedback";
  nextButton.disabled = true;
  answerOptions.innerHTML = "";

  state.quizQuestion.options.forEach((option) => {
    const button = document.createElement("button");
    button.className = "answer-option";
    button.type = "button";
    button.textContent = option;
    button.addEventListener("click", () => checkOption(button, option));
    answerOptions.append(button);
  });
}

function checkOption(button, option) {
  if (state.answered) return;

  const isCorrect = option === state.quizQuestion.correct;
  state.answered = true;
  state.attempts += 1;

  if (isCorrect) {
    state.correct += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    feedback.textContent = "Correct. Tu as utilisé être et le participe s'accorde avec le sujet.";
    feedback.classList.add("is-good");
  } else {
    state.streak = 0;
    feedback.innerHTML = `Presque. La forme correcte est <strong>${state.quizQuestion.correct}</strong>`;
    feedback.classList.add("is-bad");
  }

  [...answerOptions.children].forEach((optionButton) => {
    optionButton.disabled = true;
    if (optionButton.textContent === state.quizQuestion.correct) {
      optionButton.classList.add("is-correct");
    }
  });

  if (!isCorrect) button.classList.add("is-wrong");
  nextButton.disabled = false;
  renderProgress();
}

function resetQuiz() {
  state.currentQuestion = 0;
  state.correct = 0;
  state.attempts = 0;
  state.streak = 0;
  state.bestStreak = 0;
  renderProgress();
  renderQuiz();
}

function nextQuestion() {
  state.currentQuestion += 1;
  renderQuiz();
}

function renderWritingQuestion() {
  state.writingQuestion = makeQuestion();
  builderPrompt.innerHTML = `
    Écris en français : <strong>${getSubjectNote(state.writingQuestion.subject)}</strong>
    + <strong>${state.writingQuestion.verb.infinitive}</strong>
    + <strong>${state.writingQuestion.complement}</strong>.
  `;
  writtenAnswer.value = "";
  builderFeedback.textContent = "";
  builderFeedback.className = "feedback";
  if (document.querySelector("#trainer").classList.contains("is-active")) {
    writtenAnswer.focus();
  }
}

function checkWrittenAnswer() {
  const expected = state.writingQuestion.correct;
  const provided = writtenAnswer.value;

  if (!provided.trim()) {
    builderFeedback.textContent = "Écris une phrase complète avant de vérifier.";
    builderFeedback.className = "feedback is-bad";
    return;
  }

  state.attempts += 1;
  if (normalizeAnswer(provided) === normalizeAnswer(expected)) {
    state.correct += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    builderFeedback.textContent = "Parfait. La phrase est complète et bien accordée.";
    builderFeedback.className = "feedback is-good";
  } else {
    state.streak = 0;
    builderFeedback.innerHTML = `Vérifie l'auxiliaire et l'accord. Modèle : <strong>${expected}</strong>`;
    builderFeedback.className = "feedback is-bad";
  }

  renderProgress();
}

tabButtons.forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

startPracticeButton.addEventListener("click", () => {
  setView("quiz");
  renderQuiz();
});

nextButton.addEventListener("click", nextQuestion);
resetQuizButton.addEventListener("click", resetQuiz);
checkWrittenButton.addEventListener("click", checkWrittenAnswer);
newWrittenButton.addEventListener("click", renderWritingQuestion);
writtenAnswer.addEventListener("keydown", (event) => {
  if (event.key === "Enter") checkWrittenAnswer();
});

renderVerbHouse();
renderProgress();
renderQuiz();
renderWritingQuestion();
