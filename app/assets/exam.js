/* START TIME — exams (owner 24 Nov 2026).
   1. Mock exams (the Section X deck, topics/x-banks.js): three fixed models of 100 questions in 180 minutes, drawn from the six exam banks
      with the real exam's section weights. Each model is the same for every student (seeded), and no question is in two models.
   2. Teacher exams: a staff member builds a timed exam in the staff panel (Exams tab); the students of his groups see it on the
      Practice page while it is open, take it once, and the score with every answer goes to the sheet (Exam results tab).
   Both run through the ordinary exam-set runner (core.js setRun with a fixed clock). */
(function(){
'use strict';
var ST=window.ST;if(!ST)return;
var $=ST.h.$,$$=ST.h.$$,el=ST.h.el,esc=ST.h.esc;
var W=ST.MOCK_WEIGHTS||{A:15,B:20,C:20,D:15,E:15,F:15};

/* ---------- seeded order: the same model on every device ---------- */
function rng(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
function sShuffle(arr,seed){var r=rng(seed),a=arr.slice();for(var j=a.length-1;j>0;j--){var k=Math.floor(r()*(j+1)),x=a[j];a[j]=a[k];a[k]=x}return a}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
/* the refs of model i (0-based): every section's bank in a seeded order, cut into as many slices as there are models; model i takes slice i */
function mockRefs(i,models){var out=[],short=[];
  Object.keys(W).forEach(function(k){var t=ST.byId['x1-'+k.toLowerCase()];if(!t)return;
    var idx=[];t.slides.forEach(function(s,j){if(ST.isPractice(s))idx.push(j)});
    var order=sShuffle(idx,hash('bank-'+k)),per=Math.floor(order.length/models),want=W[k];
    var slice=order.slice(i*per,(i+1)*per);if(slice.length<want)short.push(k+' ('+slice.length+' of '+want+')');
    slice.slice(0,want).forEach(function(j){out.push(t.id+'/'+(j+1))})});
  return {refs:sShuffle(out,hash('model-'+i)),short:short}}
function history(){return ST.setHistory?ST.setHistory():[]}
function lastOf(sc){return history().filter(function(h){return h.sc===sc})[0]||null}

/* ---------- the mock-exam card (Practice page of the X deck) ---------- */
function mockCard(){
  if(!ST.mockModels||!ST.SEC||!ST.SEC.mock)return null;
  var open=ST.topics.filter(function(t){return /^x1-/.test(t.id)&&!t.soon&&!ST.lock(t)});
  var sec=el('section','mk-sum set-s ex-mock','<h2>Full-length mock exams</h2><p class="note">Each model is <b>100 questions in 3 hours</b>, spread over the six sections the way the real exam is (A 15 · B 20 · C 20 · D 15 · E 15 · F 15). The questions are fixed per model, so a model you repeat is the same model. No feedback until the end, then every answer with its explanation.</p>');
  if(!open.length){sec.appendChild(el('div','fb lk-n','No exam bank is open for you yet. Your instructor opens the mock exams when the course reaches them.'));return sec}
  var grid=el('div','ex-models');
  ST.mockModels.forEach(function(m,i){var pick=mockRefs(i,ST.mockModels.length),last=lastOf('mock:'+m.id);
    var card=el('div','ex-model','<h3>'+esc(m.title)+'</h3><p class="note">'+pick.refs.length+' questions · '+ST.hms(m.minutes*60)+(pick.short.length?'<br><small>Short in: '+esc(pick.short.join(', '))+'</small>':'')+'</p>'+
      (last?'<p class="ex-last">Last time: <b class="'+(last.ok/last.n>=.75?'ok':last.ok/last.n>=.5?'mid':'low')+'">'+last.ok+'/'+last.n+' · '+Math.round(100*last.ok/last.n)+'%</b></p>':''));
    var b=el('button','btn pri','Start '+m.title);b.type='button';b.disabled=!pick.refs.length;
    b.onclick=function(){if(ST.revGet()){alert('A set is already running. Finish or end it first.');return}
      if(!confirm(m.title+': '+pick.refs.length+' questions, '+m.minutes+' minutes, one clock, no feedback until the end. Start now?'))return;
      ST.setRun(pick.refs,1,'mock:'+m.id,m.minutes*60)};
    card.appendChild(b);grid.appendChild(card)});
  sec.appendChild(grid);return sec}

/* ---------- teacher exams: the student's card ---------- */
var EXQ='st-exam-queue';   // a result that could not be sent (no connection): sent again on the next open
function examCard(){
  if(!ST.examCall||ST.role!=='student')return null;
  var sec=el('section','mk-sum set-s ex-teacher'),box=el('div','ex-list','<p class="note">Checking for exams set by your instructor…</p>');
  sec.innerHTML='<h2>Exams from your instructor</h2>';sec.appendChild(box);sec.hidden=true;
  flushQueue();
  ST.examCall('list',{}).then(function(r){
    if(!r||!r.ok||!r.exams||!r.exams.length){sec.remove();return}
    sec.hidden=false;box.innerHTML='';
    r.exams.forEach(function(x){
      var closes=x.closes?new Date(x.closes):null;
      var c=el('div','ex-model','<h3>'+esc(x.title)+'</h3><p class="note">'+x.count+' questions · '+ST.hms(x.minutes*60)+(closes?' · closes '+dmyhm(closes):'')+'</p>');
      if(x.mine==='done'){c.appendChild(el('p','ex-last','<b class="ok">Taken ✓</b> Your instructor has your score.'))}
      else{var b=el('button','btn pri',x.mine==='started'?'Continue the exam':'Start the exam');b.type='button';
        b.onclick=function(){var run=ST.revGet();if(run&&run.sc!=='exam:'+x.id){alert('A set is already running. Finish or end it first.');return}
          if(run){location.hash='#/t/'+run.a[0];return}
          if(!confirm(x.title+': '+x.count+' questions in '+x.minutes+' minutes, one clock, taken once. Your answers go to your instructor at the end. Start now?'))return;
          b.disabled=true;b.textContent='Starting…';
          ST.examCall('start',{id:x.id}).then(function(s){
            if(!s||!s.ok){alert((s&&s.error)||'The exam could not start. Check the internet and try again.');b.disabled=false;b.textContent='Start the exam';return}
            var refs=s.refs.filter(function(ref){var p=ref.split('/'),t=ST.byId[p[0]];return t&&t.slides[+p[1]-1]});
            if(refs.length<s.refs.length)alert((s.refs.length-refs.length)+' question(s) of this exam are in a topic this device has not loaded; they are left out and count as unanswered.');
            var left=s.minutes*60;if(s.started){left=Math.max(60,Math.round(s.minutes*60-(Date.now()-new Date(s.started).getTime())/1000))}   // a second device, or a reload: the clock continues
            ST.setRun(refs,1,'exam:'+x.id,left)},function(e){alert(e.message||'No connection.');b.disabled=false;b.textContent='Start the exam'})};
        c.appendChild(b)}
      box.appendChild(c)})},function(){sec.remove()});
  return sec}
function dmyhm(d){return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear()+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
/* the end of a teacher exam (core.js setFinish): every answer to the sheet; kept on the device until it is sent */
ST.examDone=function(rv,st,used){var id=rv.sc.slice(5),P=ST.progress.get();
  var answers=rv.a.map(function(r,i){var p=r.split('/'),t=ST.byId[p[0]],k=t?ST.slideKey(t,+p[1]-1):'',q=k&&P.q[k];return {r:r,ok:st[i]===1?1:0,c:q&&q[2]?String(q[2]):''}});
  var item={id:id,answers:answers,used:used||0,t:Date.now()};
  var Q=[];try{Q=JSON.parse(localStorage.getItem(EXQ)||'[]')||[]}catch(e){}Q.push(item);try{localStorage.setItem(EXQ,JSON.stringify(Q))}catch(e){}
  flushQueue()};
function flushQueue(){if(!ST.examCall)return;var Q=[];try{Q=JSON.parse(localStorage.getItem(EXQ)||'[]')||[]}catch(e){}if(!Q.length)return;
  var it=Q[0];ST.examCall('submit',{id:it.id,answers:it.answers,used:it.used}).then(function(r){if(r&&r.ok){Q.shift();try{localStorage.setItem(EXQ,JSON.stringify(Q))}catch(e){}if(Q.length)flushQueue()}})}
(ST.setExtra=ST.setExtra||[]).push(mockCard);
(ST.setExtra=ST.setExtra||[]).push(examCard);
window.addEventListener('load',function(){setTimeout(flushQueue,4000)});

/* ---------- staff panel: the Exams tab ---------- */
ST.examsTab=function(b){
  var call=function(a,d){return ST.adminCall(a,d||{})};
  var msg=function(box,text,bad){box.innerHTML=text?'<div class="fb '+(bad?'bad':'ok')+'">'+esc(text)+'</div>':''};
  b.innerHTML='';
  /* 1 — build */
  var TS=ST.setTopics(),cnt={};TS.forEach(function(t){cnt[t.id]=t.slides.filter(function(s){return ST.isPractice(s)&&s.t!=='trace'}).length});
  var total=TS.reduce(function(n,t){return n+cnt[t.id]},0);
  var mk=el('section','stf-card ex-build','<h2>Set an exam for your groups</h2>'+
    '<p class="note">The exam is built from the questions of <b>'+esc(ST.CONFIG.section||'this section')+'</b> that are open to you ('+total+' questions in '+TS.length+' topics). Every student gets the <b>same questions</b> in the same order. They see it on their Practice page from the moment it opens until it closes, take it once, and the score and every answer land on the sheet (Exam results).</p>'+
    '<form class="stf-form ex-form" autocomplete="off">'+
    '<label class="wide">Title<input class="inp" name="title" maxlength="80" placeholder="e.g. Section A — test 1" required></label>'+
    '<label>Questions<input class="inp" name="n" inputmode="numeric" value="'+Math.min(30,total)+'" maxlength="3"></label>'+
    '<label>Minutes<input class="inp" name="minutes" inputmode="numeric" value="'+Math.min(60,Math.round(Math.min(30,total)*1.8))+'" maxlength="3"></label>'+
    '<label>Opens<input class="inp" name="opens" type="datetime-local"></label>'+
    '<label>Closes<input class="inp" name="closes" type="datetime-local"></label>'+
    '<div class="wide ex-groups"><p class="note">Groups (none ticked = every group you have)</p><div class="ex-gl">Loading…</div></div>'+
    '<div class="wide"><p class="note">Topics (none ticked = the whole section)</p><div class="ex-tl">'+TS.map(function(t){return '<label class="set-t"><input type="checkbox" data-t="'+t.id+'"><span>'+esc(t.n)+'</span><small>'+cnt[t.id]+' q</small></label>'}).join('')+'</div></div>'+
    '<label class="wide">Notes (for you)<input class="inp" name="notes" maxlength="200"></label>'+
    '<p class="note wide">The questions are spread over the LOS of the topics you pick, at random — the way the exam spreads them. Opens / Closes may stay empty: the exam is open from now until you close it.</p>'+
    '<div class="row wide"><button class="btn pri" type="submit">Create the exam</button></div></form><div class="ex-msg"></div>');
  b.appendChild(mk);
  var form=$('form',mk),out=$('.ex-msg',mk),gl=$('.ex-gl',mk);
  call('groups').then(function(r){var gs=(r&&r.groups)||[];gl.innerHTML=gs.length?gs.map(function(g){return '<label class="set-t"><input type="checkbox" data-g="'+esc(g)+'"><span>'+esc(g)+'</span></label>'}).join(''):'<span class="note">No groups on the sheet yet — the exam opens for every student of the course.</span>'},function(){gl.innerHTML='<span class="note">Groups could not be loaded.</span>'});
  form.onsubmit=function(e){e.preventDefault();var f=form.elements,n=Math.max(1,Math.min(200,+f.n.value||0)),minutes=Math.max(1,Math.min(600,+f.minutes.value||0));
    var tids=$$('[data-t]',mk).filter(function(c){return c.checked}).map(function(c){return c.dataset.t});if(!tids.length)tids=TS.map(function(t){return t.id});
    var picks=ST.setPick(tids,n,0);if(!picks.length){msg(out,'No questions in the topics you picked.',true);return}
    var refs=picks.map(function(x){return x.t.id+'/'+(x.i+1)});
    var groups=$$('[data-g]',mk).filter(function(c){return c.checked}).map(function(c){return c.dataset.g});
    var toIso=function(v){if(!v)return '';var d=new Date(v);return isNaN(d.getTime())?'':d.toISOString()};
    var btn=$('button[type=submit]',form);btn.disabled=true;btn.textContent='Creating…';msg(out,'');
    call('examCreate',{title:f.title.value.trim(),refs:refs,minutes:minutes,groups:groups,opens:toIso(f.opens.value),closes:toIso(f.closes.value),notes:f.notes.value.trim()})
      .then(function(r){btn.disabled=false;btn.textContent='Create the exam';if(!r.ok){msg(out,r.error,true);return}
        msg(out,'Created: '+refs.length+' questions · '+minutes+' min · '+(groups.join(', ')||'all your groups')+'. Students see it on their Practice page.');form.reset();loadList()},
        function(e){btn.disabled=false;btn.textContent='Create the exam';msg(out,e.message,true)})};
  /* 2 — the list and the results */
  var ls=el('section','stf-card ex-list-s','<h2>Your exams</h2><div class="ex-lb"><p class="note">Loading…</p></div>');b.appendChild(ls);
  var lb=$('.ex-lb',ls);
  function loadList(){lb.innerHTML='<p class="note">Loading…</p>';call('examList').then(function(r){if(!r.ok){msg(lb,r.error,true);return}
    var ex=r.exams||[];if(!ex.length){lb.innerHTML='<p class="note">No exam yet.</p>';return}
    lb.innerHTML='<div class="tw"><table class="t ex-t"><tr><th>Exam</th><th>Groups</th><th>Q · min</th><th>Open</th><th>Started / finished</th><th></th></tr>'+ex.map(function(x){
      return '<tr data-id="'+esc(x.id)+'"><td><b>'+esc(x.title)+'</b><br><small class="mono">'+esc(x.id)+'</small></td><td>'+esc(x.groups.join(', ')||'All')+'</td><td>'+x.count+' · '+x.minutes+'</td>'+
        '<td>'+(x.status==='closed'?'<span class="chip r">closed</span>':x.openNow?'<span class="chip g">open now</span>':'<span class="chip">scheduled</span>')+(x.opens?'<br><small>'+dmyhm(new Date(x.opens))+'</small>':'')+(x.closes?'<br><small>→ '+dmyhm(new Date(x.closes))+'</small>':'')+'</td>'+
        '<td>'+x.started+' / '+x.finished+'</td><td class="ex-act"><button class="btn sm" data-res="'+esc(x.id)+'" type="button">Results</button> <button class="btn sm ghost" data-cl="'+esc(x.id)+'" data-st="'+(x.status==='closed'?'open':'closed')+'" type="button">'+(x.status==='closed'?'Reopen':'Close')+'</button></td></tr>'}).join('')+'</table></div><div class="ex-res"></div>';
    $$('[data-cl]',lb).forEach(function(bt){bt.onclick=function(){if(!confirm((bt.dataset.st==='closed'?'Close':'Reopen')+' this exam?'))return;call('examClose',{id:bt.dataset.cl,status:bt.dataset.st}).then(loadList)}});
    $$('[data-res]',lb).forEach(function(bt){bt.onclick=function(){showResults(bt.dataset.res)}})},function(e){msg(lb,e.message,true)})}
  function showResults(id){var rb=$('.ex-res',lb);rb.innerHTML='<p class="note">Loading…</p>';
    call('examResults',{id:id}).then(function(r){if(!r.ok){msg(rb,r.error,true);return}
      var rows=r.rows||[],x=r.exam,refs=r.refs||[];
      var byRef={};refs.forEach(function(ref){byRef[ref]={ok:0,n:0}});
      rows.forEach(function(w){(w.answers||[]).forEach(function(a){if(byRef[a.r]){byRef[a.r].n++;if(a.ok)byRef[a.r].ok++}})});
      var fin=rows.filter(function(w){return w.finished}),avg=fin.length?Math.round(fin.reduce(function(s,w){return s+w.pct},0)/fin.length):0;
      var h='<h3>'+esc(x.title)+' — results</h3><p class="note">'+rows.length+' student'+(rows.length===1?'':'s')+' started · '+fin.length+' finished · average <b>'+avg+'%</b> · '+refs.length+' questions · '+x.minutes+' min</p>';
      h+='<div class="tw"><table class="t ex-t"><tr><th>#</th><th>Student</th><th>Group</th><th>Score</th><th>%</th><th>Minutes</th><th>Finished</th></tr>'+rows.sort(function(a,b){return b.pct-a.pct}).map(function(w,i){
        return '<tr><td>'+(i+1)+'</td><td>'+esc(w.name||w.code)+'<br><small class="mono">'+esc(w.code)+'</small></td><td>'+esc(w.group)+'</td><td>'+(w.finished?w.score+' / '+w.of:'—')+'</td><td><b class="'+(w.pct>=75?'ok':w.pct>=50?'mid':'low')+'">'+(w.finished?w.pct+'%':'in progress')+'</b></td><td>'+(w.used||'')+'</td><td>'+(w.finished?dmyhm(new Date(w.finished)):'')+'</td></tr>'}).join('')+'</table></div>';
      h+='<h4>Hardest questions</h4><div class="tw"><table class="t ex-t"><tr><th>Question</th><th>Right</th><th>of</th><th>%</th></tr>'+refs.map(function(ref){var s=byRef[ref],p=ref.split('/'),t=ST.byId[p[0]],sl=t&&t.slides[+p[1]-1];
        return {ref:ref,t:t,sl:sl,s:s,pct:s.n?Math.round(100*s.ok/s.n):0}}).sort(function(a,b){return a.pct-b.pct}).slice(0,15).map(function(q){
        return '<tr><td><a href="#/t/'+esc(q.ref)+'">'+esc(q.t?q.t.n:q.ref)+'</a><br><small>'+esc(q.sl&&q.sl.q?String(q.sl.q).replace(/<[^>]*>/g,'').slice(0,110):q.ref)+'…</small></td><td>'+q.s.ok+'</td><td>'+q.s.n+'</td><td>'+q.pct+'%</td></tr>'}).join('')+'</table></div>';
      h+='<div class="row"><button class="btn sm" type="button" id="exCsv">Download CSV</button></div>';
      rb.innerHTML=h;
      $('#exCsv',rb).onclick=function(){var csv=[['Student','Code','Group','Score','Of','Percent','Minutes','Finished'].join(',')].concat(rows.map(function(w){return [w.name,w.code,w.group,w.score,w.of,w.pct,w.used,w.finished?dmyhm(new Date(w.finished)):''].map(function(v){return '"'+String(v==null?'':v).replace(/"/g,'""')+'"'}).join(',')})).join('\n');
        var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'}));a.download=(x.title||'exam').replace(/[^\w-]+/g,'_')+'-results.csv';document.body.appendChild(a);a.click();a.remove()};
      rb.scrollIntoView({behavior:'smooth'})},function(e){msg(rb,e.message,true)})}
  loadList()};
})();
