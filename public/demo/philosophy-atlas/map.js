/* Geography is derived from topic and question membership. Editorial captions
   enhance the source records but are never required for navigation. */
const palettes=[
 ['#e8bd72','#49371e','#a17432'],['#b9cea1','#273b30','#6d8150'],['#a5ced5','#1c3640','#487780'],
 ['#d4b5de','#45344a','#775687'],['#e0ab97','#4a2d2a','#9e5542']
];
const captions={change:'What can change, and what stays the same?',self:'What makes you the person you are?',knowledge:'How can we tell when a belief is true?'};
const summitTitles={is_change_real:'Reality of change',what_persists:'Permanence',is_reality_process:'Process',empty_of_essence:'Essence',what_is_self:'Identity',does_self_endure:'Continuity',consciousness_and_self:'Consciousness',self_and_liberation:'Liberation',what_is_knowledge:'Knowledge',is_certainty_possible:'Certainty',how_correct_error:'Error',what_justifies_belief:'Justification'};
// Each prompt previews a planned problem. Related material is a way back into the existing collection.
const horizons={
 power:['Power','What gives someone the right to command another person?','philosopher.socrates'],
 suffering:['Suffering','Can changing how we understand ourselves relieve suffering?','question.self.self_and_liberation'],
 virtue:['Virtue','Is living well a matter of habit, character or circumstances?','philosopher.aristotle'],
 language:['Language','What changes when we translate a concept into another language?','philosopher.wiredu'],
 order:['Justice','What do we owe each other when we disagree about what is fair?','philosopher.socrates'],
 death:['Death','How does knowing that a life ends shape the way we live it?','philosopher.socrates'],
 coherence:['Coherence','Can two apparently contradictory claims both be true?','question.change.is_change_real']
};
const byName=(a,b)=>name(a).localeCompare(name(b));
const countText=(n,one,many=one+'s')=>n+' '+(n===1?one:many);
const regions=ATLAS.map((s,i)=>{
 const key=short(s.problem.id), [ink,base,shade]=palettes[i%palettes.length];
 const qs=s.questions.map(q=>({id:q.id,title:q.map_label||summitTitles[tail(q.id)]||q.label,positions:qAnswers(q)}));
 const people=uni(qs.flatMap(q=>q.positions.map(p=>p.held_by)));
 return {i,key,qs,people,ink,base,shade,id:s.problem.id,land:s.problem.label,mark:({change:'waves',self:'eye',knowledge:'book'})[key]||'chart',
   desc:captions[key]||s.problem.summary,thinkers:uni([...people,...s.philosophers.map(x=>x.id)]),concepts:uni([...s.concepts.map(x=>x.id),...s.questions.flatMap(q=>q.uses_concepts||[]),...s.positions.flatMap(p=>p.uses_concepts||[])]).filter(k=>C[k])};
});
const uncharted=PLANNED.filter(p=>!regions.some(r=>r.id===p.id)).map((p,i)=>{
 const key=short(p.id),[mini,prompt,read]=horizons[key]||[p.label,p.summary||'This problem is planned for a future edition.'];
 return {key,id:p.id,land:p.label,mini,prompt,read,i:regions.length+i,planned:true};
});
const crossings=[];
for(const a of regions)for(const b of regions.slice(a.i+1)){
 const people=a.people.filter(p=>b.people.includes(p));
 if(people.length)crossings.push({a,b,key:a.key+'-'+b.key,people,label:a.land+' / '+b.land});
}
const chartStories={
 zhuangzi:'If you dream you are a butterfly, what changes when you wake up? What makes you sure which life is yours?',
 aristotle:'A seed grows into a tree. Aristotle asks what it can become and what makes it a living thing in the first place.',
 nagarjuna:'If things have no fixed essence, how can they change? Apply the same question to the person who changes.',
 descartes:'Doubt everything you can. What does the act of doubting tell you about who you are and what you know?',
 kant:'How do separate experiences belong to one mind? That same problem shapes what the mind can know.',
 hume:'What do you find when you look inside yourself? Hume also asks what you actually see when one event follows another.'
};
const chartLink='M10 13a4 4 0 0 0 6 .4l4-4a4 4 0 0 0-5.7-5.7L12 6m2 5a4 4 0 0 0-6-.4l-4 4a4 4 0 0 0 5.7 5.7L12 18';
paths.join=chartLink;
const readingPin=`<svg viewBox="0 0 20 24" width="16" height="19" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 23S1 13 1 10a9 9 0 0 1 18 0c0 3-9 13-9 13ZM14 10a4 4 0 1 0-8 0 4 4 0 1 0 8 0Z"/></svg>`;


