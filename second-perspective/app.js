const main=document.querySelector('main')
const modal=document.querySelector('dialog')
const warning=document.querySelector('#warning')
modal.addEventListener('close',()=>{if(!modal.open)modal.replaceChildren()})
const key='second-perspective-v02'
const blank=()=>({version:2,id:1,answers:{},done:false})
const empty=()=>({choices:[],text:'',hidden:false})
const escapeHTML=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const icon=name=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">'+icons[name]+'</svg>'
const button=(action,label,style='')=>`<button class="${style}" data-action="${action}">${label}</button>`
const title=i=>'第'+'一二三四五六'[i]+'章　'+chapters[i]
const brand=action=>`<header><div class="brand"><img src="logo.svg" alt=""><div>人生第二视角<small>SECOND PERSPECTIVE</small></div></div>${action}</header>`
function orbit(done=false){
 const rings=Array.from({length:37},(_,i)=>`<ellipse rx="145" ry="73" style="--angle:${(i-18)*3.5}deg"/>`).join('')
 const label=done?'重播探索完成动画':'轻触或左右滑动，变换视角'
 return `<button class="orbit" type="button" aria-label="${label}"><svg aria-hidden="true" viewBox="-153 -133 306 266"><g fill="none" stroke="#628F7B" stroke-width=".78" opacity=".78">${rings}</g>${done?'<circle r="47" fill="#193C34"/><path d="M-21 0l14 14 29-31" stroke="white" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>':'<circle r="18" fill="#C6A772"/>'}</svg></button>`
}
let state=blank(),editing=false,draft,activeChapter=-1,mode='home'
function warn(){
 warning.hidden=false
 warning.textContent='本地保存不可用或记录异常。请在本页完成并复制档案，刷新或关闭后进度可能丢失。'
}
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(saved){
  if(saved.version!==2||!questions[saved.id-1]||!Number.isInteger(saved.id)||typeof saved.done!=='boolean'||!saved.answers||Array.isArray(saved.answers)||typeof saved.answers!=='object')throw Error()
  for(const [id,a] of Object.entries(saved.answers)){
   const q=questions[id-1]
   if(!q||!Array.isArray(a.choices)||!a.choices.every(v=>q.options.includes(v))||typeof a.text!=='string'||typeof a.hidden!=='boolean')throw Error()
  }
  state=saved
 }
}catch{warn()}
function save(){
 try{
  state.saved=Date.now()
  localStorage.setItem(key,JSON.stringify(state))
  warning.hidden=true
 }catch{warn()}
}
const visible=()=>visibleQuestions(state.answers)
function answer(q){
 const a=state.answers[q.id]
 if(!a)return ''
 if(!q.options.length)return a.text.trim()?a.text:''
 return a.choices.map(v=>v==='其他'&&a.text.trim()?'其他（'+a.text+'）':v).join('、')
}
const count=qs=>qs.filter(answer).length
function stats(){
 const qs=visible(),answered=count(qs)
 return {answered,skipped:qs.length-answered}
}
function home(){
 const resume=state.saved||Object.keys(state.answers).length
 const values=[['ScanEye','发现优势','认识被忽略的','能力与潜力'],['Compass','看清现状','理解当前处境','与核心限制'],['Route','探索可能','寻找适合您','的人生方向']]
 return brand(button('privacy',icon('ShieldCheck')+'隐私说明'))+
 (resume?`<section class="resume">${state.done?'您已完成一次探索。':'您还有一次未完成的探索。'}<div>${button('start',state.done?'查看探索档案':'继续上次探索','primary')}${button('restart','重新开始')}</div></section>`:'')+
 `<div class="intro"><h1>换一个视角，<br>重新认识自己。</h1><p>发现被忽略的能力、尚未利用的资源，以及您可能从未考虑过的人生方向。</p></div>
 ${orbit()}<section class="values">${values.map(([name,label,line,last])=>`<div>${icon(name)}<b>${label}</b><span>${line}<br>${last}</span></div>`).join('')}</section>
 <article><h3>${icon('Lightbulb')}探索前的小提醒</h3><p>这里没有标准答案。您的回答越真实、具体，越有助于我们深入了解您的实际处境，为您提供更有针对性的分析与建议。</p><p>涉及个人隐私或您暂时不愿回答的问题，均可选择跳过。</p></article>
 <p class="info">作答后将形成您的探索档案。您可自行发送给解读顾问，获取个性化解读。</p>
 ${button('start',resume?(state.done?'查看探索档案':'继续上次探索'):'开启我的第二视角　→','primary')}
 <footer>6个探索维度 · 自主作答 · 支持跳过<br>${icon('LockKeyhole')}由您决定分享哪些个人信息。</footer>`
}
function current(){return questions[state.id-1]}
function question(){
 const q=current(),qs=visible(),n=qs.indexOf(q)+1
 const options=q.options.map((v,i)=>{
  const on=draft.choices.includes(v)
  return `<button class="option ${q.multi?'multi':''}" aria-pressed="${on}" data-action="choose" data-index="${i}"><i>${on?icon('Check'):''}</i>${v}</button>`
 }).join('')
 const open=!q.options.length,extra=draft.choices.includes('其他')
 const field=open||extra?`<textarea aria-label="您的回答" rows="${open?7:2}" placeholder="${open?'写下您的想法…':'其他（选填）'}">${escapeHTML(draft.text)}</textarea>${open?'<p class="hint">尽量结合真实经历、具体事件或实际感受作答。</p>':''}`:''
 const privacy=editing?`<label><input type="checkbox" ${draft.hidden?'checked':''}>不分享此回答</label>${button('erase','清除此回答')}`:''
 return brand(editing?button('cancel','取消编辑'):button('pause',icon('Pause')+'暂停并保存'))+
 `<div class="chapter"><b>${title(q.chapter)}</b><span>${n} / ${qs.length}</span></div><div class="line"><div style="width:${100*n/qs.length}%"></div></div>
 <div class="kind"><span>${open?'开放题':q.multi?'多选题':'单选题'}</span>${open?'选填':q.multi?'可多选':'请选择一项'}</div>
 <h2>${q.title}</h2>${q.hint?'<p>'+q.hint+'</p>':''}<div class="options">${options}</div>${field}${privacy}
 <nav>${editing?button('cancel','返回','outline')+button('apply','保存修改','primary'):button('prev','← 上一题','outline')+button('skip','跳过')+button('next',n===qs.length?'完成探索':'下一题 →','primary')}</nav>`
}
const copyButton=()=>button('copy',icon('Copy')+'复制我的探索档案','primary')
function complete(){
 const {answered,skipped}=stats()
 return brand(button('restart','重新探索'))+`<div class="finish">${orbit(true)}<h1>探索完成</h1><p>认识自己，是改变的开始。<br>感谢您认真完成这次自我探索。</p></div>
 <section class="stats">您的探索档案<div>${[[chapters.length,'探索维度'],[answered,'已回答'],[skipped,'已跳过']].map(([n,label])=>'<span><strong>'+n+'</strong>'+label+'</span>').join('')}</div></section>
 <h3>您的专属解读将围绕</h3><ul>${['个人优势与潜在资源','当前处境与核心障碍','职业与人生的其他可能性','适合您的下一步行动建议'].map(s=>'<li>'+icon('Check')+s+'</li>').join('')}</ul>
 <p class="info">如需获得个性化解读，请将探索档案发送给您的解读顾问。</p>
 ${copyButton()}${button('review','查看或修改我的回答','outline')}
 <p class="fine">${icon('ShieldCheck')}${warning.hidden?'您的回答仅保存在当前浏览器中，不会自动上传或发送。':'当前进度可能无法保存。您的回答不会自动上传或发送。'}是否分享以及分享哪些信息，完全由您决定。</p>${button('clear',icon('Trash2')+'清除本地记录','clear')}`
}
function review(){
 const {answered,skipped}=stats()
 return `<div class="heading">${button('done',icon('ChevronLeft')+'返回')}<h2>您的探索档案</h2></div><p class="summary">已回答 ${answered} 题　·　已跳过 ${skipped} 题</p>`+
 chapters.map((name,i)=>{
 const group=visible().filter(q=>q.chapter===i)
 return `<details ${activeChapter===i?'open':''}><summary><em>0${i+1}</em>${name}<small>${count(group)} / ${group.length}</small>${icon('ChevronDown')}</summary>${group.map(q=>`<button class="row" data-action="edit" data-index="${q.id}"><small>Q${q.id}</small><div>${q.title}<p>${escapeHTML(answer(q)||'已跳过')}</p>${state.answers[q.id]?.hidden?'不分享此回答':''}</div>${icon('PencilLine')}</button>`).join('')}</details>`
 }).join('')+`<nav>${button('done','← 返回','outline')}${copyButton()}</nav>`
}
function archive(){
 const {answered,skipped}=stats()
 const parts=['人生第二视角｜个人探索档案\nSECOND PERSPECTIVE',`探索维度：${chapters.length}个\n已回答：${answered}题\n已跳过：${skipped}题`]
 chapters.forEach((_,i)=>{
 const group=visible().filter(q=>q.chapter===i&&!state.answers[q.id]?.hidden)
 if(group.length)parts.push(title(i).replace('　','｜'),...group.map(q=>'Q'+q.id+'：'+q.title+'\n回答：'+(answer(q)||'已跳过')))
 })
 return [...parts,'探索档案结束'].join('\n\n')
}
function show(page,keep=false){
 const celebrate=page==='complete' && mode==='question'
 mode=page
 main.className=page
 main.innerHTML=({home,question,complete,review})[page]()
 const graphic=main.querySelector('.orbit')
 if(graphic)bindOrbit(graphic,celebrate)
 const field=main.querySelector('textarea')
 if(field)resize(field)
 if(!keep)window.scrollTo(0,0)
}
function popup(content){
 modal.innerHTML=content
 modal.showModal()
}
function confirmAction(message,action,label){
 popup('<h3>'+message+'</h3>'+button(action,label,'primary')+button('close','取消','clear'))
}
async function copy(){
 const text=archive()
 try{await navigator.clipboard.writeText(text)}
 catch{
 popup('<h3>请长按下方文本，选择全选并复制</h3><textarea readonly rows="10" aria-label="探索档案">'+escapeHTML(text)+'</textarea>'+button('close','返回','primary'))
 modal.querySelector('textarea').select()
 return
 }
 popup(`<div class="success"><span>${icon('Check')}</span><h2>探索档案已复制</h2><p>您可以将档案粘贴至微信或其他聊天工具，发送给您的解读顾问，开启专属的人生第二视角解读。</p>${button('done','完成','primary')}<small>请确认档案已妥善保存或发送，再关闭页面。</small></div>`)
}
function commit(){
 state.answers[state.id]=draft
 if(state.answers[16]?.choices.includes('暂时没有'))delete state.answers[17]
 save()
}
function enter(id){
 state.id=id
 draft=JSON.parse(JSON.stringify(state.answers[id]||empty()))
 if(!editing)save()
 show('question')
}
function resize(field){
 field.style.height='auto'
 field.style.height=field.scrollHeight+4+'px'
}
main.oninput=e=>{
 if(e.target.tagName==='TEXTAREA'){
 draft.text=e.target.value
 resize(e.target)
 if(!editing)commit()
 }else if(e.target.type==='checkbox')draft.hidden=e.target.checked
}
function choose(index){
 const q=current(),v=q.options[index]
 if(!q.multi)draft.choices=[v]
 else if(draft.choices.includes(v))draft.choices=draft.choices.filter(x=>x!==v)
 else if(v===q.multi)draft.choices=[v]
 else draft.choices=[...draft.choices.filter(x=>x!==q.multi),v]
 if(!draft.choices.includes('其他'))draft.text=''
 if(!editing)commit()
 show('question',true)
 main.querySelectorAll('.option')[index].focus({preventScroll:true})
 if(v==='其他')main.querySelector('textarea')?.scrollIntoView({block:'nearest'})
}
function advance(){
 commit()
 const qs=visible(),next=qs[qs.indexOf(current())+1]
 if(next)return enter(next.id)
 state.done=true
 save()
 show('complete')
}
document.onclick=e=>{
 const target=e.target.closest('[data-action]')
 if(!target)return
 const index=Number(target.dataset.index)
 if(modal.open)modal.close()
 switch(target.dataset.action){
 case 'privacy':return popup(`<h2>隐私说明</h2><p>回答和进度仅保存在当前浏览器中，不会自动上传、发送或跨设备同步。同一浏览器的其他使用者可能看到记录。共享设备上请在完成后清除本地记录。</p><p>您可跳过、修改或排除回答，自行决定是否将档案发送给解读顾问。顾问可能借助 AI 分析并人工审核，提供服务前需说明工具、处理方式、保存期限及删除方法，并取得您的同意。公开案例需另行授权并匿名处理。</p>${button('close','知道了','primary')}${state.saved?button('clear','清除本地记录','clear'):''}`)
 case 'start':return state.done?show('complete'):enter(state.id)
 case 'pause':commit();return show('home')
 case 'choose':return choose(index)
 case 'prev':{
 const qs=visible(),prev=qs[qs.indexOf(current())-1]
 return prev?enter(prev.id):show('home')
 }
 case 'skip':if(answer(current()))return confirmAction('跳过将清除此题的回答，确定跳过吗？','discard','确认跳过')
 case 'discard':draft=empty();return advance()
 case 'next':return advance()
 case 'review':activeChapter=-1;return show('review')
 case 'edit':editing=true;activeChapter=questions[index-1].chapter;return enter(index)
 case 'erase':draft=empty();return show('question')
 case 'apply':commit()
 case 'cancel':editing=false;show('review');return main.querySelector('[data-index="'+state.id+'"]')?.scrollIntoView({block:'center'})
 case 'done':return show('complete')
 case 'copy':return copy()
 case 'restart':return confirmAction('重新开始将清除本设备中之前保存的探索记录，且无法恢复。您确定要重新开始吗？','reset','重新开始')
 case 'clear':return confirmAction('清除后将无法恢复，确定清除本地记录吗？','remove','确认清除')
 case 'reset':
 case 'remove':
 try{localStorage.removeItem(key);warning.hidden=true}catch{warn();return popup('<p>无法清除本地记录，请检查浏览器设置。</p>'+button('close','返回'))}
 state=blank();draft=null;editing=false
 return target.dataset.action==='reset'?enter(1):show('home')
 }
}
show('home')

