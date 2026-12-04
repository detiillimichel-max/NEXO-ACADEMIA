const VIDEO_URL="./content/python/trilha-1-videos.json";
const CONTENT_URL="./content/python/parte-1.json";
const STORAGE_KEY="nexo-python-trilha1-progress";
const LAB_KEY="nexo-python-lab";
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
 const saved=localStorage.getItem(LAB_KEY+"-"+number);
 const starter=saved||'print("Olá, mundo!")';
 $("#lesson-view").innerHTML=`
 <div class="lesson-heading"><span class="lesson-kicker">TRILHA 1 • PYTHON PARA INICIANTES</span><p class="lesson-number">AULA ${number}</p><h2>${escapeHtml(video.title)}</h2><p class="lesson-intro">Assista à videoaula e pratique em um repositório de treinamento.</p></div>
 <section class="lesson-section"><div class="section-heading"><span>01</span><div><h3>Videoaula</h3><p>Reprodução dentro do NEXO ACADEMIA</p></div></div><div class="lesson-video-frame"><iframe src="${video.embedUrl}" title="${escapeHtml(video.title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div><a class="text-link" href="${video.watchUrl}" target="_blank" rel="noopener noreferrer">Se o vídeo não carregar, abrir no YouTube</a></section>
 <section class="lesson-section"><div class="section-heading"><span>02</span><div><h3>Apostila em PDF</h3><p>Material de apoio para estudar</p></div></div>${lesson?.pdf?`<a class="btn primary" href="./materiais/python/${encodeURIComponent(lesson.pdf)}" target="_blank" rel="noopener">Abrir apostila em PDF</a>`:'<p class="pending-material">A apostila específica desta aula será publicada após a validação do conteúdo. Não mostramos um PDF de outra aula.</p>'}</section>
 <section class="lesson-section"><div class="section-heading"><span>03</span><div><h3>Explicação passo a passo</h3><p>Conteúdo didático ligado ao vídeo</p></div></div>${lesson?.explanation?`<p>${escapeHtml(lesson.explanation)}</p><div class="voice-bar"><button class="btn" id="speak">🔊 Ouvir explicação</button><button class="btn" id="stop-speech">Parar voz</button></div>`:'<p class="pending-material">A explicação específica será escrita depois da validação desta videoaula.</p>'}</section>
 <section class="lesson-section coding-lab"><div class="section-heading"><span>04</span><div><h3>Laboratório prático</h3><p>Um pequeno repositório para escrever, executar e conferir seu código</p></div></div>
 <div class="repo-top"><div><span class="repo-mark">⌘</span><strong>nexo-academia / aula-${String(number).padStart(2,"0")}</strong><span class="repo-public">Público • ambiente simulado</span></div><span class="repo-branch">⑂ main</span></div>
 <div class="repo-body"><aside class="repo-files"><strong>Arquivos</strong><button class="repo-file active" type="button">▤ README.md</button><button class="repo-file active" type="button">🐍 main.py</button></aside>
 <div class="repo-editor"><div class="editor-head"><span>🐍 main.py</span><span>Python 3 • editor de treino</span></div><label class="sr-only" for="code-editor">Código Python</label><textarea id="code-editor" spellcheck="false" autocapitalize="off" autocomplete="off">${escapeHtml(starter)}</textarea><div class="editor-actions"><button class="btn primary" id="run-code">▶ Executar</button><button class="btn" id="reset-code">Restaurar exemplo</button><span id="save-state">Salvo neste aparelho</span></div>
 <div class="terminal"><div class="terminal-head"><span>● Terminal</span><span id="run-status">Aguardando execução</span></div><pre id="terminal-output">Clique em Executar para ver o resultado do seu programa.</pre></div></div></div>
 <div class="mission"><strong>🎯 Missão da aula</strong><p id="mission-text">Altere o texto do programa para mostrar uma saudação sua. Depois execute e confira a saída.</p><p class="mission-hint">Este laboratório executa uma seleção segura de comandos básicos de Python (print com textos e contas). Não é um GitHub real nem substitui o interpretador Python completo.</p><div id="mission-result" aria-live="polite"></div></div>
 </section>
 <div class="lesson-footer"><button class="btn" id="previous" ${number===0?"disabled":""}>← Aula anterior</button><button class="btn primary" id="complete">${completed.has(number)?"✓ Aula concluída":"Marcar como concluída"}</button><button class="btn" id="next" ${number===9?"disabled":""}>Próxima aula →</button></div>`;
 $("#previous").addEventListener("click",()=>renderLesson(number-1));$("#next").addEventListener("click",()=>renderLesson(number+1));
 $("#complete").addEventListener("click",()=>{completed.add(number);localStorage.setItem(STORAGE_KEY,JSON.stringify([...completed]));renderNavigation();updateProgress();$("#complete").textContent="✓ Aula concluída";});
 $("#speak")?.addEventListener("click",()=>speak(lesson));$("#stop-speech")?.addEventListener("click",stopSpeech);
 const editor=$("#code-editor");
 editor.addEventListener("input",()=>{localStorage.setItem(LAB_KEY+"-"+number,editor.value);$("#save-state").textContent="Alterações salvas";});
 $("#run-code").addEventListener("click",()=>runPythonPractice(editor.value));
 $("#reset-code").addEventListener("click",()=>{editor.value='print("Olá, mundo!")';localStorage.setItem(LAB_KEY+"-"+number,editor.value);$("#save-state").textContent="Exemplo restaurado";$("#terminal-output").textContent="Clique em Executar para ver o resultado.";$("#run-status").textContent="Aguardando execução";$("#mission-result").textContent="";});
 window.scrollTo({top:0,behavior:"smooth"});
}
function runPythonPractice(source){
 const lines=source.split(/\r?\n/),output=[];let error="";
 for(let i=0;i<lines.length;i++){
  const line=lines[i].trim();if(!line||line.startsWith("#"))continue;
  const m=line.match(/^print\(\s*(?:"([^"]*)"|'([^']*)'|(-?\d+(?:\.\d+)?\s*(?:[+*/-]\s*-?\d+(?:\.\d+)?)*))\s*\)$/);
  if(!m){error="Linha "+(i+1)+": este laboratório inicial aceita print("texto") e contas numéricas simples dentro de print(). Confira aspas, parênteses e operadores.";break;}
  if(m[1]!==undefined||m[2]!==undefined)output.push(m[1]??m[2]);
  else{
   const expr=m[3].replace(/\s/g,"");
   if(!/^-?[\d.]+(?:[+*/-]-?[\d.]+)*$/.test(expr)){error="Expressão numérica não reconhecida.";break;}
   try{const value=Function('"use strict";return ('+expr+')')();if(!Number.isFinite(value))throw new Error();output.push(String(Number.isInteger(value)?value:Number(value.toFixed(8))));}catch{error="Não foi possível calcular esta expressão." ;break;}
  }
 }
 const terminal=$("#terminal-output"),status=$("#run-status"),result=$("#mission-result");
 if(error){terminal.textContent=error;status.textContent="Erro no programa";status.className="run-error";result.textContent="Revise o código e tente novamente.";return;}
 terminal.textContent=output.length?output.join("\n"):"(programa executado sem saída)";
 status.textContent="Execução concluída";status.className="run-ok";
 const hasGreeting=output.some(x=>/olá|ola|bom dia|boa tarde|boa noite/i.test(x));
 result.textContent=hasGreeting?"✓ Missão cumprida: seu programa mostrou uma saudação.":"Programa executado. Para concluir a missão, mostre uma saudação no terminal.";
}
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