function seaRose(){
 let star='';
 for(let i=0;i<16;i++){
 const len=i%4===0?56:i%2===0?39:24, h=i%4===0?8:4;
 star+=`<g transform="rotate(${i*22.5})"><path d="M0 -${len} L${h} 0H-${h}Z" fill="#2b281b" stroke="#deb473" stroke-width=".8"/><path d="M0 -${len} L${h} 0H0Z" fill="#d4ae73"/></g>`;
 }
 return `<g transform="translate(103 563)" opacity=".85" fill="none" stroke="#b99a67">
 <circle r="45"/><circle r="41"/><circle r="49" stroke-dasharray="1 3.28" stroke-width="4"/>${star}<circle r="5" fill="#201d14"/><circle r="1" fill="#f9d896"/>
 <g fill="#d7bf92" stroke="none" text-anchor="middle" font-size="16" font-family="Georgia,serif"><text y="-62">N</text><text x="65" y="5">E</text><text y="72">S</text><text x="-66" y="5">W</text></g></g>`;
}
function series(n,fn){return Array.from({length:n},(_,i)=>fn(i)).join('')}
const fnum=x=>Math.round(x*10)/10;
function loop(seed,rx,ry,rough=1,coast=false){
 const c=coast?380:76;
 return series(c,i=>{
  let a=i*Math.PI*2/c, w=seed*13;
  const j=1+rough*(.071*Math.cos(3*a+w)+.051*Math.sin(5*a+seed)+.033*Math.cos(9*a-w)+.02*Math.sin(13*a+seed)+.011*Math.sin(21*a+w)+(coast ? .016*Math.cos(37*a-w)+.012*Math.sin(67*a+w)+.01*Math.sin(103*a+w):0));
  const x=rx*Math.cos(a)*j,y=ry*Math.sin(a)*j;
  return (i?'L':'M')+fnum(x)+' '+fnum(y);
 })+'Z';
}
function chartIsland(r,point){
 const seed=[1.21,4.71,6.02][r.i]||r.i*.893+1,sx=199,sy=128;
 const path=loop(seed,sx,sy,.93,true),coast=`<path id="coast${r.i}" d="${path}"/>`;
 const transform=`translate(${point.x} ${point.y}) scale(${point.w/398} ${point.h/256})`;
 if(r.planned)return `<g class="blank-shore" transform="${transform}" id="isle-${r.i}">${coast.replace('<path ','<path fill="#485753" fill-opacity=".24" ')}
 <use href="#coast${r.i}" fill="none" stroke="#c7c1a0" stroke-width="2.4" stroke-dasharray="9 9" opacity=".8"/>
 <use href="#coast${r.i}" transform="scale(1.086)" fill="none" stroke="#819c8f" stroke-width="1.5" opacity=".5"/>
 <use href="#coast${r.i}" transform="scale(.963)" fill="none" stroke="#a8ac93" stroke-width="1.25" opacity=".41"/></g>`;
 const lines=series(5,j=>`<use href="#coast${r.i}" transform="scale(${1.017+j*.024})" fill="none" stroke="${r.ink}" stroke-width="${j===0?1.3:.8}" opacity="${.43-.075*j}"/>`);
 const spots=summits(r.qs);
 const peaks=wrap(spots,q=>{
  const i=q.order;
  const n=q.positions.length;
  return `<g transform="translate(${q.x} ${q.y}) rotate(${[-11,6,9,-8][i%4]}) scale(${q.size})">
  ${series(n,j=>{const scale=1-.76*j/n;return `<path d="${loop(i+seed,70*scale,41*scale,.86)}" fill="${r.shade}" fill-opacity=".32" stroke="${r.ink}" stroke-opacity="${.5+.33*j/n}" stroke-width="1.05"/>`})}
  <path d="M0 -6l6 10h-12z" fill="${r.ink}" stroke="#201d13"/><path d="M0 -4L4 3H0Z" fill="#151712"/></g>`
 });
 const dots=series(5,k=>{const a=seed*k+1,rad=3+(k%3);return `<path d="${loop(seed+k,rad*1.75,rad,.95)}" transform="translate(${fnum(sx*1.1*Math.cos(a))} ${fnum(sy*1.1*Math.sin(a))})" fill="${r.base}" stroke="${r.ink}" opacity=".75"/>`});
 return `<g transform="${transform}" id="isle-${r.i}" class="isle">
 <defs>${coast}<clipPath id="land${r.i}"><use href="#coast${r.i}"/></clipPath></defs>
 ${lines}${dots}<use href="#coast${r.i}" stroke="${r.ink}" stroke-width="2" fill="${r.base}"/>
 <g clip-path="url(#land${r.i})"><use href="#coast${r.i}" fill="url(#landmarks)"/>
 <use href="#coast${r.i}" transform="scale(.962)" fill="none" stroke="${r.ink}" stroke-opacity=".32"/>
 ${peaks}</g></g>`
}
const chartWater=`<defs>
 <pattern id="gridlines" width="77" height="77" patternUnits="userSpaceOnUse"><path d="M0 77 V0 H77" fill="none" stroke="#d4c399" stroke-width="1.3" opacity=".12"/><path d="M33 38.5h11m-5.5-5.5v11" stroke="#d3b477" stroke-width=".9" opacity=".16"/></pattern>
 <pattern id="wavelet" width="148" height="99" patternUnits="userSpaceOnUse"><path d="M22 63 q3 3 6 0t6 0t6 0 M27 68h8 M103 12q3 3 6 0t6 0t6 0" fill="none" stroke="#8da4a1" stroke-width="1" opacity=".23"/></pattern>
 <pattern id="landmarks" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M1 9l3 -3m-2 6l5 -5m-2 6l4 -4m6 14l3 -3m-2 6l5 -5" fill="none" stroke="#fbdb91" stroke-width=".65" opacity=".15"/><path d="M20 10h2m-9 5h2m-11 9h2" stroke="#f9e1b3" stroke-width="1" opacity=".33"/></pattern>
 </defs>
 <path fill="url(#gridlines)" d="M-100 -100h1200v4000H-100z"/><path fill="url(#wavelet)" d="M-100 -100h1200v4000H-100z"/>
 <g stroke="#b89b66" stroke-width=".8" opacity=".14" fill="none">${series(15,i=>`<path d="M103 563l1190 0" transform="rotate(${i*12-124} 103 563)"/>`)}</g>
 `;