function bindOrbit(graphic,celebrate){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const replay=()=>{
  graphic.classList.remove('playing')
  void graphic.offsetWidth
  graphic.classList.add('playing')
 }
 graphic.onclick=replay
 if(celebrate)replay()
 if(mode!=='home')return
 let startX=0,dragging=false
 graphic.onpointerdown=event=>{
  if(!event.isPrimary||event.button!==0||reduced.matches)return
  startX=event.clientX
  dragging=false
  graphic.setPointerCapture(event.pointerId)
 }
 graphic.onpointermove=event=>{
  if(!graphic.hasPointerCapture(event.pointerId)||reduced.matches)return
  const distance=event.clientX-startX
  if(Math.abs(distance)<5&&!dragging)return
  dragging=true
  graphic.classList.remove('playing')
  graphic.classList.add('dragging')
  const fraction=Math.max(-1,Math.min(1,2*distance/graphic.clientWidth))
  graphic.style.setProperty('--turn',fraction*36+'deg')
  graphic.style.setProperty('--spread',1-Math.abs(fraction)*.42)
 }
 graphic.onlostpointercapture=()=>{
  graphic.classList.remove('dragging')
  graphic.style.removeProperty('--turn')
  graphic.style.removeProperty('--spread')
 }
 graphic.onclick=event=>{
  if(!dragging||event.detail===0)replay()
  dragging=false
 }
}
