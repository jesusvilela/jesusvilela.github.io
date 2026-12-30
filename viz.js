'use strict';
(() => {
  const $ = sel => document.querySelector(sel)
  const views = {
    atlas:['Fields of inquiry','Choose a question to read the result, its limits and the original source.'],
    manifold:['Shared ideas','Follow a thread across disciplines. These are conceptual connections, not logical dependencies.'],
    chronicle:['The work in time','Selected commits, including revisions. Dates refer to the public record in UTC.'],
    evidence:['What can we check?','Grouped by the principal kind of evidence. A checked proof still depends on what the statement says.']
  }
  const areas=['Mathematics','Geometric AI','Verification','Languages & systems']
  const kinds=['Formal results','Tests & certificates','Experiments & data','Manuscripts & prototypes']
  const threads={
    Frames:'What survives a change of coordinates?',
    Witnesses:'Can a small object certify a larger claim?',
    Bounds:'Where exactly does the argument stop?',
    Compression:'What disappears when we aggregate?',
    Controls:'Which comparison could change our conclusion?',
    Transport:'What must travel between two local descriptions?',
    Semantics:'When do two expressions mean the same thing?',
    Provenance:'Can we reconstruct how a claim came to be?'
  }
  let live=[], mode='atlas', thread='Frames', checking=true, partial=false
  const dialog=$('dialog'), search=$('input[type=search]'), output=$('#results')
  const num=n=>String(n+1).padStart(2,'0')
  const source=x=>x.url.split('/').slice(0,5).join('/')
  const title=x=>x.name+(x.fork?' <small>Fork</small>':'')
  const link=(href,label)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`
  // Only local editorial strings enter templates. No API content or query text is interpolated.
  function row(x,extra=''){
    return `<button class="row" data-study="${x.id}"><span><strong>${title(x)}</strong><span>${extra||x.q}</span></span><b>↗</b></button>`
  }
  function plate(i){
    let paths=''
    for(let n=0;n<27;n++){
      const a=n*2.7
      if(i===0)paths+=`<rect x="28" y="12" width="72" height="72" transform="rotate(${a} 64 48)"/>`
      if(i===1)paths+=`<ellipse cx="64" cy="48" rx="46" ry="18" transform="rotate(${a*2.5} 64 48)"/>`
      if(i===2)paths+=`<path d="M12 ${12+a} Q64 ${84-a} 116 ${12+a} L64 48Z"/>`
      if(i===3)paths+=`<path d="M6 ${12+a} C42 ${100-a} 82 ${a-4} 122 ${84-a}"/>`
    }
    return `<svg class="plate" viewBox="0 0 128 96" fill="none" stroke="currentColor" stroke-width=".58" aria-hidden="true">${paths}</svg>`
  }
  function grouped(list,evidence){
    return (evidence?kinds:areas).map((name,i)=>{
      const group=list.filter(x=>(evidence?x.kind:x.area)===i)
      if(!group.length)return ''
      return `<section class="field tone${i}"><div class="fieldTitle">${plate(i)}<div><div class="label">${num(i)} / ${group.length} studies</div><h3>${name}</h3></div></div>
        <div>${group.map(x=>row(x,evidence?x.evidence+' · '+x.description:'')).join('')}</div></section>`
    }).join('')
  }
  function map(list){
    const tags=Object.keys(threads).filter(t=>list.some(x=>x.tags.includes(t)))
    if(!tags.includes(thread))thread=tags[0]
    const group=list.filter(x=>x.tags.includes(thread))
    const nodes=tags.map((t,i)=>{
      const a=2*Math.PI*i/tags.length-.5*Math.PI
      return {t,x:50+36*Math.cos(a),y:50+38*Math.sin(a)}
    })
    const edges=nodes.map(n=>`<path d="M50 50 Q${n.x} 50 ${n.x} ${n.y}" stroke="${thread===n.t?'#ffc597':'#867765'}"/>`).join('')
    return `<section class="network"><div class="wheel"><svg viewBox="0 0 100 100" fill="none" stroke-width=".3" aria-hidden="true"><circle cx="50" cy="50" r="37" stroke="#766551"/>${edges}<circle cx="50" cy="50" r="2" fill="#ffce96"/></svg>
    ${nodes.map(n=>`<button data-thread="${n.t}" style="left:${n.x}%;top:${n.y}%" aria-pressed="${thread===n.t}">${n.t}</button>`).join('')}</div>
    <div><h3>${threads[thread]}</h3>${group.map(x=>row(x,'Also in '+x.tags.find(t=>t!==thread))).join('')}</div></section>`
  }
  function timeline(list){
    return list.flatMap(x=>x.events.map(([date,event,sha])=>({x,date,event,sha})))
      .sort((a,b)=>b.date.localeCompare(a.date)).map(({x,date,event,sha})=>
        `<div class="event"><time>${date}</time>${row(x,event)}${link(source(x)+'/commit/'+sha,'Commit')}</div>`).join('')
  }
  function render(){
    const query=search.value.trim().toLowerCase()
    const list=live.filter(x=>[x.name,x.description,x.q,x.evidence,...x.tags,areas[x.area],kinds[x.kind],...x.events.flat()].join(' ').toLowerCase().includes(query))
    $('#heading').textContent=views[mode][0]
    $('#guide').textContent=views[mode][1]
    $('#number').textContent=num(Object.keys(views).indexOf(mode))+' / '+mode
    document.querySelectorAll('#views a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+mode?'page':'false'))
    $('#status').innerHTML=checking?'Checking public sources…':(partial?'Some sources could not be verified and are hidden. <button id="retry">Retry</button> &nbsp; ':'')+
      (list.length?list.length+' public '+(list.length===1?'study':'studies'):query?'No matches. <button id="clear">Clear search</button>':'No verified records available.')
    output.innerHTML=!list.length?'':mode==='manifold'?map(list):mode==='chronicle'?timeline(list):grouped(list,mode==='evidence')
  }
  function openStudy(x){
    dialog.querySelector('article').innerHTML=`<div class="label">${areas[x.area]} / ${x.fork?'Fork':'Study'}</div>
    <h2 id="title">${x.name}</h2><h3>${x.q}</h3><p>${x.description}</p>
    <div class="label">${x.evidence}</div><p>${link(x.url,'Inspect source')}</p>
    ${x===studies[0]?'<p>'+link(source(x)+'/actions/runs/52519706889','Phase 516 Lean check')+' · '+link(source(x)+'/blob/'+x.events[0][2]+'/RESEARCH_NOW.md','Research notes')+'</p>':''}
    <hr><p>Follow a connection</p>${x.tags.map(t=>`<button data-follow="${t}">${t} →</button>`).join(' ')}`
    dialog.showModal();dialog.scrollTop=0
  }
  function route(){
    const key=location.hash.slice(1)
    if(Object.hasOwn(views,key)){
      mode=key;render();$('#work').scrollIntoView()
    }
  }
  window.addEventListener('hashchange',route)
  search.oninput=render
  document.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(!button)return
    const {study,thread:t,follow}=button.dataset
    if(study){const x=live.find(x=>x.id===+study);if(x)openStudy(x)}
    if(t){thread=t;render();$(`[data-thread="${t}"]`).focus({preventScroll:true})}
    if(follow){
      dialog.close();thread=follow;search.value=''
      if(location.hash==='#manifold')route()
      else location.hash='manifold'
    }
    if(button.id==='retry')refresh()
    if(button.id==='clear'){search.value='';render();search.focus()}
  })
  async function allowed(owner,path){
    const response=await fetch('https://api.github.com/'+path+'/repos?type=public&per_page=100',
      {credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)})
    if(!response.ok)throw Error()
    const rows=await response.json()
    if(!Array.isArray(rows))throw Error()
    return studies.filter(x=>rows.some(r=>r?.visibility==='public' && r.private===false &&
      r.archived===false && r.owner?.login===owner && r.id===x.id &&
      r.full_name===source(x).slice(19) && r.html_url===source(x)))
  }
  let checked=0
  async function refresh(){
    checked=Date.now();live=[];checking=true;dialog.close();dialog.querySelector('article').replaceChildren();render()
    const sources=await Promise.allSettled([allowed('jesusvilela','users/jesusvilela'),allowed('Dojo-1','orgs/Dojo-1')])
    partial=sources.some(s=>s.status==='rejected')
    live=sources.flatMap(s=>s.value||[])
    checking=false;render()
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden && Date.now()-checked>300000)refresh()})
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
  setInterval(()=>{if(!document.hidden && Date.now()-checked>=300000)refresh()},300000)
  route();refresh()
})()
