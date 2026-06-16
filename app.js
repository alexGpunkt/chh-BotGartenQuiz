(() => {
  'use strict';

  const APP_NAME = 'Pflanzen-Rallye Botanischer Garten';
  const STORAGE_KEY = 'pflanzen_rallye_bg_v2';
  const TEACHER_STORAGE = 'pflanzen_rallye_teacher_imports_v2';
  const TEACHER_PIN = '2468';
  const TASKS_PER_TEAM = 8;

  const SUPABASE_URL = 'https://sntbedutlztfsyzlxqfl.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_nWFLSFS56Pg6QLeCz1IC1Q_3P7KqD80';

  const taskPool = [
    {id:'schutz', title:'Pflanze mit Schutzmerkmal', area:'Freiland, Gewächshaus oder Arboretum', code:'BG-SCHUTZ-01', max:5, task:'Findet eine Pflanze, die sich vermutlich vor Tieren, Hitze oder Trockenheit schützt.', fields:[['plant','Name vom Schild'],['place','Genauer Standort / Bereich'],['observe','Welche sichtbaren Schutzmerkmale erkennt ihr?'],['explain','Wovor könnte sich die Pflanze schützen? Begründet.']]},
    {id:'arznei', title:'Arznei oder Gift?', area:'Arzneipflanzengarten', code:'BG-ARZ-02', max:5, task:'Findet eine Pflanze, die Menschen nutzen, die aber bei falscher Anwendung problematisch sein könnte.', fields:[['plant','Name der Pflanze'],['sign','Welche Information steht auf dem Schild?'],['observe','Welcher Pflanzenteil ist auffällig?'],['explain','Warum können Pflanzen nützlich und gefährlich zugleich sein?']]},
    {id:'blatt', title:'Blattdetektive', area:'beliebiger Gartenbereich', code:'BG-BLATT-03', max:6, task:'Findet drei Pflanzen mit deutlich unterschiedlichen Blattformen.', fields:[['plant','Namen der drei Pflanzen'],['place','Wo habt ihr sie gefunden?'],['observe','Beschreibt die drei Blattformen genau.'],['explain','Welche Blattform ist am ungewöhnlichsten? Warum?']]},
    {id:'duft', title:'Duftspur', area:'Duft- und Tastgarten oder Arzneipflanzengarten', code:'BG-DUFT-04', max:4, task:'Findet eine Pflanze, die deutlich riecht.', fields:[['plant','Name der Pflanze'],['place','Wo steht sie?'],['observe','Wie riecht sie? Beschreibt ohne Fachwörter.'],['explain','Welcher Pflanzenteil riecht besonders?']]},
    {id:'welt', title:'Pflanze aus einer anderen Weltregion', area:'Gewächshaus oder Pflanzengeographie', code:'BG-WELT-05', max:5, task:'Findet eine Pflanze, die nicht typisch für Berlin wirkt.', fields:[['plant','Name der Pflanze'],['place','Wo habt ihr sie gefunden?'],['observe','Welche Merkmale fallen auf?'],['explain','Warum könnten diese Merkmale in der Herkunftsregion nützlich sein?']]},
    {id:'wasser', title:'Wasser- oder Sumpfpflanze', area:'Sumpf- und Wassergarten', code:'BG-WASSER-06', max:4, task:'Findet eine Pflanze, die erkennbar an Wasser oder feuchte Böden angepasst ist.', fields:[['plant','Name der Pflanze'],['place','Wächst sie im Wasser, am Ufer oder auf feuchtem Boden?'],['observe','Welche Merkmale passen zum Lebensraum?'],['explain','Warum ist dieser Standort für die Pflanze geeignet?']]},
    {id:'name', title:'Namenscode', area:'beliebiger Gartenbereich', code:'BG-NAME-07', max:4, task:'Findet eine Pflanze, deren deutscher Name eine Eigenschaft oder einen Lebensraum enthält.', fields:[['plant','Deutscher Name der Pflanze'],['place','Wo habt ihr sie gefunden?'],['observe','Welche Eigenschaft steckt im Namen?'],['explain','Passt der Name zur Pflanze oder zum Standort? Begründet.']]},
    {id:'vergleich', title:'Zwei Pflanzen im Vergleich', area:'ein Bereich eurer Wahl', code:'BG-VERGLEICH-08', max:6, task:'Sucht zwei Pflanzen, die im selben Bereich stehen, aber sehr unterschiedlich aussehen.', fields:[['plant','Namen der beiden Pflanzen'],['place','Wo stehen sie?'],['observe','Vergleicht Blätter, Größe, Farbe und Standort.'],['explain','Welche Unterschiede sind am auffälligsten?']]},
    {id:'unbekannt', title:'Die unbekannte Pflanze', area:'beliebiger Gartenbereich', code:'BG-UNBEKANNT-09', max:5, task:'Wählt eine interessante Pflanze. Beschreibt sie zuerst, bevor ihr das Schild lest.', fields:[['before','Beschreibung vor dem Lesen des Schildes'],['plant','Name nach dem Lesen des Schildes'],['place','Wo habt ihr sie gefunden?'],['explain','Was habt ihr vorher richtig erkannt? Was war überraschend?']]},
    {id:'liebling', title:'Lieblingsfund', area:'beliebiger Gartenbereich', code:'BG-FUND-10', max:4, task:'Wählt eure interessanteste Pflanze der Rallye.', fields:[['plant','Name der Pflanze'],['place','Wo steht sie?'],['observe','Was macht sie besonders?'],['explain','Warum habt ihr genau diese Pflanze gewählt?']]},
    {id:'oberflaeche', title:'Oberflächen-Profi', area:'Duft- und Tastgarten oder Freiland', code:'BG-OBER-11', max:4, task:'Findet eine Pflanze mit auffälliger Oberfläche: rau, weich, ledrig, behaart oder glatt.', fields:[['plant','Name der Pflanze'],['place','Wo steht sie?'],['observe','Wie fühlt oder wirkt die Oberfläche? Nicht anfassen, wenn unsicher.'],['explain','Welchen Vorteil könnte diese Oberfläche haben?']]},
    {id:'anpassung', title:'Anpassungs-Check', area:'Gewächshaus, Wüste, Tropen oder Pflanzengeographie', code:'BG-ANPASS-12', max:5, task:'Findet eine Pflanze mit einer klaren Anpassung an ihren Lebensraum.', fields:[['plant','Name der Pflanze'],['place','Lebensraum / Gartenbereich'],['observe','Welche Anpassung erkennt ihr?'],['explain','Wie hilft diese Anpassung beim Überleben?']]}
  ];

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  let state = load(STORAGE_KEY, null) || freshState();
  let importedTeams = load(TEACHER_STORAGE, []);
  let trackerLoaded = false;

  function freshState(){ return {studentName:'', teamName:'', pinHash:'', taskIds:[], answers:{}, collectedCodes:[], startedAt:null, updatedAt:null}; }
  function load(k, fallback){ try{return JSON.parse(localStorage.getItem(k)) ?? fallback}catch{return fallback} }
  function save(){ state.updatedAt = new Date().toISOString(); localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); renderAll(); sendProgressPing(); }
  function simpleHash(text){ let h=2166136261; for(const ch of String(text)){h^=ch.charCodeAt(0); h=Math.imul(h,16777619)} return (h>>>0).toString(16); }
  function seededRandom(seed){ let x=parseInt(simpleHash(seed),16)||123456; return ()=>{ x^=x<<13; x^=x>>>17; x^=x<<5; return ((x>>>0)%100000)/100000; }; }
  function teamTasks(teamName){ const rand=seededRandom(teamName.toLowerCase().trim()); return [...taskPool].sort(()=>rand()-.5).slice(0,TASKS_PER_TEAM).map(t=>t.id); }
  function taskById(id){ return taskPool.find(t=>t.id===id); }
  function activeTasks(){ return state.taskIds.map(taskById).filter(Boolean); }
  function doneTask(t){ const a=state.answers[t.id]||{}; return t.fields.every(([id])=>(a[id]||'').trim().length>=8) && !!a.photo; }
  function completion(){ const tasks=activeTasks(); const done=tasks.filter(doneTask).length; return {done,total:tasks.length,percent:tasks.length?Math.round(done/tasks.length*100):0}; }

  function switchScreen(id){ $$('.screen').forEach(s=>s.classList.remove('active')); $(id).classList.add('active'); }
  function switchTab(name){ $$('.tabs button').forEach(b=>b.classList.toggle('active',b.dataset.tab===name)); $$('.tab-panel').forEach(p=>p.classList.remove('active')); $('#'+name+'Tab').classList.add('active'); }

  function startOrResume(isResume=false){
    const studentName=$('#studentName').value.trim(); const teamName=$('#teamName').value.trim(); const pin=$('#teamPin').value.trim();
    if(!studentName || !teamName || pin.length<4){ alert('Bitte Name/Kürzel, Teamname und eine PIN mit mindestens 4 Ziffern eingeben.'); return; }
    if(isResume && state.pinHash && state.pinHash !== simpleHash(pin)){ alert('Diese PIN passt nicht zur gespeicherten Rallye.'); return; }
    state.studentName=studentName; state.teamName=teamName; state.pinHash=simpleHash(pin);
    if(!state.startedAt || !state.taskIds.length){ state.startedAt=new Date().toISOString(); state.taskIds=teamTasks(teamName); state.answers={}; state.collectedCodes=[]; }
    localStorage.setItem('km_student_name', studentName + ' / ' + teamName);
    window.KM_STUDENT_NAME = studentName + ' / ' + teamName;
    save(); loadTracker(); switchScreen('#rallyView'); sendProgressPing('start');
  }

  function loadTracker(){
    if(trackerLoaded) return; trackerLoaded=true;
    const s=document.createElement('script'); s.src='./tracker.js'; s.defer=true; document.body.appendChild(s);
  }

  async function sendProgressPing(kind='progress'){
    if(!state.teamName) return;
    const c=completion();
    const clientId=getClientId();
    const sessionId='sess_'+slugify(APP_NAME)+'_'+clientId;
    const action=`${kind}:${c.done}/${c.total}:${c.percent}%`;
    try{
      await fetch(`${SUPABASE_URL}/rest/v1/active_sessions?on_conflict=session_id`,{
        method:'POST', headers:{apikey:SUPABASE_KEY,Accept:'application/json','Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},
        body:JSON.stringify({session_id:sessionId,client_id:clientId,app_name:APP_NAME,student_name:window.KM_STUDENT_NAME||state.studentName,last_seen:new Date().toISOString(),action})
      });
    }catch(e){ console.debug('Progress-Ping offline/fehlgeschlagen', e); }
  }
  function slugify(text){return String(text).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'')}
  function getClientId(){ let id=localStorage.getItem('km_client_id'); if(!id){ id=(crypto&&crypto.randomUUID)?crypto.randomUUID():'id_'+Math.random().toString(36).slice(2)+'_'+Date.now(); localStorage.setItem('km_client_id',id); } return id; }

  function renderAll(){ renderStart(); renderProgress(); renderTasks(); renderCodes(); renderSummary(); renderTeacher(); }
  function renderStart(){ $('#studentName').value=state.studentName||''; $('#teamName').value=state.teamName||''; }
  function renderProgress(){ const c=completion(); $('#teamLabel').textContent=state.teamName||'Team'; $('#progressText').textContent=`${c.done}/${c.total||TASKS_PER_TEAM} erledigt`; $('#progressBar').style.width=c.percent+'%'; }

  function renderTasks(){
    const list=$('#taskList'); list.innerHTML='';
    activeTasks().forEach((t,idx)=>{
      const node=$('#taskTemplate').content.cloneNode(true); const art=node.querySelector('.task'); const a=state.answers[t.id]||{};
      art.dataset.id=t.id; art.classList.toggle('done',doneTask(t));
      node.querySelector('.task-kicker').textContent=`Aufgabe ${idx+1} · ${t.max} Punkte · Code ${t.code}`;
      node.querySelector('.task-title').textContent=t.title; node.querySelector('.task-state').textContent=doneTask(t)?'erledigt':'offen';
      node.querySelector('.task-desc').textContent=t.task; node.querySelector('.task-area').innerHTML='<strong>Bereich:</strong> '+t.area;
      const fields=node.querySelector('.fields');
      t.fields.forEach(([fid,label])=>{ const l=document.createElement('label'); l.textContent=label; const ta=document.createElement('textarea'); ta.value=a[fid]||''; ta.placeholder='Eigene Beobachtung eintragen...'; ta.addEventListener('input',()=>{ state.answers[t.id] ||= {}; state.answers[t.id][fid]=ta.value; save(); }); fields.append(l,ta); });
      const input=node.querySelector('.photo-input'); const img=node.querySelector('.preview'); const del=node.querySelector('.delete-photo');
      if(a.photo){ img.src=a.photo; img.style.display='block'; del.style.display='inline-block'; }
      input.addEventListener('change',ev=>handlePhoto(ev,t.id)); del.addEventListener('click',()=>{ delete state.answers[t.id].photo; save(); });
      node.querySelector('.task-head').addEventListener('click',()=>art.classList.toggle('open'));
      if(idx===0 && !localStorage.getItem('rally_first_opened')){ art.classList.add('open'); localStorage.setItem('rally_first_opened','1'); }
      list.appendChild(node);
    });
  }
  function handlePhoto(ev, taskId){
    const file=ev.target.files[0]; if(!file) return;
    const reader=new FileReader(); reader.onload=e=>{ resizeImage(e.target.result,900,0.72).then(data=>{ state.answers[taskId] ||= {}; state.answers[taskId].photo=data; save(); }); }; reader.readAsDataURL(file);
  }
  function resizeImage(src, max, quality){ return new Promise(resolve=>{ const img=new Image(); img.onload=()=>{ const scale=Math.min(1,max/Math.max(img.width,img.height)); const c=document.createElement('canvas'); c.width=Math.round(img.width*scale); c.height=Math.round(img.height*scale); c.getContext('2d').drawImage(img,0,0,c.width,c.height); resolve(c.toDataURL('image/jpeg',quality)); }; img.src=src; }); }

  function saveQrCode(code){ code=String(code||'').trim().toUpperCase(); if(!code) return; if(!state.collectedCodes.includes(code)) state.collectedCodes.push(code); save(); $('#qrStatus').textContent='Code gespeichert: '+code; sendProgressPing('qr'); }
  function renderCodes(){ const ul=$('#collectedCodes'); ul.innerHTML=''; (state.collectedCodes||[]).forEach(c=>{ const li=document.createElement('li'); li.textContent=c; ul.appendChild(li); }); if(!ul.children.length){ const li=document.createElement('li'); li.textContent='Noch keine Codes gesammelt.'; ul.appendChild(li); } }

  function createExportObject(){ return {app:APP_NAME, exportedAt:new Date().toISOString(), studentName:state.studentName, teamName:state.teamName, startedAt:state.startedAt, updatedAt:state.updatedAt, progress:completion(), collectedCodes:state.collectedCodes, tasks:activeTasks().map(t=>({id:t.id,title:t.title,area:t.area,code:t.code,max:t.max,done:doneTask(t),answers:state.answers[t.id]||{}}))}; }
  function renderSummary(){ const ex=createExportObject(); let out=`PFLANZEN-RALLYE\nTeam: ${ex.teamName}\nName/Kürzel: ${ex.studentName}\nFortschritt: ${ex.progress.done}/${ex.progress.total} (${ex.progress.percent}%)\nCodes: ${(ex.collectedCodes||[]).join(', ')||'keine'}\n\n`; ex.tasks.forEach((t,i)=>{ out+=`${i+1}. ${t.title} [${t.done?'erledigt':'offen'}]\nBereich: ${t.area}\n`; Object.entries(t.answers).forEach(([k,v])=>{ if(k!=='photo') out+=`- ${k}: ${String(v).replace(/\n/g,' ')}\n`; }); out+=`Foto: ${t.answers.photo?'ja':'nein'}\n\n`; }); $('#summaryOutput').value=out; }
  function download(name, content, type){ const blob=new Blob([content],{type}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; a.click(); URL.revokeObjectURL(a.href); }
  function exportJson(){ download(`pflanzen-rallye_${safeFile(state.teamName)}.json`, JSON.stringify(createExportObject(),null,2), 'application/json'); sendProgressPing('export_json'); }
  function exportCsv(){ const rows=[['Team','Name','Aufgabe','Bereich','Code','Erledigt','Punkte_max','Antworten_ohne_Foto','Foto_vorhanden']]; createExportObject().tasks.forEach(t=>{ const ans=Object.entries(t.answers).filter(([k])=>k!=='photo').map(([k,v])=>`${k}: ${String(v).replace(/\s+/g,' ')}`).join(' | '); rows.push([state.teamName,state.studentName,t.title,t.area,t.code,t.done?'ja':'nein',t.max,ans,t.answers.photo?'ja':'nein']); }); download(`pflanzen-rallye_${safeFile(state.teamName)}.csv`, rows.map(r=>r.map(csvCell).join(';')).join('\n'), 'text/csv;charset=utf-8'); sendProgressPing('export_csv'); }
  function csvCell(v){ return '"'+String(v??'').replace(/"/g,'""')+'"'; }
  function safeFile(s){ return String(s||'team').replace(/[^a-z0-9äöüß_-]+/gi,'_'); }

  function renderTeacher(){
    const dash=$('#teacherDashboard'); if(!dash) return; dash.innerHTML='';
    importedTeams.forEach((team,idx)=>{ const card=document.createElement('div'); card.className='card team-card'; const c=team.progress||{done:0,total:0,percent:0}; card.innerHTML=`<h3>${team.teamName||'Team'} <span class="hint">${c.done}/${c.total} · ${c.percent}%</span></h3><p>${team.studentName||''}</p>`;
      const table=document.createElement('table'); table.className='dashboard-table'; table.innerHTML='<tr><th>Aufgabe</th><th>max.</th><th>Punkte</th></tr>';
      (team.tasks||[]).forEach(t=>{ const tr=document.createElement('tr'); const val=(team.grades&&team.grades[t.id]) ?? ''; tr.innerHTML=`<td>${t.title}<br><small>${t.done?'erledigt':'offen'}</small></td><td>${t.max}</td><td><input inputmode="numeric" min="0" max="${t.max}" value="${val}" data-team="${idx}" data-task="${t.id}"></td>`; table.appendChild(tr); });
      card.appendChild(table); dash.appendChild(card);
    });
    dash.querySelectorAll('input').forEach(inp=>inp.addEventListener('input',()=>{ const ti=+inp.dataset.team; importedTeams[ti].grades ||= {}; importedTeams[ti].grades[inp.dataset.task]=inp.value; localStorage.setItem(TEACHER_STORAGE, JSON.stringify(importedTeams)); }));
    const codes=$('#qrCodeList'); codes.innerHTML=''; taskPool.forEach(t=>{ const url=location.href.split('#')[0].split('?')[0]+'?qr='+encodeURIComponent(t.code); const div=document.createElement('div'); div.className='code-item'; div.innerHTML=`<strong>${t.title}</strong><br>Code: ${t.code}<br>QR-Ziel: ${url}`; codes.appendChild(div); });
  }
  function importJson(file){ const reader=new FileReader(); reader.onload=e=>{ try{ const obj=JSON.parse(e.target.result); obj.grades=obj.grades||{}; importedTeams=importedTeams.filter(t=>t.teamName!==obj.teamName || t.exportedAt!==obj.exportedAt); importedTeams.push(obj); localStorage.setItem(TEACHER_STORAGE, JSON.stringify(importedTeams)); renderTeacher(); }catch{ alert('Die Datei konnte nicht gelesen werden.'); } }; reader.readAsText(file); }
  function exportGrades(){ const rows=[['Team','Name','Aufgabe','Max','Punkte','Erledigt']]; importedTeams.forEach(team=>(team.tasks||[]).forEach(t=>rows.push([team.teamName,team.studentName,t.title,t.max,(team.grades||{})[t.id]||'',t.done?'ja':'nein']))); download('pflanzen-rallye_bewertungen.csv', rows.map(r=>r.map(csvCell).join(';')).join('\n'), 'text/csv;charset=utf-8'); }

  function init(){
    renderAll();
    $('#startBtn').addEventListener('click',()=>startOrResume(false)); $('#resumeBtn').addEventListener('click',()=>startOrResume(true));
    $$('.tabs button').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)));
    $('#saveQrBtn').addEventListener('click',()=>saveQrCode($('#qrInput').value));
    $('#exportJsonBtn').addEventListener('click',exportJson); $('#exportCsvBtn').addEventListener('click',exportCsv);
    $('#copySummaryBtn').addEventListener('click',()=>{ renderSummary(); navigator.clipboard?.writeText($('#summaryOutput').value); alert('Zusammenfassung wurde kopiert.'); });
    $('#teacherOpenBtn').addEventListener('click',()=>switchScreen('#teacherView')); $('#backBtn').addEventListener('click',()=>switchScreen(state.teamName?'#rallyView':'#startView'));
    $('#teacherLoginBtn').addEventListener('click',()=>{ if($('#teacherPin').value===TEACHER_PIN){ $('#teacherPanel').classList.remove('hidden'); renderTeacher(); } else alert('Falsche PIN.'); });
    $('#importJson').addEventListener('change',e=>{ if(e.target.files[0]) importJson(e.target.files[0]); }); $('#exportGradesBtn').addEventListener('click',exportGrades); $('#printQrBtn').addEventListener('click',()=>window.print());
    const params=new URLSearchParams(location.search); if(params.get('qr')){ saveQrCode(params.get('qr')); if(state.teamName) switchScreen('#rallyView'), switchTab('qr'); }
    if(state.teamName){ window.KM_STUDENT_NAME=(state.studentName||'')+' / '+state.teamName; localStorage.setItem('km_student_name', window.KM_STUDENT_NAME); switchScreen('#rallyView'); loadTracker(); }
    if('serviceWorker' in navigator){ navigator.serviceWorker.register('./sw.js').catch(()=>{}); }
    setInterval(()=>sendProgressPing(), 60000);
  }
  init();
})();
