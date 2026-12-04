const VIDEO_URL="./content/python/trilha-1-videos.json";
const CONTENT_URL="./content/python/parte-1.json";
const STORAGE_KEY="nexo-python-trilha1-progress";
let library,courseContent,activeNumber=0;
let completed=new Set(JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]"));
const $=s=>document.querySelector(s);
async function start(){
 try{
  const [vr,cr]=await Promise.all([fetch(VIDEO_URL),fetch(CONTENT_URL)]);
  if(!vr.ok)throw new Error("Videoaulas indisponíveis");
  library=await vr.json();courseContent=cr.ok?await cr.json():{lessons:[]};
  renderNavigation();renderLesson(0);updateProgress();renderComplementary();
  if("serviceWorker"in navigator)navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
 }catch(e){$("#lesson-view").innerHTML='<p class="loading">Não foi possível carregar a trilha. Verifique sua conexão.</p>';console.error(e);}
}
function renderNavigation(){
 $("#lesson-list").innerHTML=library.lessons.map(v=>`<button class="lesson-link ${activeNumber===v.number?"active":""} ${completed.has(v.number)?"done":""}" data-number="${v.number}"><span class="num">${completed.has(v.number)?"✓":String(v.number).padStart(2,"0")}</span><span>Aula ${v.number}<small>${completed.has(v.number)?"Concluída":"Python para iniciantes"}</small></span></button>`).join("");
 $("#lesson-list").querySelectorAll("[data-number]").forEach(b=>b.addEventListener("click",()=>renderLesson(Number(b.dataset.number))));
}
function renderLesson(number){
 activeNumber=number;const video=library.lessons.find(v=>v.number===number);if(!video)return;
 stopSpeech();renderNavigation();
 const lesson=courseContent.lessons?.find(l=>Number(l.lessonNumber)===number);
 $("#lesson-view").innerHTML=`
 <div class="lesson-heading"><span class="lesson-kicker">TRILHA 1 • PYTHON PARA INICIANTES</span><p class="lesson-number">AULA ${number}</p><h2>${escapeHtml(video.title)}</h2><p class="lesson-intro">Assista à videoaula e acompanhe os materiais desta etapa.</p></div>
 <section class="lesson-section"><div class="section-heading"><span>01</span><div><h3>Videoaula</h3><p>Reprodução dentro do NEXO ACADEMIA</p></div></div><div class="lesson-video-frame"><iframe src="${video.embedUrl}" title="${escapeHtml(video.title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div><a class="text-link" href="${video.watchUrl}" target="_blank" rel="noopener noreferrer">Se o vídeo não carregar, abrir no YouTube</a></section>
 <section class="lesson-section"><div class="section-heading"><span>02</span><div><h3>Apostila em PDF</h3><p>Material de apoio para estudar</p></div></div>${lesson?.pdf?`<a class="btn primary" href="./materiais/python/${encodeURIComponent(lesson.pdf)}" target="_blank" rel="noopener">Abrir apostila em PDF</a>`:'<p class="pending-material">A apostila específica desta aula está em preparação. Não exibimos um arquivo vazio ou de outra aula.</p>'}</section>
 <section class="lesson-section"><div class="section-heading"><span>03</span><div><h3>Explicação passo a passo</h3><p>Conteúdo didático ligado ao vídeo</p></div></div>${lesson?.explanation?`<p>${escapeHtml(lesson.explanation)}</p><div class="voice-bar"><button class="btn" id="speak">🔊 Ouvir explicação</button><button class="btn" id="stop-speech">Parar voz</button></div>`:'<p class="pending-material">A explicação será escrita após a validação do conteúdo desta videoaula, para não ensinar um assunto diferente do apresentado.</p>'}</section>
 <section class="lesson-section"><div class="section-heading"><span>04</span><div><h3>Exercícios e prática</h3><p>Fixação do que foi estudado</p></div></div>${lesson?.exercise?renderExercise(lesson.exercise):'<p class="pending-material">Os exercícios e o gabarito serão preparados junto com a explicação desta aula.</p>'}</section>
 <div class="lesson-footer"><button class="btn" id="previous" ${number===0?"disabled":""}>← Aula anterior</button><button class="btn primary" id="complete">${completed.has(number)?"✓ Aula concluída":"Marcar como concluída"}</button><button class="btn" id="next" ${number===9?"disabled":""}>Próxima aula →</button></div>`;
 $("#previous").addEventListener("click",()=>renderLesson(number-1));$("#next").addEventListener("click",()=>renderLesson(number+1));
 $("#complete").addEventListener("click",()=>{completed.add(number);localStorage.setItem(STORAGE_KEY,JSON.stringify([...completed]));renderNavigation();updateProgress();$("#complete").textContent="✓ Aula concluída";});
 $("#speak")?.addEventListener("click",()=>speak(lesson));$("#stop-speech")?.addEventListener("click",stopSpeech);
 $("#check-answer")?.addEventListener("click",()=>checkAnswer(lesson.exercise));$("#show-explanation")?.addEventListener("click",()=>feedback(lesson.exercise.explanation,""));
 window.scrollTo({top:0,behavior:"smooth"});
}
function renderExercise(e){return `<div class="exercise"><p class="question">${escapeHtml(e.question)}</p><div class="answers">${e.options.map((o,i)=>`<label class="answer"><input type="radio" name="answer" value="${i}"><span>${escapeHtml(o)}</span></label>`).join("")}</div><p id="feedback" class="feedback" aria-live="polite"></p><div class="exercise-actions"><button class="btn primary" id="check-answer">Corrigir resposta</button><button class="btn" id="show-explanation">Ver explicação</button></div></div>`;}
function checkAnswer(e){const s=document.querySelector('input[name="answer"]:checked');if(!s)return feedback("Escolha uma resposta antes de corrigir.","bad");const ok=Number(s.value)===e.correct;feedback((ok?"Muito bem! ":"Ainda não. ")+e.explanation,ok?"good":"bad");}
function feedback(m,t){const el=$("#feedback");if(el){el.textContent=m;el.className="feedback "+t;}}
function speak(l){if(!("speechSynthesis"in window)||!l)return;stopSpeech();const u=new SpeechSynthesisUtterance(l.title+". "+l.explanation);u.lang="pt-BR";u.rate=.9;speechSynthesis.speak(u);}
function stopSpeech(){if("speechSynthesis"in window)speechSynthesis.cancel();}
function updateProgress(){$("#progress-text").textContent=completed.size+" de 10 aulas concluídas";$("#progress-bar").style.width=(completed.size/10*100)+"%";}
function renderComplementary(){
 const extra=library.complementary?.[0];if(!extra)return;
 const el=document.createElement("section");el.className="complementary-lesson";
 el.innerHTML=`<span class="lesson-kicker">CONTEÚDO EXTRA</span><h2>Material complementar</h2><h3>${escapeHtml(extra.title)}</h3><p>${escapeHtml(extra.note)}</p><button class="btn primary" id="play-extra">Assistir no aplicativo</button><div id="extra-frame" class="lesson-video-frame hidden"></div>`;
 document.querySelector(".shell").appendChild(el);
 $("#play-extra").addEventListener("click",()=>{$("#extra-frame").classList.remove("hidden");$("#extra-frame").innerHTML=`<iframe src="${extra.embedUrl}" title="${escapeHtml(extra.title)}" loading="lazy" allowfullscreen></iframe>`;});
}
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
start();