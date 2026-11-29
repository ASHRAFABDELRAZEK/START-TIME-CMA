/* START TIME — CMA Part 2: all six sections in one site (S0, 13 Nov 2026; Part 1 lives in assets/sections.js and is not touched).
   ?s=B opens Section B; a link to a topic (#/t/p2b4-…) opens that topic's section; otherwise the last Part 2 section opened.
   Topic ids are p2<section><subsection>-<slug> (docs/plans/part2-topic-list-approved-2026-11-13.md). Each writer adds a topic's
   file to its section's files list when the topic is delivered. A section with no topic files yet shows as "coming soon".
   Loaded after config.js and los-p2.js, before core.js (tools/dev/p2-preview.html until the platform decision for Part 2). */
(function(){
var ST=window.ST=window.ST||{};
ST.ENC={"p2a":"d4c05fced1","p2b":"b433eb9281","p2c":"e431e95845","p2d":"78dae097cd","p2e":"2871cf5f10","p2f":"24740be1c3"};
ST.PART=2;
ST.SECTIONS=[
 {k:'A',deck:'p2a',section:'Section A',title:'Financial Statement Analysis',weight:20,
  blurb:'Every LOS in Section A, explained in order: reading the statements, the ratios, profitability, and the issues that distort them.',
  groups:[['A.1','Basic financial statement analysis'],['A.2','Financial ratios'],['A.3','Profitability analysis'],['A.4','Special issues']],
  files:['p2a1-compare.js?v=1','p2a2-liquidity.js?v=1','p2a2-leverage.js?v=1','p2a2-capstruct.js?v=1','p2a2-activity.js?v=1','p2a2-profit.js?v=1','p2a2-market.js?v=1','p2a2-eps.js?v=1','p2a2-limits.js?v=1','p2a3-returns.js?v=1','p2a3-income.js?v=1','p2a3-margins.js?v=1','p2a4-fxinfl.js?v=1','p2a4-changes.js?v=1','p2a4-quality.js?v=1']},
 {k:'B',deck:'p2b',section:'Section B',title:'Corporate Finance',weight:20,
  blurb:'Risk and return, long-term finance, raising capital, working capital, restructuring, and international finance.',
  groups:[['B.1','Risk and return'],['B.2','Long-term financial management'],['B.3','Raising capital'],['B.4','Working capital management'],['B.5','Corporate restructuring'],['B.6','International finance']],
  files:['p2b1-return.js?v=1','p2b1-capm.js?v=1','p2b2-bonds.js?v=1','p2b2-value.js?v=1','p2b2-deriv.js?v=1','p2b2-options.js?v=1','p2b2-otherfin.js?v=1','p2b2-wacc.js?v=1','p2b2-marginal.js?v=1','p2b3-markets.js?v=1','p2b3-raise.js?v=1','p2b3-lease.js?v=1','p2b3-dividends.js?v=1','p2b4-wc.js?v=1','p2b4-cash.js?v=1','p2b4-float.js?v=1','p2b4-securities.js?v=1','p2b4-stcredit.js?v=1','p2b4-credit.js?v=1','p2b4-inventory.js?v=1','p2b4-policy.js?v=1','p2b5-mergers.js?v=1','p2b5-valuation.js?v=1','p2b6-fx.js?v=1','p2b6-hedge.js?v=1','p2b6-trade.js?v=1']},
 {k:'C',deck:'p2c',section:'Section C',title:'Decision Analysis',weight:25,
  blurb:'Cost-volume-profit, marginal analysis, and pricing: the decisions a management accountant prepares.',
  groups:[['C.1','Cost/volume/profit analysis'],['C.2','Marginal analysis'],['C.3','Pricing']],
  files:['p2c1-breakeven.js?v=1','p2c1-mix.js?v=1','p2c1-safety.js?v=1','p2c2-relevant.js?v=1','p2c2-marginal.js?v=1','p2c2-special.js?v=1','p2c2-makebuy.js?v=1','p2c2-segment.js?v=1','p2c3-methods.js?v=1','p2c3-markets.js?v=1','p2c3-target.js?v=1','p2c3-elastic.js?v=1','p2c3-strategy.js?v=1']},
 {k:'D',deck:'p2d',section:'Section D',title:'Risk Management',weight:10,
  blurb:'Enterprise risk: types of risk, measuring it, responding to it, and enterprise risk management.',
  groups:[['D.1','Enterprise risk']],
  files:['p2d1-types.js?v=1','p2d1-loss.js?v=1','p2d1-respond.js?v=1','p2d1-process.js?v=1','p2d1-erm.js?v=1']},
 {k:'E',deck:'p2e',section:'Section E',title:'Investment Decisions',weight:10,
  blurb:'The capital budgeting process and the methods that rank investment projects.',
  groups:[['E.1','Capital budgeting process'],['E.2','Capital investment analysis methods']],
  files:['p2e1-process.js?v=1','p2e1-cashflow.js?v=1','p2e1-risk.js?v=1','p2e1-realopt.js?v=1','p2e2-npv.js?v=1','p2e2-compare.js?v=1','p2e2-payback.js?v=1']},
 {k:'F',deck:'p2f',section:'Section F',title:'Professional Ethics',weight:15,
  blurb:'Business ethics, the IMA Statement of Ethical Professional Practice, and ethics for the organization.',
  groups:[['F.1','Business ethics'],['F.2','Ethical considerations for management accounting and financial management professionals'],['F.3','Ethical considerations for the organization']],
  files:['p2f1-ethics.js?v=2','p2f1-fraud.js?v=2','p2f2-ima.js?v=1','p2f2-triangle.js?v=1','p2f3-culture.js?v=1','p2f3-leader.js?v=1','p2f3-law.js?v=1','p2f3-sustain.js?v=1','p2f3-data.js?v=1']}
];
var has=function(k){return ST.SECTIONS.filter(function(s){return s.k===k&&s.files.length})[0]};
var saved=null;try{saved=localStorage.getItem('st-sec-p2')}catch(e){}
var q=(location.search.match(/[?&]s=([a-f])(?![\w])/i)||[])[1],hm=(location.hash.match(/^#\/(?:t|print)\/p2([a-f])\d/i)||[])[1];
var S=has(String(hm||q||saved||'A').toUpperCase())||ST.SECTIONS[0];
try{localStorage.setItem('st-sec-p2',S.k)}catch(e){}
ST.SEC=S;
var C=ST.CONFIG=ST.CONFIG||{};
C.deck=S.deck;C.section=S.section;C.partKey='P2';C.part='Part 2';C.sectionKey='P2-'+S.k;C.sectionTitle=S.title;C.weight=S.weight;
ST.LOS=((ST.LOSALL_P2||{})[S.k]||[]).map(function(r){return {c:r[0],g:r[1],sub:r[2],d:r[3]}});
ST.sectionOpen=function(k){return !!has(k)};
/* the published site carries no topic files: the build (tools/build-site.mjs) encrypts each section's topics into content/<deck>.enc
   and sets ST.ENC = {deck: version}. The key of each section comes with sign-in (the sheet sends it only to an active code), so the
   lessons and the question bank open only for a signed-in code. In the source, ST.ENC is unset and the topic files load as plain scripts. */
ST.loadTopics=function(){if(ST.ENC)return;S.files.forEach(function(f){document.write('<script src="topics/'+f+'"><\/script>')})};
ST.boot=function(go){var E=ST.ENC,dk=S.deck,s=ST.session&&ST.session();
  if(!E||!E[dk]||!s||!s.code){go();return}                          // the source, a section with no lessons yet, or not signed in: the start screen
  if(s.enrolled===false){go();                                       // signed in to the platform, not registered for this course: no keys asked for, the dashboard still opens
    var nr=document.createElement('div');nr.className='fb content-err';nr.setAttribute('role','status');
    nr.innerHTML='<b>Your code is not registered for '+(C.program||'CMA')+' yet.</b> Its lessons open here once START TIME adds you to the course.';
    var ap=document.getElementById('app');if(ap&&ap.parentNode)ap.parentNode.insertBefore(nr,ap);return}
  function b64(t){var r=atob(t),u=new Uint8Array(r.length);for(var i=0;i<r.length;i++)u[i]=r.charCodeAt(i);return u}
  function open(k){return fetch('content/'+dk+'.enc?v='+E[dk]).then(function(r){if(!r.ok)throw new Error('content '+r.status);return r.arrayBuffer()})
    .then(function(buf){var b=new Uint8Array(buf);return crypto.subtle.importKey('raw',b64(k),'AES-GCM',false,['decrypt'])
      .then(function(ck){return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},ck,b.slice(12))})})
    .then(unpack).then(function(js){(0,eval)(js)})}
  function unpack(pt){if(window.DecompressionStream)return new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    return new Promise(function(ok,no){if(window.pako)return ok();var sc=document.createElement('script');sc.src='assets/vendor/pako_inflate.min.js';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)})
      .then(function(){return pako.ungzip(new Uint8Array(pt),{to:'string'})})}
  var key=s.keys&&s.keys[dk];
  (key?Promise.resolve(key):(ST.refreshKeys?ST.refreshKeys():Promise.reject(new Error('no key'))).then(function(ks){return ks&&ks[dk]}))
    .then(function(k){if(!k)throw new Error('no key');return open(k).catch(function(e){        // a stale key (the keys were changed): ask once for the new one
      if(!ST.refreshKeys)throw e;return ST.refreshKeys().then(function(ks){if(!ks||!ks[dk]||ks[dk]===k)throw e;return open(ks[dk])})})})
    .then(function(){go()},function(e){console.error('START TIME content:',e);ST.contentError=true;go();
      var n=document.createElement('div');n.className='fb bad content-err';n.setAttribute('role','alert');
      n.innerHTML='<b>The lessons could not be opened.</b> Check the internet connection and open the platform again.';
      var app=document.getElementById('app');if(app&&app.parentNode)app.parentNode.insertBefore(n,app)})};
ST.goSection=function(k){if(k===S.k){location.hash='#/';return}location.href=location.pathname+'?s='+k+'#/'};
var sm=document.querySelector('.brand-t small');if(sm)sm.textContent='CMA · '+(C.part||'Part 1')+' · '+S.section;
})();