const vessel=`<g transform="translate(924 651)" fill="none" stroke="#bf9f6a" stroke-width="1.4" opacity=".88"><path d="M-37 0Q-7 6 31 0l-9 10h-47ZM0 -49V4M4 -41q12 21 23 31L4 -7ZM-4 -42q-21 9-25 34l25 2q-9-16 0-36Z" fill="#b690541c"/><path d="M0-48q-10 6-19 2l4 5 15-2m-39 58h71m-57 5h29m6 0h9m-28 5h20m-32-14h49M9-29v18M-9-35q-12 11-11 26m6-17l-2 17"/></g>`;

// Layout slots depend only on counts. Outer shores are quieter than surveyed land.
const rect=(x,y,w,h)=>({x,y,w,h});
function geography(includePlans){
 const m=includePlans?uncharted.length:0,n=regions.length;
 const pad=m?159:0, triangular=n===3, cols=Math.min(2,n);
 const rows=Math.ceil(n/cols), rowH=m?247:307;
 const inner=triangular?(m?457:650):Math.max(455,rows*rowH);
 const bottom=pad+inner;
 const height=bottom+(m?Math.max(1,Math.ceil((m-5)/3))*146:0);
 const point=new Map();
 regions.forEach((r,i)=>{
  if(triangular){
   const angle=(i-1)*Math.PI*2/3;
   point.set(r,rect(500+Math.sin(angle)*(m?231:284),pad+inner*(.423+.337*Math.cos(angle)),m?308:390,m?190:245));
  }else{
   const j=Math.floor(i/cols), inRow=Math.min(cols,n-j*cols);
   point.set(r,rect(500+(i%cols-(inRow-1)/2)*(m?348:446),pad+inner*(j+.5)/rows,m?299:370,m?185:230));
  }
 });
 if(m)uncharted.forEach((r,i)=>{
  const top=i<3, sides=i===3||i===4;
  if(sides){point.set(r,rect(i===3?(triangular?142:89):(triangular?853:911),pad+inner*(triangular?.65:.5),triangular?207:142,138));return}
  const j=top?i:i-5, row=Math.floor(j/3), count=top?Math.min(m,3):Math.min(3,m-5-row*3);
  point.set(r,rect(500+(j%3-(count-1)/2)*(count===2?465:322),top?84:bottom+64+row*146,top?239:219,121));
 });
 return {point,height,triangular};
}
function summits(qs){
 const n=qs.length,cols=n<=4?2:Math.ceil(Math.sqrt(n*1.32)),rows=Math.ceil(n/cols);
 return qs.map((q,i)=>{
  const row=Math.floor(i/cols),nRow=Math.min(cols,n-row*cols);
  const x=(i%cols-(nRow-1)/2)*Math.min(166,295/nRow);
  const y=(row-(rows-1)/2)*Math.min(116,197/rows);
  return {...q,order:i,x:x+(i%2?2:-3),y:y+[2,-7,4,-2][i%4],size:Math.min(1,1.99/cols,2.22/rows)};
 });
}
const pos=(x,y,h)=>`left:${x/10}%;top:${y*100/h}%`;
const shipAndRose=`<g transform="translate(-21 90)">${seaRose()}</g>${vessel}`;
function frame(h,art,controls,cl=''){
 return `<div class="chart-frame ${cl}" style="aspect-ratio:1000/${h}"><svg class="chartsvg" viewBox="0 0 1000 ${h}" aria-hidden="true">${chartWater}${art}</svg>${controls}</div>`;
}
const layerKeys=['problems','concepts','thinkers','lineages'];
const topicMatches=(layer,id)=>regions.filter(r=>r[layer]?.includes(id));
const across=(layer)=>Object.keys(layer==='concepts'?C:F).filter(k=>topicMatches(layer,k).length>1).sort(byName);
const statusLine=(r,k)=>r.people.includes(k)?'Argument':'Context only';
const peer=(r,k)=>r.a===k?r.b:r.a;
const peers=(i,k)=>relations.filter(r=>r.topic===i&&(r.a===k||r.b===k));

