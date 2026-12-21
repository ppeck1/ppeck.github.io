'use strict';
const $=s=>document.querySelector(s), list=key=>ATLAS.flatMap(s=>s[key]), uni=a=>[...new Set(a)], index=a=>Object.fromEntries(a.map(x=>[x.id,x])), html=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),
  wrap=(arr,fn)=>arr.map(fn).join(''), short=id=>id.split('.')[1], tail=id=>id.split('.').at(-1),
  Q=index(list('questions')), P=index(list('positions')), F=index(list('philosophers')), C=index(list('concepts')), T=index(list('texts')), S=index(list('sources')), V=index(list('civilizations')), ALL={...Q,...P,...F,...C,...T}, first=Object.keys(Q)[0];
const portraits={};
for(const [sheet,ids] of Object.entries({thinkers:'heraclitus parmenides zhuangzi',ancient:'aristotle nagarjuna laozi mulla_sadra hegel bergson',self:'buddha shankara avicenna descartes hume kant',knowledge:'socrates pyrrho sextus_empiricus dignaga al_ghazali wiredu',modern:'james dennett chalmers popper gettier whitehead'}))
ids.split(' ').forEach((id,i)=>portraits[id]=[sheet,(i%3)*50,i>2?100:0]);
function portrait(id){if(!portraits[short(id)])return `<span class="portrait initial" aria-hidden="true">${html(name(id)[0])}</span>`;const [file,x,y]=portraits[short(id)];return `<span class="portrait" aria-hidden="true" data-sheet="${file}" style="--x:${x}%;--y:${y}%"></span>`}
const paths={book:'M12 6c-3-2-6-2.8-10-2v15c4-.8 7 0 10 2 3-2 6-2.8 10-2V4c-4-.8-7 0-10 2v15',saved:'M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z',find:'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0ZM16 16l5 5',close:'M5 5l14 14M19 5 5 19',down:'m5 9 7 7 7-7',right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',bars:'M2 5h20M2 12h20M2 19h20',compare:'M12 3v18M3 5h6v14H3zM15 5h6v14h-6z',check:'m3 13 6 6L21 5',waves:'M1 5q3-3 6 0t6 0 6 0 4 0M1 12q3-3 6 0t6 0 6 0 4 0M1 19q3-3 6 0t6 0 6 0 4 0',eye:'M1 12Q12 -3 23 12Q12 27 1 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'};
const icon=(key,n=19,filled=false)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="${filled?'currentColor':'none'}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
$('#logo').innerHTML=`<svg aria-hidden="true" width="43" height="44" viewBox="0 0 50 50" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><circle cx="25" cy="25" r="22"/><path d="M4 28h42M16 28a9 9 0 0 1 18 0M7 33c9-4 23 4 36 0M11 38c12-3 19 3 28 0M16 42c7-1 12 2 18 0"/>${Array.from({length:17},(_,i)=>`<path d="M25 16V${i%2===0?7:11}" transform="rotate(${(i-8)*10} 25 28)"/>`).join('')}</svg>`;
paths.chart='M3 5 9 3l6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16';
const navigation=[['questions','Questions'],['map','Map'],['thinkers','Thinkers'],['links','Connections'],['timeline','Timeline']];
$('#nav').innerHTML=wrap(navigation,([id,name])=>`<button data-go="${id}">${id==="map"?icon("chart",17):""}${name}${id==='questions'?icon('down',14):''}</button>`);
$('#actions').innerHTML=`<button data-go="search" aria-label="Search atlas" title="Search (/)">${icon('find',22)}</button><i class="sep"></i><button data-go="saved" aria-label="Reading list">${icon('saved',20)}<span>Reading list</span><span id="count"></span></button><button class="mobile-chart" data-go="map" aria-label="Map">${icon("chart",21)}<span>Map</span></button><button data-go="menu" aria-label="Menu">${icon('bars',22)}</button>`;
const name=id=>({'philosopher.buddha':'The Buddha','philosopher.nagarjuna':'Nāgārjuna','philosopher.mulla_sadra':'Mullā Ṣadrā','philosopher.dignaga':'Dignāga','philosopher.descartes':'René Descartes','philosopher.avicenna':'Ibn Sīnā','philosopher.shankara':'Ādi Śaṅkara'}[id]||ALL[id]?.label||'');
const place=id=>({heraclitus:'Ephesus',parmenides:'Elea',zhuangzi:'China',socrates:'Athens',aristotle:'Greece',wiredu:'Ghana',buddha:'North India',mulla_sadra:'Persia',laozi:'China',hegel:'Germany',hume:'Scotland',bergson:'France',kant:'Prussia',descartes:'France'}[short(id)]||V[F[id].civilization]?.label?.replace(' (Contemporary)','')||'Other traditions');
const period=id=>short(id)==='buddha'?'c. 5th century BCE':(F[id].period||'Dates unknown').replace(' CE – present','–present').replace(' CE','');
const questions={
is_change_real:['Is change real,','or an illusion?','You return to a river. The water has moved on. What makes it the same river?'],
what_persists:['What persists','through change?','A block of bronze becomes a statue. Which part of the block survives the sculptor’s work?'],
is_reality_process:['Is reality fundamentally','process?','Think of a melody. Can you find it in any single note?'],
empty_of_essence:['Is change possible','without fixed essences?','Does a seed need a fixed nature to become a tree? Or would a fixed nature keep it a seed?'],
what_is_self:['What is','the self?','Your memories, body and beliefs all change. What are you pointing to when you say “I”?'],
does_self_endure:['Does the self endure','through time?','Look at a childhood photograph. In what sense is that child still you?'],
consciousness_and_self:['How does consciousness','relate to the self?','A thought appears and fades. What, if anything, remains to witness the next one?'],
self_and_liberation:['Does understanding the self','lead to liberation?','If you loosen your grip on who you think you are, what happens to your suffering?'],
what_is_knowledge:['What is','knowledge?','A stopped clock shows the right time twice a day. If you happen to look then, do you know the time?'],
is_certainty_possible:['Is certainty','possible?','A vivid dream can feel as real as waking life. Is there anything you could never be wrong about?'],
how_correct_error:['How is error detected','and corrected?','Two people are certain and disagree. What would give either one a reason to change their mind?'],
what_justifies_belief:['What justifies','a belief?','You expect the sun to rise tomorrow. What gives you a reason to trust that expectation?']};
const gloss={
flux:'A river stays a river because its water keeps changing.',
unchanging_being:'What truly is can neither come into being nor pass away.',
transformation:'A butterfly dream unsettles the boundary between two selves.',
potentiality_actuality:'Bronze can become a statue because it already has that possibility.',
emptiness_enables_change:'Things can change precisely because they lack a fixed essence.',
dao_flux:'Watch how things turn into their opposites as the Dao unfolds.',
substantial_motion:'A thing can change in its very being, even as it appears stable.',
dialectic:'Thinking through pure being and nothing leads us to becoming.',
duration:'Time as we live it flows, with each moment carrying the last.',
process:'Events form the basic units of reality. Objects are patterns of events.',
no_self:'No part of experience offers a permanent self to hold on to.',
emptiness:'A self can depend on other things without having an essence of its own.',
witness_consciousness:'The contents of awareness change. The witness remains.',
no_fixed_self:'Freedom begins when we loosen fixed ideas about who we are.',
soul_as_form:'The soul is what makes a living body the kind of being it is.',
floating_man:'Could you be aware of yourself without sensing your body?',
thinking_substance:'Even if I doubt everything, I find myself thinking.',
bundle:'Look within and you find a succession of perceptions. Where is the owner?',
transcendental_unity:'An “I think” must be able to accompany all my experiences.',
stream:'One experience flows into another in a personal stream of thought.',
narrative_center:'The stories we tell organize experience around a self.',
hard_problem:'Why does the work of a brain feel like anything from within?',
knowledge_as_examined:'Knowing where your understanding ends is a kind of wisdom.',
suspension:'When reasons balance, suspending judgment can bring peace.',
skeptical_method:'Test each argument against an opposing one before settling a belief.',
valid_cognition:'Perception and inference offer distinct ways of knowing.',
doubt_to_certainty:'Radical doubt gives way to certainty through divine illumination.',
indubitable_cogito:'The very act of doubting makes my own existence certain.',
custom:'Repeated experience trains us to expect the same result again.',
conditions_of_experience:'The mind helps shape what can count as experience.',
falsification:'Risk a prediction. Look for a case that could prove it wrong.',
jtb_insufficient:'Even a true belief held for good reasons can be right by luck.'};
const words=p=>gloss[tail(p.id)]||p.label;
const qAnswers=q=>uni([...(q.answered_by||[]),...Object.values(P).filter(p=>p.answers_question===q.id).map(p=>p.id),...list('edges').filter(x=>x.type==='position_answers_question'&&x.target_id===q.id).map(x=>x.source_id)]).map(id=>P[id]).filter(Boolean);
const questionsFor=pid=>Object.values(Q).filter(q=>qAnswers(q).some(p=>p.id===pid));
const relations=[];
ATLAS.forEach((s,topic)=>{
 for(const e of s.edges){
 if(e.lineage_kind==="structural")continue;
 const a=P[e.source_id]?.held_by||e.source_id,b=P[e.target_id]?.held_by||e.target_id;
 if(!F[a]||!F[b]||a===b)continue;
 const type=e.historicity.startsWith('documented')?'documented':e.lineage_kind.includes('parallel')?'parallel':e.historicity==='inferred'?'inference':e.historicity==='later_report'?'report':'interpretation';
 const pair=[a,b].sort().join('.');
 if(relations.some(r=>r.pair===pair&&r.type===type&&topic===r.topic))continue;
 const label=({opposition:'Opposition',critique:'Critique',reinterpretation:'Reframing',development:'Development',commentarial_transmission:'Commentary'})[e.lineage_kind]||(type==='parallel'?'Parallel':'Comparison');
 relations.push({topic,a,b,pair,type,label,e,idx:relations.length});
 }
});
const here=()=>{ const key=location.hash.slice(1),id=key.startsWith('map')?key.split('?from=')[1]:key; return Object.hasOwn(Q,id)?id:first };
let qid,topicIdx,topic,answers;
const dlg=$('#dialog'),pane=$('#pane');let stack=[],saved=[];
try{saved=JSON.parse(localStorage.getItem('lake-reading-v1')||'[]').filter(k=>ALL[k])}catch{}
const count=()=>$('#count').textContent=saved.length?'('+saved.length+')':'';
const pin=(id,full=false)=>`<button class="${full?'btn':'square'} bookmark" aria-pressed="${saved.includes(id)}" data-go="pin:${id}" aria-label="${saved.includes(id)?'Remove':'Save'} ${html(name(id))}" title="${saved.includes(id)?'Remove from reading list':'Save to reading list'}">${icon('saved',19,saved.includes(id))}${full?(saved.includes(id)?'Saved':'Save question'):''}</button>`;
const line=(go,label,note='',cl='')=>`<button class="linebtn ${cl}" data-go="${go}"><span>${html(label)}${note?`<small>${html(note)}</small>`:''}</span>${icon(cl==='current'?'check':'right',16)}</button>`;
const btn=(go,label)=>`<button class="btn" data-go="${go}">${html(label)}</button>`;
const relRow=r=>`<button class="relation" data-go="pair:${r.idx}" aria-label="${html(name(r.a)+' and '+name(r.b)+', '+r.label+', '+r.type)}"><span>${html(name(r.a))}</span><span class="wire ${r.type}">${r.label}</span><span>${html(name(r.b))}</span></button>`;
const card=p=>`<button class="answer" data-go="person:${p.held_by}:${p.id}">${portrait(p.held_by)}<span class="name ${name(p.held_by).length>13?'wide':''}">${html(name(p.held_by))}</span><span class="when">${html(place(p.held_by))} · ${html(period(p.held_by))}</span><span class="thought">${html(words(p))}</span><span class="read">${icon('book',17)} Read argument</span></button>`;
function render(){
 qid=here();const q=Q[qid];topicIdx=ATLAS.findIndex(s=>s.problem.id===q.parent_problem);topic=ATLAS[topicIdx];answers=qAnswers(q);
 const mode=chartState();
 $("#main").className=mode.active?"has-map":"";
 $(".skip").textContent=mode.active?"Skip to map":"Skip to question";
 if(mode.active){document.title="Map of questions · Philosophy Atlas";$("#main").innerHTML=mapPage(mode);count();return}
 const [top,italic,intro]=questions[tail(qid)]||[html(q.label),"",html(q.summary||"")],num=['','One','Two','Three','Four','Five','Six'][answers.length]||answers.length;
 const rank=r=>answers.filter(p=>[r.a,r.b].includes(p.held_by)).length;
 const related=relations.filter(r=>r.topic===topicIdx&&rank(r)).sort((a,b)=>rank(b)-rank(a)).slice(0,3);
 document.title=q.label+' · Philosophy Atlas';
 $('#main').innerHTML=`<section class="hero"><div class="wrap">
 <button class="eyebrow" data-go="questions" aria-label="Browse questions in ${html(topic.problem.label)}">${icon(regions[topicIdx].mark,23)}${html(topic.problem.label)}${icon('down',14)}</button>
 <h1 class="${q.label.length>31?'long':''}">${top}${italic?'<br><em>'+italic+'</em>':''}</h1><p class="lede">${html(intro)}</p></div></section>
 <div class="wrap"><section><div class="strip"><h2>${num} ${answers.length===1?"perspective":"perspectives"}</h2><div class="rule"></div><button class="btn" data-go="compare" ${answers.length<2?'disabled':''}>${icon('compare',18)}<span>Compare<span class="desktop"> views</span></span></button></div>
 <div class="grid ${[2,4].includes(answers.length)?'duo':''}">${wrap(answers,card)||'<p>Arguments for this question are still being collected.</p>'}</div></section>
 <div class="below"><section><div class="spread"><h2>Connections</h2><button class="light inline" data-go="links">View all</button></div>
 ${wrap(related,relRow)}${related.length?'':line('links','Explore connections in this topic')}</section>
 <section><div class="spread"><h2>Related questions</h2>${pin(qid)}</div>${wrap(topic.questions.filter(z=>z.id!==qid),z=>line('question:'+z.id,z.label))}</section></div></div>`;
 count();
}

const readings={
heraclitus:['The river fragment','Different water reaches you with every step. On one reading, this constant replacement is what lets a river remain a river. Look for a pattern that holds through change.','Later writers give different versions of the river saying. The claim that no one can step into the same river twice goes beyond one of the strongest surviving fragments (B12).','https://plato.stanford.edu/entries/heraclitus/#Flu'],
parmenides:['What must be','Suppose something comes into being. What did it come from? If it came from nothing, we have asked what is absent to do explanatory work. In fragment 8, Parmenides argues that what must exist cannot begin, end or change.','The poem also offers an account of the changing cosmos. Readers disagree about how that account fits the argument for changeless being.','https://plato.stanford.edu/entries/parmenides/'],
zhuangzi:['The butterfly dream','In a dream, Zhuang Zhou is a butterfly. On waking, he wonders whether he might be a butterfly dreaming he is Zhou. What makes the waking standpoint the final judge of the two?','This story in chapter 2 unsettles our confidence in fixed distinctions. Treating it as a declaration that all differences disappear misses the force of the ending.','https://plato.stanford.edu/entries/zhuangzi/']};
const argue=p=>p?(['flux','unchanging_being','transformation'].includes(tail(p.id))?readings[short(p.held_by)]:[p.label,p.summary,p.cautions?.join(' ')]):null;
const detail=(t,s,open=false)=>s?`<details ${open?'open':''}><summary>${html(t)}</summary>${s}</details>`:'';
const context=(id,si)=>si?.contexts.find(c=>c.attached_to?.includes(id)&&c.historical_setting)||list('contexts').find(c=>c.attached_to?.includes(id)&&c.historical_setting);
function belongsTo(c,id){
 const code=c.id.split('.')[1],legacy={sadra:'mulla_sadra',sextus:'sextus_empiricus',ghazali:'al_ghazali',shankara_vs_buddhist:'shankara'};
 return (legacy[code]||code)===short(id)||c.attached_to?.includes(id);
}
function sources(id){
 const keys=uni([...(context(id)?.scholar_source_ids||[]),...list('claims').filter(c=>belongsTo(c,id)).flatMap(c=>c.source_ids||[])]).filter(i=>S[i]);
 const read=readings[short(id)]?.[3];
 return `${read?`<p><a href="${read}" target="_blank" rel="noopener">Stanford Encyclopedia of Philosophy · ${html(name(id))}</a></p>`:''}${keys.length?`<ul class="refs">${wrap(keys,k=>`<li>${html(S[k].author.replace(/\.$/,''))}. <cite>${html(S[k].title)}</cite>${S[k].year?', '+html(S[k].year):''}.</li>`)}</ul>`:''}`;
}
const pFor=(id,idx=topicIdx)=>ATLAS[idx]?.positions.find(p=>p.held_by===id)||Object.values(P).find(p=>p.held_by===id);
const fRow=(id,idx=topicIdx)=>`<button class="row" data-go="person:${id}:${ATLAS[idx]?.philosophers.some(f=>f.id===id)?'@'+idx:pFor(id,idx)?.id||''}">${portrait(id)}<span><span class="title">${html(name(id))}</span><small>${html(place(id))} · ${html(period(id))}</small></span>${icon('right',16)}</button>`;
const personList=(ids,idx)=>`<div class="people list">${wrap([...ids].sort((a,b)=>name(a).localeCompare(name(b))),id=>fRow(id,idx))}</div>`;
function person(id,pid){
 const specific=pid?.startsWith('@')?ATLAS[+pid.slice(1)]:null;
 const p=specific?specific.positions.find(x=>x.held_by===id):P[pid]||pFor(id);
 const si=specific||ATLAS.find(s=>p?s.positions.some(k=>k.id===p.id):s.philosophers.some(f=>f.id===id));
 const who=si.philosophers.find(f=>f.id===id)||F[id],ctx=context(id,si)||{},slices=ATLAS.filter(s=>s.philosophers.some(f=>f.id===id));
 const arg=argue(p),rels=relations.filter(r=>(r.a===id||r.b===id)&&ATLAS[r.topic]===si);
 const tx=p?.evidenced_by?.map(t=>T[t]).filter(Boolean)||[], concepts=p?.uses_concepts.filter(k=>C[k])||[];
 return `<div class="biohead">${portrait(id)}<div><div class="smallcap">${html(place(id))}</div><h3>${html(name(id))}</h3><span class="caption">${html(period(id))}</span></div>${pin(id)}</div>
 ${slices.length>1?`<div class="tabset">${wrap(slices,s=>`<button aria-pressed="${s===si}" data-go="change:person:${id}:@${ATLAS.indexOf(s)}">${html(s.problem.label)}</button>`)}</div>`:''}
 <div class="controls">${btn('dossier:'+id+':'+ATLAS.indexOf(si),'Open full dossier')}${btn('chart:thinkers/'+short(id),'Find on map')}</div>
 ${p?`<div class="controls">${wrap(questionsFor(p.id),q=>btn('question:'+q.id,q.label))}</div>
 <h4>${html(arg[0])}</h4><p>${html(arg[1])}</p>
 ${concepts.length?`<div class="controls">${wrap(concepts,k=>btn('concept:'+k,C[k].label))}</div>`:''}
 ${arg[2]?`<div class="note"><span>Where readings differ</span><p>${html(arg[2])}</p></div>`:''}`:`<p>${html(who.summary)}</p><div class="note">This profile provides context for ${html(si.problem.label)}. The collection records no separate argument here.</div>`}
 ${detail('What shaped this argument?',`<p>${html(ctx.historical_setting)}</p><p>${html(ctx.why_this_way)}</p>`)}
 ${detail('Texts & sources',`${wrap(tx,t=>`<p><i>${html(t.label)}</i> · ${html(t.period)}</p>`)}<p>${html(ctx.texts_and_transmission)}</p>${sources(id)}`,true)}
 ${detail('What still holds up?',`<p class="caption">Editorial assessment from the atlas</p><ul class="takeaways">${wrap(Object.entries(ctx.triage||{}),([k,v])=>`<li><span class="emphasis">${html(k)}</span>${html([v].flat().join(' · '))}</li>`)}</ul>`)}
 ${rels.length?detail('Connected thinkers',wrap(rels,relRow)):''}
 <div class="controls">${siLink(id)}<a href="https://ppeck.me/demo/philosophy-atlas/${si.slug}/people/${short(id)}.html" target="_blank" rel="noopener">Original topic dossier</a></div><div class="caption">The portrait is an AI-generated interpretation. The argument above is a paraphrase.</div>`;
}
function siLink(id){
 return ATLAS.some(s=>s.longforms.some(m=>m.attached_to?.includes(id)&&m.module_type==='rich_page_curated_section'))?`<a href="https://ppeck.me/demo/philosophy-atlas/rich_philosopher_pages/${short(id)}.html" target="_blank" rel="noopener">Expanded philosopher page</a>`:'';
}
function dossier(id,i){
 const s=ATLAS[i],mods=s.longforms.filter(m=>m.attached_to?.includes(id)),ctx=context(id,s);
 const claims=s.claims.filter(c=>belongsTo(c,id));
 const parts=mods.filter(m=>m.module_type!=='rich_page_curated_section'), curated=mods.filter(m=>!parts.includes(m));
 const section=m=>detail(html(m.title),`<p class="source-copy">${html(m.body_text||m.summary)}</p>`);
 const refs=uni([...claims.flatMap(c=>c.source_ids||[]),...(ctx?.scholar_source_ids||[])]).map(k=>s.sources.find(v=>v.id===k)||S[k]).filter(Boolean);
 return `<div class="smallcap">${html(s.problem.label)}</div>
 <div class="biohead">${portrait(id)}<div><h3>${html(name(id))}</h3><span class="caption">${html(period(id))} · ${html(place(id))}</span></div>${pin(id)}</div>
 <div class="controls">${btn('person:'+id+':@'+i,'Profile')}${btn('chart:thinkers/'+short(id),'Find on map')}<a href="https://ppeck.me/demo/philosophy-atlas/${s.slug}/people/${short(id)}.html" target="_blank" rel="noopener">Original topic dossier</a>${siLink(id)}</div>
 ${ctx?.historical_setting?`<p>${html(ctx.historical_setting)}</p>`:''}
 ${parts.length?`<h4>From the original atlas</h4><p class="caption">These notes preserve the original wording. Some refer to illustrations or activities in the linked edition.</p>${wrap(parts,section)}`:''}
 ${curated.length?`<h4>Context and interpretation</h4>${wrap(curated,section)}`:''}
 ${claims.length?`<h4>Claims and evidence</h4>${wrap(claims,c=>`<div class="claim"><p>${html(c.claim)}</p><small>${html(c.evidence_type?.replaceAll('_',' '))} · ${html(c.source_ids.map(k=>S[k]?.title).filter(Boolean).join(' · ')||'Reference pending')}</small></div>`)}`:''}
 <h4>Sources</h4>${refs.length?wrap(refs,v=>`<p>${html(v.author)} · <i>${html(v.title)}</i> ${html(v.year)}<br><small>${html(v.note||v.reliability)}</small></p>`):sources(id)||'See the linked edition for sources.'}`;
}
function concept(id){
 const c=C[id],ps=Object.values(P).filter(p=>p.uses_concepts.includes(id));
 const cousins=uni(ps.flatMap(p=>p.uses_concepts)).filter(n=>n!==id&&C[n]);
 const qs=Object.values(Q).filter(q=>q.uses_concepts?.includes(id));
 const row=p=>`<button class="row" data-go="person:${p.held_by}:${p.id}">${portrait(p.held_by)}<span><span class="title">${html(name(p.held_by))}</span><small>${html(p.label)}</small></span>${icon('right',15)}</button>`;
 const graph=`<div class="maparea"><div class="mapcore">${html(c.label)}</div><svg class="branches" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${wrap(ps,(_,i)=>{const y=(i+.5)*100/ps.length;return `<path d="M0 50 H42 C81 50 61 ${y} 100 ${y}" stroke="currentColor" stroke-width="1.2" fill="none" vector-effect="non-scaling-stroke"/>`})}</svg><div class="maplist">${wrap(ps,row)}</div></div>`;
 return `<div class="spread"><h3>${html(c.label)}</h3>${pin(id)}</div><div class="controls">${btn('chart:concepts/'+short(id),'Trace on map')}</div>
 ${wrap(ATLAS.filter(s=>s.concepts.some(v=>v.id===id)),s=>`<p><b>${html(s.problem.label)}</b><br>${html(s.concepts.find(v=>v.id===id).summary)}</p>`)}
 ${ps.length?graph:''}
 ${cousins.length?`<h4>Related concepts</h4><div class="controls">${wrap(cousins,k=>btn('concept:'+k,C[k].label))}</div>`:''}
 ${qs.length?`<h4>Questions</h4>${wrap(qs,q=>line('question:'+q.id,q.label))}`:''}
 <div class="box">${detail('All concepts',`<div class="controls">${wrap(Object.values(C).sort((a,b)=>a.label.localeCompare(b.label)),x=>btn('concept:'+x.id,x.label))}</div>`)}</div>`;
}
const dNames={parallel:'Comparison',interpretation:'Interpretation',documented:'Documented in the atlas',inference:'Inferred connection',report:'Later testimony'};
const meanings={parallel:'The comparison draws out a resemblance. It gives us no evidence that either thinker encountered the other’s work.',interpretation:'This contrast is an interpretation of two arguments. It makes no claim of direct contact.',documented:'The atlas records a historical or textual connection. Check the works and source notes for each thinker to assess the extent of that link.',inference:'The atlas proposes a line of development. Direct transmission remains uncertain.',report:'This link comes from a later account. Its value depends on how faithfully that account preserves earlier teaching.'};
const keyExamples={
 'philosopher.aristotle.philosopher.mulla_sadra':'Aristotle asks what persists when a thing changes. Mullā Ṣadrā takes the question further. Could the very substance of a thing be in motion?',
 'philosopher.aristotle.philosopher.hegel':'Aristotle describes change in terms of potentiality and actuality. Hegel places becoming at the center of the relation between being and nothing.',
 'philosopher.chalmers.philosopher.dennett':'Would a complete account of what the brain does explain what an experience feels like? These two accounts disagree about what remains to be explained.',
 'philosopher.dennett.philosopher.descartes':'Descartes begins with the thinking subject. Dennett questions the need for a single inner observer and asks how our stories give the self its unity.',
 'philosopher.pyrrho.philosopher.sextus_empiricus':'Our access to Pyrrho is indirect. Sextus describes a later skeptical practice in which opposing arguments can lead to suspension of judgment.',

 'philosopher.heraclitus.philosopher.parmenides':'Heraclitus asks how something can persist by changing. Parmenides asks whether what necessarily exists could ever change. Their answers turn on what it means to stay the same.',
 'philosopher.heraclitus.philosopher.zhuangzi':'The river makes us ask how a pattern persists. The butterfly dream makes us ask who is judging the change. Both unsettle a fixed picture of identity, in different ways.',
 'philosopher.parmenides.philosopher.zhuangzi':'Parmenides looks for what reason can establish independently of appearances. Zhuangzi asks what grounds we have for privileging one appearance over another.',
 'philosopher.bergson.philosopher.whitehead':'Bergson starts from the continuity of lived time. Whitehead describes events coming into being. Both give process a central place.'};
function connectionText(r){
 if(!r)return '';
 if(r.type==='documented'&&r.pair==='philosopher.hume.philosopher.kant')return ATLAS[r.topic].problem.id==='problem.self'?'Hume finds a succession of perceptions when he looks within. Kant asks what makes it possible to take those experiences as belonging to one mind.':'Hume asks what experience alone can tell us about causes. Kant asks which concepts must already be at work for experience to be possible.';
 return keyExamples[r.pair]||r.e.notes;
}
function pairContent(a,b,r){
 const key=[a,b].sort().join('.'),note=r?connectionText(r):keyExamples[key];
 return `<div class="note"><span>${r?dNames[r.type]+' · '+r.label:'Reader comparison'}</span>${note?`<p>${html(note)}</p>`:''}<p class="caption">${r?meanings[r.type]:'These positions address the same question. No direct link between them is recorded here.'}</p></div>`;
}
function relationDetail(index){
 const r=relations[index],{a,b,topic:i}=r;
 return `<div class="smallcap">${html(ATLAS[i].problem.label)}</div><h3>${html(name(a))} &amp; ${html(name(b))}</h3>${pairContent(a,b,r)}
 ${wrap([a,b],id=>`${fRow(id,i)}<p>${html(words(pFor(id,i)))}</p><div class="box"></div>`)}
 ${detail('Source notes',wrap([a,b],id=>`<h4>${html(name(id))}</h4><p>${html(context(id).texts_and_transmission)}</p>${sources(id)}`))}`;
}
function compare(ai=0,bi=1){
 const pair=[+ai,+bi],ids=pair.map(i=>answers[i].held_by);
 const side=(_,sideIndex)=>{
 const i=pair[sideIndex],p=answers[i],id=p.held_by,arg=argue(p);
 return `<section>${portrait(id)}<label class="select"><select class="input" aria-label="${sideIndex?'Second':'First'} thinker" data-side="${sideIndex}">${wrap(answers,(k,j)=>`<option value="${j}" ${i===j?'selected':''} ${pair[1-sideIndex]===j?'disabled':''}>${html(name(k.held_by))}</option>`)}</select>${icon('down',14)}</label>
 <h4>${html(arg[0])}</h4><p>${html(arg[1])}</p><div class="caption">${html(p.evidenced_by.map(k=>T[k]?.label).filter(Boolean).join(', '))}</div>${btn('person:'+id+':'+p.id,'Read profile')}</section>`};
 const r=relations.find(r=>r.topic===topicIdx&&r.pair===[...ids].sort().join('.'));
 return `<h3>${html(Q[qid].label)}</h3><div class="half compare">${wrap(pair,side)}</div>${pairContent(...ids,r)}${detail('Where readings differ',wrap(pair,i=>`<h4>${html(name(answers[i].held_by))}</h4><p>${html(argue(answers[i])[2])}</p>`))}`;
}
const topicTabs=(target,i,includeAll=false)=>`<div class="tabset">${wrap([...(includeAll?[['all','All topics']]:[]),...ATLAS.map((s,j)=>[String(j),s.problem.label])],([v,t])=>`<button aria-pressed="${v===String(i)}" data-go="change:${target}:${v}">${html(t)}</button>`)}</div>`;
function links(i){
 const items=relations.filter(r=>r.topic===+i);
 return `<div class="spread"><h3>Connections</h3></div><div class="controls">${btn('concept:'+(ATLAS[i].concepts[0]?.id||Object.keys(C)[0]),'Concept map')}${btn('matrix','By tradition')}</div>${topicTabs('links',i)}
 <p class="caption">Choose a pair to read why their ideas are linked.</p><div class="legend"><span>Documented or reported</span><span>Interpretation</span><span>Parallel</span></div>${wrap(items,relRow)}`;
}
function matrix(){
 return `<h3>Across traditions</h3><p>Choose a count to see the thinkers in that part of the atlas. A blank means the atlas has no entry here.</p><div class="box"><table class="matrix"><thead><tr><th>Tradition</th>${wrap(ATLAS,s=>`<th scope="col">${html(s.problem.label)}</th>`)}</tr></thead><tbody>${wrap(Object.values(V),c=>`<tr><th scope="row">${html(c.label.replace(' (Contemporary)',''))}</th>${wrap(ATLAS,(s,i)=>{const n=s.philosophers.filter(p=>p.civilization===c.id).length;return `<td>${n?`<button data-go="cell:${c.id}:${i}" aria-label="${html(c.label+' · '+s.problem.label+' · '+n+' thinkers')}">${n}</button>`:''}</td>`})}</tr>`)}</tbody></table></div>`;
}
function timeline(i,mode='events'){
 const events=(i==='all'?ATLAS:[ATLAS[i]]).flatMap(s=>s.timeline.map(e=>({...e,ref:ATLAS.indexOf(s),title:s.problem.label,isProfile:e.id.endsWith('.expanded_anchor')}))).sort((x,y)=>x.sort-y.sort);
 const dates=events.filter(e=>e.isProfile===(mode==='profiles'));
 return `<h3>A history of the questions</h3>${topicTabs('timeline',i,true).replace(/data-go="change:timeline:([^"]+)"/g,(_,v)=>'data-go="change:timeline:'+v+':'+mode+'"')}
 <div class="tabset">${wrap([['events','Works and events'],['profiles','Profile dates']],([k,v])=>`<button data-go="change:timeline:${i}:${k}" aria-pressed="${mode===k}">${v}</button>`)}</div>
 <p class="caption">${mode==='profiles'?'These dates locate people in time. Select a name for the original dossier.':'Dates locate texts and arguments in time. Sequence alone cannot establish influence.'}</p>
 <div class="list">${wrap(dates,e=>{const p=P[e.related?.[0]],id=p?.held_by,go=id?e.isProfile?'dossier:'+id+':'+e.ref:'person:'+id+':'+p.id:'chart:'+regions[e.ref].key;
 return `<button class="event" data-go="${go}"><time>${html(e.date)}</time><span>${html(e.isProfile&&id?name(id):e.label)}<span class="small">${html(e.title)} · ${html(e.certainty)}</span></span>${icon('right',15)}</button>`})||'No dates recorded here.'}</div>`;
}

const groupNames={philosopher:'Thinker',position:'Argument',question:'Question',concept:'Concept',text:'Text'};
function target(id){
 if(P[id])return 'person:'+P[id].held_by+':'+id;
 if(T[id]){const p=Object.values(P).find(p=>p.evidenced_by.includes(id)&&(!F[T[id].authored_by]||p.held_by===T[id].authored_by))||Object.values(P).find(p=>p.evidenced_by.includes(id));return p?target(p.id):'person:'+T[id].authored_by}
 return (Q[id]?'question':C[id]?'concept':'person')+':'+id;
}
const group=id=>groupNames[id.split('.')[0]];
function results(input){
 const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const term=norm(input.trim());
 if(!term)return `<p class="caption">Search questions, thinkers, concepts, arguments and texts.</p><div class="controls">${wrap(['Heraclitus','Emptiness','Zhuangzi','The self'],v=>btn('term:'+v,v))}</div>`;
 const entries=Object.values(ALL).map(x=>{const label=norm(name(x.id)+' '+x.label),found=label.includes(term);return {x,score:label.startsWith(term)?4:found?3:norm([x.summary,x.id,context(x.id)?.why_this_way,...(Q[x.id]?(questions[tail(x.id)]||[]):[]),P[x.id]?words(x):''].join(' ')).includes(term)?1:0}}).filter(z=>z.score).sort((a,b)=>b.score-a.score);
 return wrap(entries,({x})=>line(target(x.id),name(x.id),group(x.id)+(P[x.id]?' · '+name(x.held_by):'')))||`<p>No entry matches “${html(input)}”. Try a shorter word or another spelling.</p>`;
}
function savedList(){
 return `<h3>Reading list</h3>${saved.length?`<p class="caption">Saved in this browser.</p><div class="list">${wrap(saved,id=>`<div class="spread">${line(target(id),name(id),group(id))}${pin(id)}</div>`)}</div><div class="controls">${btn('downloadSaved','Export reading list') }${btn('reset','Clear list')}</div>`:`<p>Save questions, thinkers and concepts here using the bookmark icon.</p><div class="controls">${pin(qid)}${btn('thinkers','Browse thinkers')}</div>`}`;
}
function route(path){
 const [key,a,b,c]=path.split(':');
 switch(key){
 case 'archive':return ['Reading archive',archive(a)];
 case 'stop':return ['Map reading',`<h3>${html(name(b))}</h3>${stopContent(a,b,regions[+c],true)}`];
 case 'menu':return ['Atlas menu',wrap(navigation,([k,v])=>line(k,v))+line('archive','Original readings')+line('matrix','Across traditions')+line('about','About & sources')];
 case 'questions':return ['Browse questions',`<div class="qcols">${wrap(ATLAS,s=>`<section><h4>${html(s.problem.label)}</h4>${wrap(s.questions,q=>line('question:'+q.id,q.label,'',q.id===qid?'current':''))}</section>`)}</div><div class="controls"><button class="btn" data-go="map">${icon("chart")}Map of questions</button>${pin(qid)}</div>`];
 case 'thinkers':return ['Thinkers',`<h3>Thinkers</h3>${topicTabs('thinkers',a||'all',true)}${personList(!a||a==='all'?Object.keys(F):ATLAS[a].philosophers.map(f=>f.id),a&&a!=='all'?a:topicIdx)}`];
 case 'person':return ['Thinker profile',person(a,b)];
 case 'dossier':return ['Full dossier',dossier(a,+b)];
 case 'concept':return ['Concept map',concept(a)];
 case 'pair':return ['Connection',relationDetail(a)];
 case 'compare':return ['Compare views',compare(a,b)];
 case 'timeline':return ['Timeline',timeline(a??topicIdx,b)];
 case 'links':return ['Relationship map',links(a??topicIdx)];
 case 'cell':return ['Across traditions',`<div class="smallcap">${html(ATLAS[b].problem.label)}</div><h3>${html(V[a].label)}</h3>${personList(ATLAS[b].philosophers.filter(f=>f.civilization===a).map(f=>f.id),b)}`];
 case 'matrix':return ['Coverage',matrix()];
 case 'search':return ['Search the atlas',`<input id="find" type="search" class="input" autocomplete="off" placeholder="Search the atlas" aria-label="Search the atlas"><div class="list" id="hits">${results('')}</div>`];
 case 'saved':return ['Your bookmarks',savedList()];
 case 'reset':return ['Clear reading list?',`<p>Remove all saved items from this browser?</p><div class="controls">${btn('back','Cancel') }${btn('confirm','Remove all')}</div>`];
 case 'about':return ['About & sources',`<h3>Philosophy Atlas</h3><p>Paul Peck’s Philosopher Lake asks how people across traditions have approached recurring questions. Each perspective is a reading of an argument. Open a profile to see its historical setting, textual sources and limits.</p><h4>About this edition</h4><p>This reading edition uses the topics published on <a href="https://ppeck.me/projects/philosophy-atlas/" target="_blank" rel="noopener">ppeck.me</a>. The question prompts and short summaries are new editorial paraphrases. The timeline uses the atlas’s approximate dates. Groupings reflect the collection’s coverage.</p><h4>Artwork</h4><p>The map groups questions by topic. Each contour represents one answer in the collection. Outlined shores represent uncharted topics. The Concepts and Thinkers layers show where an entry appears. Lineages labels the kind of evidence behind each link. The river landscape and portraits were generated with OpenAI image generation for this edition. The portraits are imaginative illustrations. They do not establish what anyone looked like.</p><h4>Further reading</h4>${wrap(Object.entries(readings),([k,v])=>`<p><a href="${v[3]}" target="_blank" rel="noopener">${html(name('philosopher.'+k))} · Stanford Encyclopedia of Philosophy</a></p>`)}<div class="controls">${btn('matrix','Explore coverage') }${btn('export','Export reader data')}</div>`];
 }
 throw Error('Unknown route '+key);
}
function display(restore=false){
 const entry=stack.at(-1),[title,content]=route(entry.path);
 pane.innerHTML=`<div class="modalhead">${stack.length>1?`<button class="inline" data-go="back">${icon('left',15)}Back</button>`:''}<h2 id="dialogtitle" tabindex="-1">${html(title)}</h2><button class="square" data-go="close" aria-label="Close">${icon('close',20)}</button></div><div class="panecontent">${content}</div>`;
 if(!dlg.open)dlg.showModal();
 if($('#find')){$('#find').value=entry.term||'';$('#hits').innerHTML=results($('#find').value);$('#find').focus()}else $('#dialogtitle').focus({preventScroll:true});
 if(restore&&entry.details)Array.from(pane.querySelectorAll('details')).forEach((n,i)=>n.open=entry.details[i]);
 dlg.scrollTop=restore?entry.top||0:0;
 if(restore&&entry.focus)Array.from(pane.querySelectorAll('[data-go]')).find(n=>n.dataset.go===entry.focus)?.focus({preventScroll:true});
}
function navigate(path,replace=false){
 if(replace)stack.pop();
 else if(stack.length)Object.assign(stack.at(-1),{top:dlg.scrollTop,term:$('#find')?.value,focus:document.activeElement.dataset.go,details:Array.from(pane.querySelectorAll('details')).map(n=>n.open)});
 stack.push({path});display();
}
function closePane(){if(dlg.open)dlg.close();stack=[]}
document.querySelector(".skip").addEventListener("click",e=>{e.preventDefault();$("#main").focus()});
function jump(id){
 closePane();
 if(chartState().active||here()!==id)location.hash=id;
 else{window.scrollTo(0,0);$('#main').focus({preventScroll:true})}
}
function persist(){
 try{localStorage.setItem('lake-reading-v1',JSON.stringify(saved))}catch{}
 count();
 document.querySelectorAll('.bookmark').forEach(n=>{const id=n.dataset.go.split(':')[1],wasFocused=n===document.activeElement,par=n.parentElement,full=n.classList.contains('btn');n.outerHTML=pin(id,full);if(wasFocused)par.querySelector('.bookmark')?.focus({preventScroll:true})});
}
function download(file,data){
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=file+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
document.addEventListener('click',e=>{
 const n=e.target.closest('[data-go]');if(!n)return;
 const go=n.dataset.go,[act,id]=go.split(':');
 switch(act){
 case 'back':if(stack.length<2)return closePane();stack.pop();return display(true);
 case 'close':return closePane();
 case 'home':return jump(first);
 case 'map':return goChart();
 case 'chart':return goChart(id);
 case 'question':return jump(id);
 case 'pin':saved=saved.includes(id)?saved.filter(k=>k!==id):[...saved,id];persist();if(stack.at(-1)?.path==='saved')display();return;
 case 'confirm':saved=[];persist();stack.pop();return display();
 case 'change':return navigate(go.slice(7),true);
 case 'export':return download('Philosophy-Atlas-reader',{source:'https://ppeck.me/demo/philosophy-atlas/',topics:ATLAS,planned:uncharted.map(({id,land})=>({id,label:land})),prompts:questions,summaries:gloss,editorialReadings:readings});
 case 'downloadSaved':return download('Philosophy-Atlas-reading-list',saved.map(id=>ALL[id]));
 case 'term':$('#find').value=id;$('#hits').innerHTML=results(id);$('#find').focus();return;
 default:return navigate(go);
 }
});
dlg.addEventListener('cancel',e=>{e.preventDefault();closePane()});
dlg.addEventListener('click',e=>{if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePane()}});
dlg.addEventListener('input',e=>{if(e.target.id==='find')$('#hits').innerHTML=results(e.target.value)});
dlg.addEventListener('change',e=>{if(e.target.dataset.side){const side=e.target.dataset.side;navigate('compare:'+Array.from(dlg.querySelectorAll('select')).map(s=>s.value).join(':'),true);dlg.querySelectorAll('select')[+side].focus()}});
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!dlg.open&&!e.ctrlKey&&!e.metaKey){e.preventDefault();navigate('search')}
 if(e.key==='Enter'&&e.target.id==='find')$('#hits button')?.click();
});
window.addEventListener('hashchange',()=>{closePane();render();afterNavigation()});
