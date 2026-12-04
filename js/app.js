const DATA_URL = "./content/python/parte-1.json";
const STORAGE_KEY = "nexo-python-parte1-progress";
let course;
let currentLesson = 0;
let completed = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
const $ = selector => document.querySelector(selector);

async function start() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error("Não foi possível carregar a trilha.");
    course = await response.json();
    if (!Array.isArray(course.lessons) || course.lessons.length === 0) renderComingSoon();
    else { renderNavigation(); renderLesson(0); updateProgress(); }
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  } catch (error) {
    $("#lesson-view").innerHTML = '<p class="loading">Não foi possível abrir o conteúdo. Verifique sua conexão e tente novamente.</p>';
    console.error(error);
  }
}
function renderComingSoon() {
  $("#lesson-list").innerHTML = '<p class="hint">A trilha está sendo preparada.</p>';
  $("#progress-text").textContent = "Conteúdo em preparação";
  $("#progress-bar").style.width = "0%";
  $("#lesson-view").innerHTML = `
    <span class="lesson-kicker">NEXO ACADEMIA • PYTHON</span>
    <h2>Estamos preparando aulas de verdade.</h2>
    <p class="lesson-intro">As aulas demonstrativas foram retiradas. A próxima versão terá explicações completas, exemplos acompanhados, material ilustrado e atividades para você praticar.</p>
    <section class="concept"><h3>Como será cada aula</h3>
      <p><strong>1. Explicação passo a passo</strong><br>Você vai entender o assunto desde o começo, com exemplos do cotidiano.</p>
      <p><strong>2. PDF ilustrado</strong><br>Material de apoio com desenhos, esquemas, exemplos e resumo.</p>
      <p><strong>3. Videoaula</strong><br>Vídeos relacionados ao conteúdo, apresentados no aplicativo quando a fonte permitir.</p>
      <p><strong>4. Voz e exercícios</strong><br>Você poderá ouvir a explicação, responder perguntas e resolver atividades práticas.</p>
    </section>
    <p class="hint">A estrutura do aplicativo e o recurso de leitura por voz foram preservados. O conteúdo novo será adicionado quando estiver pronto.</p>`;
  stopSpeech();
}
function renderNavigation() {
  $("#lesson-list").innerHTML = course.lessons.map((lesson,index) => {
    const done=completed.has(index);
    return `<button class="lesson-link ${index===currentLesson?"active":""} ${done?"done":""}" data-lesson="${index}"><span class="num">${done?"✓":String(index+1).padStart(2,"0")}</span><span>${lesson.title}<small>${lesson.range||""}</small></span></button>`;
  }).join("");
  $("#lesson-list").querySelectorAll("[data-lesson]").forEach(button=>button.addEventListener("click",()=>renderLesson(Number(button.dataset.lesson))));
}
function renderLesson(index) {
  currentLesson=index; const lesson=course.lessons[index]; renderNavigation();
  const commands=lesson.commands.map(item=>`<div class="command"><span class="command-num">${item.n}</span><div><code>${escapeHtml(item.code)}</code><p>${escapeHtml(item.description)}</p></div></div>`).join("");
  $("#lesson-view").innerHTML=`<span class="lesson-kicker">PYTHON • PARTE 1 • AULA ${String(index+1).padStart(2,"0")}</span><h2>${escapeHtml(lesson.title)}</h2><p class="lesson-intro">${escapeHtml(lesson.intro)}</p><div class="voice-bar"><button class="btn primary" id="speak">🔊 Ouvir aula</button><button class="btn" id="stop-speech">■ Parar voz</button></div><section class="concept"><h3>O que você vai aprender</h3><p>${escapeHtml(lesson.explanation)}</p></section>${lesson.objectives?.length ? `<section class="concept"><h3>Ao final desta aula</h3><ul>${lesson.objectives.map(item=>`<li>${escapeHtml(item)}</li>`).join("")}</ul></section>` : ""}${lesson.video ? `<section class="concept"><h3>🎬 Videoaula complementar</h3><p><strong>${escapeHtml(lesson.video.title)}</strong></p><p>${escapeHtml(lesson.video.note)}</p><a class="btn primary" href="${escapeHtml(lesson.video.url)}" target="_blank" rel="noopener noreferrer">Assistir videoaula ↗</a></section>` : ""}<h3 class="section-title">Comandos desta aula</h3><p class="hint">Leia os exemplos na ordem. Para enxergar resultados, use <code>print()</code>.</p><div class="command-list">${commands}</div><section class="exercise"><h3>🧠 Vamos praticar?</h3><p class="question">${escapeHtml(lesson.exercise.question)}</p><div class="answers">${lesson.exercise.options.map((option,i)=>`<label class="answer"><input type="radio" name="answer" value="${i}"><span>${escapeHtml(option)}</span></label>`).join("")}</div><p id="feedback" class="feedback" aria-live="polite"></p><div class="exercise-actions"><button class="btn primary" id="check-answer">Corrigir resposta</button><button class="btn" id="show-explanation">Ver explicação</button></div></section>${lesson.practice?.length ? `<section class="concept"><h3>✍️ Pratique também</h3><ol>${lesson.practice.map(item=>`<li>${escapeHtml(item)}</li>`).join("")}</ol></section>` : ""}${lesson.summary?.length ? `<section class="concept"><h3>Resumo para revisar</h3><ul>${lesson.summary.map(item=>`<li>${escapeHtml(item)}</li>`).join("")}</ul></section>` : ""}<div class="lesson-footer"><button class="btn" id="previous" ${index===0?"disabled":""}>← Aula anterior</button><button class="btn primary" id="complete">${completed.has(index)?"✓ Aula concluída":"Marcar como concluída"}</button><button class="btn" id="next" ${index===course.lessons.length-1?"disabled":""}>Próxima aula →</button></div>`;
  $("#speak").addEventListener("click",()=>speakLesson(lesson)); $("#stop-speech").addEventListener("click",stopSpeech);
  $("#check-answer").addEventListener("click",checkAnswer); $("#show-explanation").addEventListener("click",()=>showFeedback(lesson.exercise.explanation,""));
  $("#complete").addEventListener("click",()=>{completed.add(index);localStorage.setItem(STORAGE_KEY,JSON.stringify([...completed]));renderNavigation();updateProgress();$("#complete").textContent="✓ Aula concluída";});
  $("#previous").addEventListener("click",()=>renderLesson(index-1)); $("#next").addEventListener("click",()=>renderLesson(index+1)); window.scrollTo({top:0,behavior:"smooth"});
}
function checkAnswer(){const selected=document.querySelector('input[name="answer"]:checked');if(!selected)return showFeedback("Escolha uma resposta antes de corrigir.","bad");const lesson=course.lessons[currentLesson];const correct=Number(selected.value)===lesson.exercise.correct;showFeedback((correct?"Muito bem! ":"Ainda não. ")+lesson.exercise.explanation,correct?"good":"bad");}
function showFeedback(message,type){const feedback=$("#feedback");feedback.textContent=message;feedback.className="feedback "+type;}
function speakLesson(lesson){if(!("speechSynthesis"in window)){showFeedback("A leitura por voz não é suportada neste navegador.","bad");return;}stopSpeech();const text=[lesson.title,lesson.intro,lesson.explanation,...lesson.commands.map(c=>c.n+". "+c.code+". "+c.description),"Exercício. "+lesson.exercise.question].join(". ");const utterance=new SpeechSynthesisUtterance(text);utterance.lang="pt-BR";utterance.rate=0.9;window.speechSynthesis.speak(utterance);}
function stopSpeech(){if("speechSynthesis"in window)window.speechSynthesis.cancel();}
function updateProgress(){const count=completed.size;$("#progress-text").textContent=count+" de "+course.lessons.length+" aulas";$("#progress-bar").style.width=(count/course.lessons.length*100)+"%";}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));}
start();