const lineageIds=i=>uni(relations.filter(r=>r.topic===i).flatMap(r=>[r.a,r.b])).sort(byName);
function chartState(){
 const [key,slug,person,more,num]=location.hash.slice(1).split('?')[0].split('/');
 const state={active:key==='map',layer:layerKeys.includes(slug)?slug:'problems'};
 const {layer}=state;
 if(layer==='lineages'){
  const region=regions.find(r=>r.key===person)||regions[topicIdx]||regions[0];
  const ids=lineageIds(region.i),k=ids.find(id=>short(id)===more)||ids.sort((a,b)=>peers(region.i,b).length-peers(region.i,a).length)[0];
  const edges=peers(region.i,k),neighbors=uni(edges.map(e=>peer(e,k)));
  const relation=edges.find(e=>e.e.id===num||e.idx===Number(num))||edges.find(e=>e.type==='documented')||edges[0];
  return {...state,region,k,edges,neighbors,relation};
 }
 if(layer!=='problems'){
  const ids=Object.keys(layer==='concepts'?C:F);
  const k=ids.find(k=>short(k)===person)||ids.find(id=>short(id)===(layer==='concepts'?'substance':'zhuangzi'))||ids[0];
  return {...state,k,match:topicMatches(layer,k)};
 }
 const region=regions.find(r=>r.key===slug),pass=crossings.find(p=>p.key===slug),plan=uncharted.find(r=>r.key===slug);
 const k=pass?.people.find(id=>short(id)===person)||pass?.people[0];
 return {...state,region,plan,pass,k,showPlans:!pass&&slug!=='charted'};
}
function detailChart(r){
 const slots=summits(r.qs),many=slots.length>4;
 const art=chartIsland(r,rect(500,338,812,500));
 const controls=(!many&&slots.length>2?`<span class="zoom-name">${html(r.land)}</span>`:'')+wrap(slots,q=>{
  const label=html(q.title),tiny=many||q.title.length>19;
  const caption=tiny?String(q.order+1):q.title==='Reality of change'?'<span class="wide-word">Reality of change</span><span class="small-word">Change</span>':label;
  return `<button data-go="question:${q.id}" title="${html(name(q.id))}" style="${pos(500+q.x*812/398,338+q.y*500/256,670)}" class="summit ${q.y<0?'upper':'lower'} ${tiny?'numbered':''} ${q.id===qid?'reading':''}" aria-label="${html(name(q.id))}, ${countText(q.positions.length,'perspective')}"><span>${q.id===qid?readingPin:''}${caption}</span></button>`;
 });
 return frame(670,art,controls,'zoom');
}
function drawChart(state){
 const {region,layer,k,match,pass,plan,showPlans}=state;
 if(layer==='lineages')return lineageChart(state);
 if(region)return detailChart(region);
 const tracing=layer!=='problems';
 const {point,height:h,triangular}=geography(showPlans);
 if(triangular&&tracing)for(const p of point.values()){
   p.y+=p.y<h/2?-21:26;
   p.h=202;p.w=366;
 }
 const lit=r=>plan?r===plan:pass?r===pass.a||r===pass.b:tracing?match.includes(r):true;
 const plans=showPlans&&uncharted.length>0;
 let art=triangular&&plans?shipAndRose:'',controls='';
 const center={x:500,y:plans?378:322};
 if(triangular&&!tracing){
   controls+=`<span class="lake-name" style="${pos(center.x,center.y,h)}" aria-hidden="true">Philosopher Lake</span>`;
 }
 if(triangular&&tracing){
  for(const r of match){
    const {x,y}=point.get(r),contextual=layer==='thinkers'&&!r.people.includes(k);
    art+=`<path d="M500 328L${x} ${y}" stroke="${contextual?'#a7b7ae':'#fed287'}" stroke-width="3" stroke-dasharray="${contextual?'3 8':'11 6'}"/>`;
  }
  controls+=`<button class="hub ${layer}" data-go="${layer==='thinkers'?'person':'concept'}:${k}" aria-label="Open ${html(name(k))}">${layer==='thinkers'?portrait(k):icon('idea',20)}<span>${html(name(k))}</span></button>`;
 }
 if(!triangular){
   // The expanded grid has a central waterway. Route paths through it so
   // intermediate rows do not obscure connections to more distant regions.
   const routes=tracing?[{members:match}]:crossings.map(c=>({members:[c.a,c.b],passage:c}));
   for(const {members,passage} of routes){
     if(members.length<2)continue;
     const pts=members.map(a=>point.get(a));
     const dy=pts.map(p=>p.y);
     const path=pts.map(p=>'M'+p.x+' '+p.y+'H500').join(' ')+' M500 '+Math.min(...dy)+'V'+Math.max(...dy);
     art+=`<path d="${path}" fill="none" stroke="#edcb8a" stroke-width="3" opacity="${tracing||passage===pass?1:.51}" stroke-dasharray="5 6"/>`;
   }
 }
 if(triangular&&!tracing&&!plan)for(const c of crossings){
   const a=point.get(c.a),b=point.get(c.b),v=a.y===b.y,side=(a.x+b.x)/2<500?-1:1;
   const x=(a.x+b.x)/2+(v?0:side*(plans?86:102)),y=(a.y+b.y)/2+(v?-24:22);
   art+=`<path d="M${a.x} ${a.y} Q${2*x-(a.x+b.x)/2} ${2*y-(a.y+b.y)/2} ${b.x} ${b.y}" stroke="${!pass||pass===c?'#edcb8a':'#82765e'}" stroke-width="2.6" stroke-dasharray="5 8" stroke-linecap="round" fill="none"/>`;
   controls+=`<button aria-label="Shared thinkers across ${html(c.label)}" title="${html(c.label)}" class="crossing ${pass===c?'lit':''}" style="${pos(x,y,h)}" data-go="chart:${c.key}">${icon('join',20)}</button>`;
 }
 for(const [r,p] of point){
  const hot=lit(r),selected=plan===r,trace=tracing&&hot;
  art+=`<g opacity="${hot?1:r.planned?.64:.32}">${chartIsland(r,p)}</g>`;
  const title=r.planned?'Uncharted · '+r.land:'Explore '+r.land+(r.i===topicIdx?', current reading':'');
  const caption=r.planned?`<i>${html(r.land)}</i><b>${html(r.mini)}</b>`:html(r.land);
  const dest=trace?'stop:'+layer+':'+k+':'+r.i:'chart:'+r.key;
  const info=trace?(layer==='concepts'?countText(matchingQuestions(r,k).length,'question'):statusLine(r,k)):'';
  controls+=`<button class="island-button ${r.planned?'shore':''} ${!hot?'faded':''} ${selected?'selected-land':''} ${trace?'on-route':''}" style="${pos(p.x,p.y,h)};width:${p.w/10}%;height:${p.h*93/h}%;--region:${r.ink||'#e6c688'}" data-go="${dest}" aria-label="${html(trace?r.land+' · '+info:title)}" title="${html(r.land)}" data-isle="${r.i}"><span>${r.i===topicIdx&&!tracing?readingPin:''}${caption}${info?`<small>${info}</small>`:''}</span></button>`;
 }
 return frame(h,art,controls,(plans?'expanded ':'')+(tracing?'tracing ':'')+(!triangular?'multi':''));
}
function crossingButton(c){
 return `<button class="path-row" data-go="chart:${c.key}"><span class="party" aria-hidden="true">${wrap(c.people.slice(0,3),id=>portrait(id))}</span><span>${html(c.label)}<small>${countText(c.people.length,'shared thinker')}</small></span>${icon('right',16)}</button>`;
}
function overviewPanel(){
 return `<h2>Charted regions</h2>${wrap(regions,r=>`<button class="atlas-region" data-go="chart:${r.key}" style="--region:${r.ink}">${icon(r.mark,24)}<span>${html(r.land)}<small>${countText(r.qs.length,'question')} · ${countText(r.people.length,'thinker')}</small></span>${icon('right',16)}</button>`)}
 <details class="future-list"><summary>Uncharted shores (${uncharted.length})</summary>${wrap(uncharted,r=>line('chart:'+r.key,r.land,'Planned'))}</details>
 <h2 class="subheading">Shared thinkers</h2>${wrap(crossings,crossingButton)}
 <button class="whole archive-link" data-go="archive">${icon('book')}Browse original readings</button>`;
}
const overviewControl=`<button class="whole" data-go="chart:all">${icon('chart',18)}Whole map</button>`;
function regionPanel(r){
 return `${overviewControl}<h2>${html(r.land)}</h2><p>${html(r.desc)}</p>
 <div class="regionqs">${wrap(r.qs,(q,i)=>line('question:'+q.id,(r.qs.length>4||q.title.length>19?(i+1)+'. ':'')+name(q.id),countText(q.positions.length,'perspective')+(q.id===qid?' · Reading now':''),q.id===qid?'current':''))}</div>
 <div class="controls">${btn('archive:'+r.i,'Original readings')}${btn('chart:lineages/'+r.key,'Trace lineages')}</div>
 ${crossings.some(c=>c.a===r||c.b===r)?'<h3>Shared thinkers</h3>':''}${wrap(crossings.filter(c=>c.a===r||c.b===r),crossingButton)}`;
}
function passPanel(c,k){
 const stops=wrap([c.a,c.b],r=>{
  const qs=r.qs.filter(q=>q.positions.some(p=>p.held_by===k));
  const p=qs[0].positions.find(p=>p.held_by===k);
  return `<section class="stop" style="--region:${r.ink}"><button class="stop-region" data-go="chart:${r.key}">${icon(r.mark,18)}${html(r.land)}</button>
   ${wrap(qs,q=>line('question:'+q.id,name(q.id),'',q.id===qid?'current':''))}
   <button class="argument-from-map" aria-label="Read the argument by ${html(name(k))} about ${html(r.land)}" data-go="person:${k}:${p.id}">${icon('book',16)}Read the argument</button></section>`;
 });
 return `${overviewControl}<h2>${html(c.label)}</h2>
 <div class="pass-tabs">${wrap(c.people,id=>`<button data-go="chart:${c.key}/${short(id)}" aria-label="${html(name(id))}" aria-pressed="${k===id}">${portrait(id)}<span>${html(name(id).split(' ').at(-1))}</span></button>`)}</div>
 <p class="bridge-text" aria-live="polite">${html(chartStories[short(k)]||F[k].summary)}</p>${stops}`;
}

