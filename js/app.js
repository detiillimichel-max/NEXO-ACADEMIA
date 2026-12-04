const DATA_URL = "./content/python/parte-1.json";
const STORAGE_KEY = "nexo-python-parte1-progress";
let course;
let currentLesson = 0;
let completed = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
const $ = selector => document.querySelector(selector);

async function start() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error("Não foi possível carregar o curso.");
    course = await response.json();
    renderNavigation();
    renderLesson(0);
    updateProgress();
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  } catch (error) {
    $("#lesson-view").innerHTML = '<p class="loading">Não foi possível abrir o conteúdo. Conecte-se à internet uma vez para carregar a primeira versão.</p>';
    console.error(error);
  }
}

function renderNavigation() {
  $("#lesson-list").innerHTML = course.lessons.map((lesson, index) => {
    const done = completed.has(index);
    return `<button class="lesson-link ${index === currentLesson ? "active" : ""} ${done ? "done" : ""}" data-lesson="${index}">
      <span class="num">${done ? "✓" : String(index + 1).padStart(2, "0")}</span>
      <span>${lesson.title}<small>${lesson.range}</small></span>
    </button>`;
  }).join("");
  $("#lesson-list").querySelectorAll("[data-lesson]").forEach(button => button.addEventListener("click", () => renderLesson(Number(button.dataset.lesson))));
}

function renderLesson(index) {
  currentLesson = index;
  const lesson = course.lessons[index];
  renderNavigation();
  const commands = lesson.commands.map(item => `<div class="command"><span class="command-num">${item.n}</span><div><code>${escapeHtml(item.code)}</code><p>${escapeHtml(item.description)}</p></div></div>`).join("");
  $("#lesson-view").innerHTML = `
    <span class="lesson-kicker">PYTHON • PARTE 1 • AULA ${String(index + 1).padStart(2, "0")}</span>
    <h2>${lesson.title}</h2>
    <p class="lesson-intro">${lesson.intro}</p>
    <div class="voice-bar">
      <button class="btn primary" id="speak">🔊 Ouvir aula</button>
      <button class="btn" id="stop-speech">■ Parar voz</button>
    </div>
    <section class="concept"><h3>O que você vai aprender</h3><p>${lesson.explanation}</p></section>
    <h3 class="section-title">Comandos desta aula</h3>
    <p class="hint">Leia os exemplos na ordem. Alguns comandos usam variáveis criadas nas linhas anteriores. Para enxergar resultados, use <code>print()</code>.</p>
    <div class="command-list">${commands}</div>
    <section class="exercise">
      <h3>🧠 Vamos praticar?</h3>
      <p class="hint">Responda e confira a explicação. Cada aula tem uma questão inicial de verificação.</p>
      <p class="question">${lesson.exercise.question}</p>
      <div class="answers">${lesson.exercise.options.map((option, i) => `<label class="answer"><input type="radio" name="answer" value="${i}"><span>${escapeHtml(option)}</span></label>`).join("")}</div>
      <p id="feedback" class="feedback" aria-live="polite"></p>
      <div class="exercise-actions">
        <button class="btn primary" id="check-answer">Corrigir resposta</button>
        <button class="btn" id="show-explanation">Ver explicação</button>
      </div>
    </section>
    <div class="lesson-footer">
      <button class="btn" id="previous" ${index === 0 ? "disabled" : ""}>← Aula anterior</button>
      <button class="btn primary" id="complete">${completed.has(index) ? "✓ Aula concluída" : "Marcar como concluída"}</button>
      <button class="btn" id="next" ${index === course.lessons.length - 1 ? "disabled" : ""}>Próxima aula →</button>
    </div>`;
  $("#speak").addEventListener("click", () => speakLesson(lesson));
  $("#stop-speech").addEventListener("click", stopSpeech);
  $("#check-answer").addEventListener("click", checkAnswer);
  $("#show-explanation").addEventListener("click", () => showFeedback(lesson.exercise.explanation, ""));
  $("#complete").addEventListener("click", () => {
    completed.add(index);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
    renderNavigation(); updateProgress();
    $("#complete").textContent = "✓ Aula concluída";
  });
  $("#previous").addEventListener("click", () => renderLesson(index - 1));
  $("#next").addEventListener("click", () => renderLesson(index + 1));
  window.scrollTo({top: 0, behavior: "smooth"});
}

function checkAnswer() {
  const selected = document.querySelector('input[name="answer"]:checked');
  if (!selected) return showFeedback("Escolha uma resposta antes de corrigir.", "bad");
  const lesson = course.lessons[currentLesson];
  const correct = Number(selected.value) === lesson.exercise.correct;
  showFeedback((correct ? "Muito bem! " : "Ainda não. ") + lesson.exercise.explanation, correct ? "good" : "bad");
}
function showFeedback(message, type) {
  const feedback = $("#feedback");
  feedback.textContent = message;
  feedback.className = "feedback " + type;
}
function speakLesson(lesson) {
  if (!("speechSynthesis" in window)) {
    showFeedback("A leitura por voz não é suportada neste navegador. Você ainda pode ler a aula normalmente.", "bad");
    return;
  }
  stopSpeech();
  const text = [lesson.title, lesson.intro, lesson.explanation, ...lesson.commands.map(c => c.n + ". " + c.code + ". " + c.description), "Exercício. " + lesson.exercise.question].join(". ");
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "pt-BR";
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
}
function stopSpeech() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}
function updateProgress() {
  const count = completed.size;
  $("#progress-text").textContent = count + " de " + course.lessons.length + " aulas";
  $("#progress-bar").style.width = (count / course.lessons.length * 100) + "%";
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
start();