async function loadVideoLibrary(){
 try{
  const response=await fetch("./content/python/trilha-1-videos.json");
  if(!response.ok)throw new Error("Biblioteca de vídeos indisponível");
  const library=await response.json();
  const section=document.createElement("section");
  section.className="video-library";
  section.innerHTML=`<div class="library-heading"><span class="lesson-kicker">BIBLIOTECA DE VÍDEOS</span><h2>Trilha 1 — Python para iniciantes</h2><p class="hint">Selecione uma aula. O vídeo será reproduzido aqui dentro do NEXO ACADEMIA.</p></div><div class="video-layout"><nav class="video-lesson-list" aria-label="Aulas em vídeo">${library.lessons.map((v,i)=>`<button class="video-choice ${i===0?"selected":""}" data-video="${i}"><strong>Aula ${v.number}</strong><span>Assistir videoaula</span></button>`).join("")}</nav><div class="video-stage"><div id="nexo-video-frame" class="video-frame"></div><h3 id="nexo-video-title"></h3><p id="nexo-video-status" class="hint"></p><a id="nexo-video-open" class="btn" target="_blank" rel="noopener noreferrer">Abrir no YouTube</a></div></div><div class="complementary"><h3>Material complementar</h3><p>${library.complementary[0].title}</p><p class="hint">${library.complementary[0].note}</p><button id="nexo-extra-play" class="btn primary">Assistir no aplicativo</button><div id="nexo-extra-frame"></div></div>`;
  document.querySelector(".shell").appendChild(section);
  function play(v,target){document.getElementById(target).innerHTML=`<iframe src="${v.embedUrl}" title="${v.title}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;}
  function select(i){const v=library.lessons[i];section.querySelectorAll("[data-video]").forEach((b,n)=>b.classList.toggle("selected",n===i));play(v,"nexo-video-frame");document.getElementById("nexo-video-title").textContent=v.title;document.getElementById("nexo-video-status").textContent=v.materialStatus;document.getElementById("nexo-video-open").href=v.watchUrl;}
  section.querySelectorAll("[data-video]").forEach(b=>b.addEventListener("click",()=>select(Number(b.dataset.video))));
  select(0);
  document.getElementById("nexo-extra-play").addEventListener("click",()=>play(library.complementary[0],"nexo-extra-frame"));
 }catch(error){console.error(error);}
}
loadVideoLibrary();