function archive(i='all'){
 const entries=i==='all'?ATLAS:[ATLAS[i]];
 return `<h3>Original readings</h3><p>Explore historical context, primary texts and source notes for each topic. The original interactive pages open on ppeck.me.</p>${topicTabs('archive',i,true)}
 ${wrap(entries,s=>`<h4>${html(s.problem.label)}</h4><p>${html(s.problem.why_it_recurs||s.problem.summary)}</p>
 <p class="controls"><a href="https://ppeck.me/demo/philosophy-atlas/${s.slug}/index.html" target="_blank" rel="noopener">Original topic and illustrations</a></p>
 <div class="people">${wrap(s.philosophers.map(f=>f.id).sort(byName),id=>`<button class="row" data-go="dossier:${id}:${ATLAS.indexOf(s)}">${portrait(id)}<span><span class="title">${html(name(id))}</span><small>${countText(s.longforms.filter(m=>m.attached_to?.includes(id)).length,'section')}</small></span></button>`)}</div>`)}`;
}
function planPanel(plan){
 return `${overviewControl}<div class="smallcap">Uncharted · Planned region</div><h2>${html(plan.land)}</h2><p class="preview-q">${html(plan.prompt)}</p>
 <p>This shore marks a proposed area of study. Its questions and arguments have yet to be charted.</p>
 ${ALL[plan.read]?`<h3>Related reading</h3>${line(target(plan.read),name(plan.read),Q[plan.read]?'Available question':'Available profile')}`:''}
 <h3>Other uncharted shores</h3>${wrap(uncharted.filter(x=>x!==plan),r=>line('chart:'+r.key,r.land))}`;
}
function matchingQuestions(r,k){
 return r.qs.filter(q=>Q[q.id].uses_concepts?.includes(k)||q.positions.some(p=>p.uses_concepts?.includes(k)));
}
function stopContent(layer,k,r,full=false){
 const thinker=layer==='thinkers', s=ATLAS[r.i],concept=s.concepts.find(c=>c.id===k);
 const qs=thinker?r.qs.filter(q=>q.positions.some(p=>p.held_by===k)):matchingQuestions(r,k);
 const ps=s.positions.filter(p=>thinker?p.held_by===k:p.uses_concepts?.includes(k));
 const writers=uni(ps.map(p=>p.held_by));
 return `<section class="stop" style="--region:${r.ink}">
 <button class="stop-region" data-go="chart:${r.key}">${icon(r.mark,17)}${html(r.land)}</button>
 ${thinker?!ps.length?'<p>Context only. This profile has no argument recorded in this region.</p>':`<p>${html(words(ps[0]))}</p>`:`<p>${html(concept?.summary||C[k].summary)}</p>`}
 ${wrap(qs,q=>line('question:'+q.id,name(q.id),'',q.id===qid?'current':''))}
 ${thinker?`<button class="argument-from-map" data-go="person:${k}:@${r.i}">${icon('book',16)}${ps.length?'Read argument':'Read profile'}</button>`:
 writers.length?`<div class="trail-people">${wrap(writers,id=>`<button data-go="person:${id}:${ps.find(p=>p.held_by===id).id}">${portrait(id)}${html(name(id))}</button>`)}</div>`:''}
 ${full?`<div class="controls">${btn('archive:'+r.i,'Original readings')}${btn('chart:'+r.key,'Explore region')}</div>`:''}
 </section>`;
}
function picker(label,groups,value,key){
 return `<label class="select chart-select"><span>${html(label)}</span><select class="input" data-pick="${key}">${wrap(groups.filter(([,g])=>g.length),([group,g])=>`<optgroup label="${html(group)}">${wrap(g,([v,t])=>`<option value="${v}" ${value===v?'selected':''}>${html(t)}</option>`)}</optgroup>`)}</select>${icon('down',17)}</label>`;
}
const conceptNotes={
 substance:'What stays the same as things change? Ask it of a statue, then of a person.',
 becoming:'Follow the idea of becoming from the flow of events to the question of a lasting self.',
 dependent_origination:'If things arise only under certain conditions, does the person who changes depend on conditions too?',
 emptiness:'Consider what a lack of fixed essence means for change and for our attachment to a self.'
};
function tracePanel(state){
 const {layer,k,match}=state,isPerson=layer==='thinkers',ids=Object.keys(isPerson?F:C).sort(byName);
 const shared=across(layer),toOptions=ids=>ids.map(id=>[layer+'/'+short(id),name(id)]);
 const note=isPerson?chartStories[short(k)]||F[k].summary:conceptNotes[short(k)];
 return `${picker(isPerson?'Choose a thinker':'Choose a concept',[['Across regions',toOptions(shared)],['In one region',toOptions(ids.filter(x=>!shared.includes(x)))]],layer+'/'+short(k),layer)}
 <div class="spread trace-heading"><h2>${html(name(k))}</h2>${pin(k)}</div>
 ${note?`<p>${html(note)}</p>`:''}
 <button class="whole open-entry" data-go="${isPerson?'person':'concept'}:${k}">${icon(isPerson?'book':'idea',17)}${isPerson?'Open profile':'Explore related concepts'}</button>
 ${wrap(match,r=>stopContent(layer,k,r))}`;
}
const evidence={
 documented:['Documented','#f0cc83',''], report:['Later testimony','#f0cc83','8 4'],
 interpretation:['Interpretation','#a4d3bd','12 6'], inference:['Inferred','#bcbce3','10 6 2 6'],parallel:['Parallel','#aad7ef','2 8']
};
const description=e=>e.type==='parallel'?'Parallel · No contact assumed':html(e.label)+' · '+evidence[e.type][0];
const linePath=(r,k,e)=>'lineages/'+r.key+'/'+short(k)+(e?'/'+(e.e.id||e.idx):'');
function lineageChart({region:r,k,neighbors,relation,edges}){
 if(!k)return detailChart(r);
 const n=neighbors.length,h=710;
 let art=`<g stroke="#cfb374" fill="none" opacity=".24"><circle cx="500" cy="336" r="132"/><circle cx="500" cy="336" r="142" stroke-dasharray="3 10"/><ellipse cx="500" cy="336" rx="339" ry="245" stroke-dasharray="4 10"/></g>`;
 const node=(id,x,y,cl,go,aux)=>`<button class="star ${cl}" data-go="${go}" style="${pos(x,y,h)}" aria-label="${html(name(id))} · ${html(aux)}">${portrait(id)}<span>${html(name(id))}</span></button>`;
 let buttons=node(k,500,336,'primary','person:'+k+':@'+r.i,'Open profile');
 neighbors.forEach((id,j)=>{
  const a=2*Math.PI*j/n+(n%2?-Math.PI/2:Math.PI/n*(n===2?0:1));
  const x=500+340*Math.cos(a), y=336+243*Math.sin(a);
  const selected=peer(relation,k)===id, edge=selected?relation:edges.find(e=>peer(e,k)===id);
  const [,ink,dash]=evidence[edge.type];
  art+=`<path d="M500 336L${x} ${y}" stroke="${ink}" stroke-width="${selected?5:3}" opacity="${selected?1:.66}" fill="none" stroke-dasharray="${dash}" stroke-linecap="round"/>`;
  buttons+=node(id,x,y,selected?'lit':'','chart:'+linePath(r,k,edge),edge.label);
 });
 return frame(h,art,buttons,'star-chart');
}
function lineagePanel({region:r,k,edges,relation:e}){
 const regionsList=regions.map(a=>['lineages/'+a.key,a.land]);
 const filters=picker('Region',[['Regions',regionsList]],'lineages/'+r.key,'location');
 if(!e)return filters+'<p>No relationships have been charted here yet.</p>';
 const other=peer(e,k),common=e.type==='parallel'||e.label==='Opposition';
 const note=connectionText(e)||meanings[e.type];
 return `<div class="twin">${filters}${picker('Focus on',[['Thinkers',lineageIds(r.i).map(id=>[linePath(r,id),name(id)])]],linePath(r,k),'focus')}</div>
 <div class="category" style="--level:${evidence[e.type][1]}">${description(e)}</div>
 <h2>${html(name(e.a))} ${common?'&amp;':'and'} ${html(name(e.b))}</h2><p>${html(note)}</p>
 <div class="controls">${btn('pair:'+e.idx,'Arguments and sources')}${btn('chart:'+linePath(r,other,e),'Follow '+name(other))}</div>
 <h3>Connections to ${html(name(k))}</h3>
 ${wrap(edges,edge=>`<button class="edge-row" data-go="chart:${linePath(r,k,edge)}" aria-pressed="${edge===e}">${portrait(peer(edge,k))}<span>${html(name(peer(edge,k)))}<small>${description(edge)}</small></span>${edge===e?icon('check',16):''}</button>`)}
 <button class="whole archive-link" data-go="links:${r.i}">${icon('grid')}All relationships in this region</button>`;
}

paths.idea='M8 17h8m-7 4h6M8 16c0-3-3-3-3-8a7 7 0 1 1 14 0c0 5-3 5-3 8M12 2V0';
paths.people='M6 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M2 20v-2a7 5 0 0 1 14 0v2m0-16a3 3 0 0 1 0 6m2 4q4 1 4 6';
paths.tree='M9 5a3 3 0 1 0 6 0a3 3 0 1 0-6 0M2 19a3 3 0 1 0 6 0a3 3 0 1 0-6 0m14 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 8v4H5v4m7-4h7v4';
const layers={
 problems:['Problems','chart','Choose a region, or follow a thinker across two regions.'],
 concepts:['Concepts','idea','Choose an idea to see which questions and thinkers draw on it.'],
 thinkers:['Thinkers','people','Follow one thinker across the atlas. Lit regions show where they appear.'],
 lineages:['Lineages','tree','Select a portrait to examine the connection, then follow it to another thinker.']
};
function mapKey(s){
 if(s.layer==='lineages')return wrap(uni(s.edges.map(e=>e.type)),type=>{
  const [label,ink,dash]=evidence[type];
  return `<span><svg viewBox="0 0 36 8" width="36" height="8" aria-hidden="true"><path d="M1 4H35" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="${dash}"/></svg>${label}</span>`;
 });
 if(s.match)return `<span><i class="rings"></i>${countText(s.match.length,'linked region')}</span><span>${icon('book',17)}Select a lit region to read</span>`;
 const pinText=!s.region||s.region.i===topicIdx?`<span>${readingPin}Reading now</span>`:'';
 return pinText+'<span><i class="rings"></i>One contour per perspective</span>'+(s.region?'':`<span><i class="dotted"></i>Shared thinkers</span>`);
}
function mapPage(s){
 const {region,pass,plan,k,layer}=s;
 const intro=layer!=='problems'?layers[layer][2]:region?'Choose a question to compare its answers.':plan?'An uncharted shore marks a planned topic.':pass?'Follow a thinker from one problem to the next.':layers.problems[2];
 const panel=s.match?tracePanel(s):layer==='lineages'?lineagePanel(s):region?regionPanel(region):plan?planPanel(plan):pass?passPanel(pass,k):overviewPanel();
 const global=layer==='problems'&&!region&&!pass&&!plan;
 return `<section class="wrap map-page" aria-labelledby="chart-title">
 <div class="map-heading"><div><h1 id="chart-title">Map of <em>questions</em></h1><p>${intro}</p></div>
 <button class="btn return-reading" title="${html(Q[qid].label)}" data-go="question:${qid}">${icon('book',18)}<span>Resume reading</span></button></div>
 <div class="map-toolbar"><div class="layers" role="group" aria-label="Map layers">${wrap(layerKeys,v=>`<button aria-pressed="${layer===v}" data-go="chart:${v==='problems'?'all':v==='lineages'&&region&&layer==='problems'?v+'/'+region.key:v}">${icon(layers[v][1],18)}${layers[v][0]}</button>`)}</div>
 ${global&&uncharted.length?`<button class="toggle-shores" aria-pressed="${s.showPlans}" data-go="chart:${s.showPlans?'charted':'all'}"><i></i>Uncharted shores</button>`:''}
 ${layer==='problems'&&!global?overviewControl:''}</div>
 <div class="map-sheet"><div class="map-left">
 <div class="chart" role="group" aria-label="Philosopher Lake · ${layers[layer][0]}">${drawChart(s)}</div>
 <div class="map-key">${mapKey(s)}</div></div>
 <aside class="atlas-panel" aria-label="Map details">${panel.replace(overviewControl,'')}</aside>
 </div></section>`;
}
let pendingFocus=null;
function afterNavigation(){
 const restore=pendingFocus;pendingFocus=null;
 const el=restore?.picker?document.querySelector('[data-pick="'+restore.picker+'"]'):restore?.action?Array.from(document.querySelectorAll('[data-go]')).find(n=>n.dataset.go===restore.action):null;
 if(restore?.stay){
  const top=$('.map-toolbar')?.getBoundingClientRect().top;
  if(!restore.picker&&top<50)window.scrollTo(0,0);
  (el||$('#main')).focus({preventScroll:true});
 }else{
  window.scrollTo(0,0);$('#main').focus({preventScroll:true});
 }
}
function goChart(page='all',pickerId){
 const stay=chartState().active&&!dlg.open;
 closePane();
 const hash='map'+(page==='all'?'':'/'+page)+(qid===first?'':'?from='+qid);
 if(location.hash.slice(1)===hash)return;
 pendingFocus={stay,picker:pickerId,action:'chart:'+page};
 location.hash=hash;
}
document.addEventListener('change',event=>{
 const n=event.target;
 if(n.dataset?.pick)goChart(n.value,n.dataset.pick);
});
function markOnChart(node){
 const map=$('.chart-frame');if(!map)return;
 const action=node?.closest?.('.atlas-panel [data-go], .chart-frame button')?.dataset.go;
 for(const mark of map.querySelectorAll('button')){
   const hot=mark.dataset.go===action;
   if(hot!==mark.classList.contains('traced'))mark.classList.toggle('traced',hot);
   if(mark.dataset.isle)map.querySelector('#isle-'+mark.dataset.isle)?.classList.toggle('bright',hot);
 }
}
for(const kind of ['pointerover','focusin'])document.addEventListener(kind,event=>markOnChart(event.target));
for(const kind of ['pointerout','focusout'])document.addEventListener(kind,event=>markOnChart(event.relatedTarget));
render();
