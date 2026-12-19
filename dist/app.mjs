import {instrumentSound} from './sound.mjs'
import {gauges,setTurns} from './face.mjs'
import {loadMap,projectionMatrix} from './map.mjs'
import {stations,firstStation,stationView,projectStations,paintStations,pickStation} from './stations.mjs'
import {mechanism,setStop,setDescent,westward,moveMotor,indication,displayed} from './landing.mjs'
import {adjust} from './shadow.mjs'
import {scenarios,alignment} from './scenarios.mjs'
import {showShadow} from './dial.mjs'
import {advance,frame,rad,position,physical,align,ready,wrap,daily} from './orbit.mjs'
const $=id=>document.getElementById(id)
const ctx=$('overlay').getContext?.('2d')
let drawMap, mapped=false, detail=false, focusSite=null, marks=[]
const point=(l,b)=>[Math.cos(l*rad)*Math.cos(b*rad),Math.sin(l*rad)*Math.cos(b*rad),Math.sin(b*rad)]
const curves=[],labels=[]
for(let l=0;l<360;l+=15){
 curves.push([l===0,Array.from({length:181},(_,j)=>point(l,j-90))])
 for(let b=-60;b<=60;b+=30)labels.push([point(l,b+2.5),l+'°'])
}
for(let b=-80;b<=80;b+=10)curves.push([b===0,Array.from({length:361},(_,j)=>point(j,b))])
function globe(actual){
 if(!ctx)return
 const c=ctx,transform=focusSite?stationView(focusSite):frame(actual)
 const zoom=detail?Number($('zoom').value):1
 c.setTransform(1,0,0,1,0,0)
 c.clearRect(0,0,960,960)
 c.setTransform(1,0,0,1,480,480)
 const wash=(x,y,r,colors)=>{
   const g=c.createRadialGradient(x,y,0,0,0,r)
   colors.forEach(([t,v])=>g.addColorStop(t,v))
   c.fillStyle=g;c.fillRect(-480,-480,960,960)
 }
 marks=[]
 if(mapped||focusSite){
   drawMap(projectionMatrix(transform),zoom,detail)
   marks=projectStations(transform,zoom)
   paintStations(c,marks)
   wash(-130,-200,490,[[0,'#fff8db12'],[.58,'#38200005'],[1,'#1c160c60']])
 }else{
   c.save()
   c.scale(zoom,zoom)
   wash(-150,-210,490,[[0,'#428fa2'],[.55,'#20647c'],[1,'#0b2f47']])
   for(const [major,points] of curves){
     c.beginPath()
     let visible=false
     for(const v of points){
       const [d,x,y]=transform(v)
       if(d>=0)c[visible?'lineTo':'moveTo'](x*480,-y*480)
       visible=d>=0
     }
     c.strokeStyle=major?'#ffe1a6':'#abdfdfb0'
     c.lineWidth=major?4:1.8;c.stroke()
   }
   c.fillStyle='#e6f5ec';c.font='19px monospace';c.textAlign='center';c.textBaseline='middle'
   for(const [v,t] of labels){
     const [d,x,y]=transform(v)
     if(d<.25)continue
     const [,dx,dy]=transform([-v[1],v[0],0])
     c.save();c.translate(480*x,-480*y);c.rotate(Math.atan2(-dy,dx));c.scale(Math.sqrt(d),Math.sqrt(d));c.fillText(t,0,0);c.restore()
   }
   c.restore()
 }
 wash(0,0,480,[[0,'#00112300'],[.68,'#00112300'],[.94,'#020e2066'],[1,'#010811f5']])
 wash(-210,-300,475,[[0,'#e3ffff25'],[.28,'#ffffff08'],[.6,'#ffffff00']])
 if(focusSite)return
 if(mapped&&!detail){
   c.beginPath()
   let active=false
   for(let i=0;i<=720;i++){
     const [d,x,y]=transform(point(i*.5,0))
     if(d>0)c[active?'lineTo':'moveTo'](480*x,-480*y)
     active=d>0
   }
   c.strokeStyle='#2e2b24cb';c.lineWidth=12;c.stroke()
   const silver=c.createLinearGradient(-400,0,400,0)
   for(const [p,v] of [[0,'#685e53'],[.38,'#e4d8c0'],[.6,'#a09686'],[.9,'#5d574d']])silver.addColorStop(p,v)
   c.strokeStyle=silver;c.lineWidth=8;c.stroke()
 }
 c.beginPath()
 for(let i=0;i<4;i++){
   c.moveTo(0,0);c.lineTo(137,0)
   c.moveTo(442,0);c.lineTo(480,0)
   c.rotate(Math.PI/2)
 }
 c.moveTo(120,0);c.arc(0,0,120,0,Math.PI*2)
 c.strokeStyle=mapped?'#221e19e0':'#ff934c';c.lineWidth=3.3;c.stroke()
}
let motor=mechanism()
let drive=true,drill=false,completed=false
let state,history,origin,running=false,speed=60,last=performance.now(),fraction=0
const audio=instrumentSound()
const sound=$('sound')
sound.onclick=async()=>{
 if(sound.disabled)return
 let enabled=false
 if(sound.getAttribute('aria-pressed')==='true')audio.disable()
 else{
   sound.disabled=true
   enabled=await audio.enable()
   sound.disabled=false
   if(!enabled){
     $('feedback').textContent='Audio unavailable. Check browser sound permissions.'
     clearTimeout(feedbackTimer)
     feedbackTimer=setTimeout(()=>{$('feedback').textContent=''},3600)
     return
   }
 }
 sound.setAttribute('aria-pressed',enabled)
 sound.title=enabled?'Mute mechanism (M)':'Enable mechanism sound (M)'
 audio.motion(running&&drive,motor)
}
$('volume').oninput=()=>{
 const volume=Number($('volume').value)
 $('level').textContent=volume+'%'
 audio.setVolume(volume)
}
function reset(initial={}){
 $('mission').hidden=true
 motor=mechanism()
 state={turnBias:0,entry:12.5,duration:35,u:0,offset:0,a:0,time:0,period:Math.round(100*Number($('period').value)),...initial}
 origin=0;history=[{...state}];fraction=0;last=performance.now();render()
}
const latitude=lat=>Math.abs(lat).toFixed(2)+'° '+(Math.abs(lat)<.005?'':lat<0?'S':'N')
const longitude=lon=>(Number(lon.toFixed(2))%360).toFixed(2)+'° E'
function coordinates(view){
 const {lat,lon}=position(physical(view))
 return latitude(lat)+'  '+longitude(lon)
}
function render(){
 const shown=displayed(state,motor)
 const actual=physical(shown)
 panel()
 const {lat,lon}=position(actual)
 gauges(state,lat,lon,motor)
 const angle=Number(wrap(actual.u).toFixed(2))%360
 $('angle').textContent=angle.toFixed(2)+'°'
 for(const [key,value] of [['orbit',angle],['daily',Number(lon.toFixed(2))%360]]){
   $(key).style.setProperty('--turn',(key==='orbit'?state.offset:state.a+360*state.time/daily)+'deg')
   $(key).setAttribute('aria-valuenow',value)
   $(key).setAttribute('aria-valuetext',value+(key==='daily'?' degrees east':' degrees'))
 }
 if(drill){
   const hint=completed?'Setup complete. At the original settings, the next ascending crossing is 21.74° E.':
     state.period!==9150?'Set the orbital period to 91.50 minutes.':
     Math.abs(wrap(angle+180)-180)>.005?'Turn Orbit to 0° for the ascending crossing.':
     !ready(state)?'Turn Daily until longitude reads 45.00° E.':
     'Aligned. Switch the drive to З (Earth) to begin tracking.'
   if($('hint').textContent!==hint)$('hint').textContent=hint
 }
 $('lat').textContent=latitude(lat)
 $('lon').textContent=longitude(lon)
 const t=Math.round(state.time)
 $('time').textContent=[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(v=>String(v).padStart(2,'0')).join(':')
 $('phase').textContent='Travel '+(state.u-origin).toFixed(1)+'°'
 $('seek').value=state.u-origin
 $('seek').setAttribute('aria-valuetext',$('phase').textContent+' at '+$('time').textContent)
 showShadow(shown)
 globe(actual)
}
function toggle(on){
 running=on;last=performance.now()
 audio.motion(running&&drive,motor)
 document.body.classList.toggle('paused',!on)
 panel()
}
function panel(){
 const phase=indication(motor)
 const engaged=phase!=='Earth'
 const mode=!drive?'off':motor.selected?'landing':'earth'
 const lit=drive && phase==='At stop'
 $('status').textContent=!drive?'Drive off':!running?'Paused':engaged?phase:'Tracking'
 document.body.classList.toggle('off',!drive)
 for(const name of ['Landing','Earth','Off']){
   const id=name.toLowerCase()
   $(id).setAttribute('aria-pressed',id===mode)
   $('tap'+name).setAttribute('aria-pressed',id===mode)
 }
 $('modeDial').setAttribute('aria-label','Mode switch · '+mode)
 $('modePointer').style.setProperty('background-position-x',mode==='landing'?'0%':mode==='earth'?'50%':'100%')
 $('tapLanding').disabled=$('landing').disabled=drill&&!completed
 $('play').disabled=!drive
 $('seek').disabled=!drive||engaged
 $('play').ariaLabel=running?'Pause':'Play'
 $('setting').textContent=motor.angle+'°'
 $('stop').style.setProperty('--turn',(motor.angle*1.5-135)+'deg')
 $('stop').setAttribute('aria-valuenow',motor.angle)
 $('stop').setAttribute('aria-valuetext',motor.angle+' degrees')
 for(const id of ['orbit','daily','entry','duration','stop','rev']){
   $(id).setAttribute('aria-disabled',engaged)
 }
 $('lamp').setAttribute('data-lit',lit)
 $('lamp').setAttribute('aria-label','Landing stop lamp '+(lit?'on':'off'))
 $('travel').textContent=engaged?(drive&&running?'Motor':'Held')+' '+motor.travel.toFixed(1)+'°':'Motor home'
 const duration=Math.floor(motor.descent/60)+'m '+String(motor.descent%60).padStart(2,'0')+'s'
 const modeLabel=lit?'Landing estimate':drive&&running?'In transit':'Motor held'
 $('notice').textContent=engaged
   ?modeLabel+' · '+duration+' descent · '+westward(motor).toFixed(2)+'° west'
   :'Drag knobs vertically · Click a number window to set it'
}
function branch(){
 history=history.filter(s=>s.u<state.u)
 history.push({...state})
}
function animate(now){
 if(running && drive){
   const elapsedMs=Math.max(0,now-last)
   const previous=motor.travel
   moveMotor(motor,elapsedMs/1000)
   fraction+=elapsedMs*speed
   const n=Math.floor((fraction+1e-7)/1000)
   if(n){
     fraction-=n*1000
     let left=n
     while(left>0){
       const next=origin+360
       const remaining=(next-state.u)*state.period*.6/360
       if(left+1e-8>=remaining){
         advance(state,remaining);state.u=next
         origin=next;history=[{...state}]
         left-=remaining
       }else {advance(state,left);break}
     }
   }
   audio.advance(state.time,n,speed,motor,previous!==motor.travel)
   if(n||previous!==motor.travel)render()
 }
 last=now;requestAnimationFrame(animate)
}
$('seek').oninput=()=>{
 toggle(false)
 const target=origin+Number($('seek').value)
 state={...history.findLast(s=>s.u<=target)}
 advance(state,(target-state.u)*state.period*.6/360)
 state.u=target;fraction=0
 $('period').value=(state.period/100).toFixed(2)
 render()
}
$('play').onclick=()=>{if(!running)branch();toggle(!running)}
function endDrill(){
 drill=completed=false
 $('card').hidden=true
}
$('reset').onclick=()=>{endDrill();drive=true;reset();toggle(false)}
$('exit').onclick=()=>{endDrill();toggle(false)}

function loadMission(mission,checkpoint=false){
 endDrill()
 drive=true
 $('period').value=(mission.period/100).toFixed(2)
 setSpeed(10)
 reset(alignment(mission))
 if(checkpoint)advance(state,mission.seconds)
 toggle(false)
 render()
 $('missionTitle').textContent=mission.title+' · '+mission.date
 $('missionCue').textContent=mission.cue
 const stamp=new Date(mission.seconds*1000).toISOString().slice(14,19)
 $('missionCheckpoint').textContent=checkpoint?'Restart exercise':'Reload at +'+stamp
 $('missionCheckpoint').onclick=()=>loadMission(mission,!checkpoint)
 $('mission').hidden=false
 $('play').focus()
}
$('missions').onclick=()=>{
 toggle(false)
 $('scenarios').showModal()
 $('scenarios').scrollTop=0
}
$('missionClose').onclick=()=>$('scenarios').close()
$('missionEnd').onclick=()=>{
 $('mission').hidden=true
 $('missions').focus()
}
for(const [key,mission] of Object.entries(scenarios)){
 $(key+'Title').textContent=mission.title
 $(key+'Date').textContent=mission.date
 $(key+'Record').textContent=mission.record
 $(key+'Exercise').textContent=mission.exercise
 $(key+'Source').textContent=mission.citation
 $(key+'Source').href=mission.source
 $(key).onclick=()=>{
   $('scenarios').close()
   loadMission(mission)
 }
}

$('exercise').onclick=()=>{
 drive=false;drill=true;completed=false
 $('card').hidden=false
 $('period').value='92.00'
 reset()
 state.offset=15;state.a=30
 branch();toggle(false);render()
}
function selectMode(mode){
 if(mode==='landing'&&drill&&!completed)return
 if(mode==='off'){
   if(drive)audio.selector()
   drive=false;toggle(false);return
 }
 if(!drive && drill && !completed){
   if(!ready(state)){
     $('hint').textContent='Check alignment. '+$('hint').textContent.replace(/^Check alignment. /,'')
     return
   }
   completed=true
 }
 if(!drive || motor.selected!==(mode==='landing'))audio.selector()
 motor.selected=mode==='landing'
 drive=true
 branch()
 toggle(true);render()
}
for(const name of ['Landing','Earth','Off']){
 const mode=name.toLowerCase()
 $('tap'+name).onclick=$(mode).onclick=()=>selectMode(mode)
}
const panelZoom=$('panelZoom')
panelZoom.onclick=()=>{
 const zoomed=panelZoom.getAttribute('aria-pressed')!=='true'
 panelZoom.setAttribute('aria-pressed',zoomed)
 const view=$('panelView')
 view.classList.toggle('magnified',zoomed)
 view.tabIndex=zoomed?0:-1
 view.scrollLeft=0
}
const manual=['orbit','daily','entry','duration','stop','rev']
const changes={}
for(const key of [...manual,'periodKnob']){
 const wheel=key==='entry'||key==='duration'
 const fine=wheel ? .1 : .01
 const increment=()=>key==='periodKnob'?Number($('step').value):key==='rev' ? .1 : 1
 const locked=()=>key!=='periodKnob'&&indication(motor)!=='Earth'
 const knob=$(key)
 let drag=null
 function move(value){
   toggle(false)
   if(locked()||!Number.isFinite(value))return
   if(key==='periodKnob'){setPeriod(Math.round(value*100));return}
   const before=knob.getAttribute('aria-valuenow')
   if(key==='rev')setTurns(state,value)
   else if(key==='stop')setStop(motor,value)
   else if(wheel)adjust(state,key,value)
   else align(state,key,Math.round(value*100)/100)
   branch();render()
   if(before!==knob.getAttribute('aria-valuenow'))audio.knob(key==='rev'||key==='stop')
 }
 changes[key]=move
 const value=()=>Number(knob.getAttribute('aria-valuenow'))
 knob.onpointerdown=e=>{
   if(e.button!==0||locked())return
   toggle(false);knob.setPointerCapture(e.pointerId)
   drag={y:e.clientY,start:value(),id:e.pointerId}
 }
 knob.onpointermove=e=>{
   if(drag?.id!==e.pointerId||locked())return
   const delta=Math.round((drag.y-e.clientY)/(key==='periodKnob'||key==='rev'?5:1))
   move(drag.start+delta*(e.shiftKey && (wheel||key==='orbit'||key==='daily')?fine:increment()))
   describe(knob)
 }
 knob.onlostpointercapture=()=>{drag=null}
 knob.onkeydown=e=>{
   if(locked())return
   const step={ArrowUp:1,ArrowRight:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key]
   if(!step && !['Home','End'].includes(e.key))return
   if(e.key==='End'){e.preventDefault();move(Number(knob.getAttribute('aria-valuemax'))-(key==='orbit'||key==='daily' ? .01 : 0));describe(knob);return}
   e.preventDefault()
   move(step?value()+step*(e.shiftKey && (wheel||key==='orbit'||key==='daily')?fine:increment()):0)
   describe(knob)
 }
}
function setPeriod(value){
 const next=Math.max(8685,Math.min(9685,value))
 if(next!==state.period)audio.knob(true)
 state.period=next
 $('period').value=(state.period/100).toFixed(2)
 branch();render()
}
$('period').onchange=e=>setPeriod(e.target.value?Math.round(e.target.value*100):state.period)
$('minus').onclick=()=>setPeriod(state.period-Number($('step').value)*100)
$('plus').onclick=()=>setPeriod(state.period+Number($('step').value)*100)
function setSpeed(rate){
 speed=rate
 for(const other of $('rates').children)other.setAttribute('aria-pressed',parseInt(other.textContent)===rate)
}
for(const b of $('rates').children)b.onclick=()=>setSpeed(parseInt(b.textContent))
$('openISS').onclick=async()=>{
 toggle(false)
 const dialog=$('iss')
 $('issClose').onclick=()=>dialog.close()
 dialog.showModal()
 try{
   const {openTracker}=await import('./iss-view.mjs')
   if(dialog.open)openTracker()
 }catch{
   $('issStatus').textContent='Tracker unavailable. Reload to try again.'
 }
}
$('guide').onclick=()=>{toggle(false);document.querySelector('dialog').showModal()}
$('close').onclick=()=>document.querySelector('dialog').close()
document.onvisibilitychange=()=>{
 last=performance.now()
 audio.visible(!document.hidden)
 audio.motion(running&&drive,motor)
}
if(ctx){
 const loupe=$('loupe')
 const redraw=()=>globe(physical(displayed(state,motor)))
 function layer(enabled){
   mapped=enabled
   $('map').hidden=!enabled
   $('layer').textContent=enabled?'Grid':'Map'
   $('layer').ariaLabel=enabled?'Show plain grid':'Show terrain map'
   redraw()
 }
 loadMap($('map')).then(draw=>{
   drawMap=draw
   $('layer').disabled=false
   $('stations').disabled=false
   $('layer').onclick=()=>layer(!mapped)
   layer(true)
 }).catch(error=>{
   console.warn('Map unavailable',error)
   $('layer').textContent='Grid only'
 })
 const lens=$('lens'),list=$('stationList')
 let instrumentZoom='1'
 function magnify(value){
   $('zoom').value=value
   $('factor').textContent=Number(value).toFixed(1)+'×'
 }
 function centerSite(site){
   if(!focusSite)magnify('2')
   focusSite=site
   $('map').hidden=false
   $('directory').hidden=false
   loupe.classList.add('catalog')
   loupe.setAttribute('aria-label','Tracking stations')
   $('coords').textContent=site.lat.toFixed(1)+'° N  /  '+Math.abs(site.lon).toFixed(1)+'° '+(site.lon<0?'W':'E')
   $('stationNote').textContent=site.id+' · '+site.name+' — '+(site.ship?'Tracking ship off '+site.region:site.region)
   for(const button of list.children)button.setAttribute('aria-pressed',Number(button.value)===site.id)
   redraw()
 }
 for(const site of stations){
   const button=document.createElement('button')
   button.value=site.id
   button.innerHTML='<b>'+site.id+'</b><span>'+site.name+'</span><small lang="ru">'+site.code+'</small>'
   button.setAttribute('aria-label',site.id+' '+site.name+', '+(site.ship?'tracking ship':'land station'))
   button.onclick=()=>centerSite(site)
   list.append(button)
 }
 function openGlobe(site){
   toggle(false)
   detail=true
   instrumentZoom=$('zoom').value
   lens.append($('sphere'))
   if(site)centerSite(site)
   else{
     $('coords').textContent=$('lat').textContent+'  /  '+$('lon').textContent
     redraw()
   }
   loupe.showModal()
   loupe.scrollTop=0
 }
 $('inspect').onclick=$('expand').onclick=()=>openGlobe(null)
 $('stations').onclick=()=>openGlobe(stations.find(s=>s.id===firstStation))
 function hit(event){
   const box=lens.getBoundingClientRect(),scale=960/box.width
   return pickStation(marks,(event.clientX-box.left)*scale-480,(event.clientY-box.top)*scale-480,16*scale)
 }
 lens.onpointermove=e=>{lens.style.cursor=hit(e)?'pointer':''}
 lens.onclick=e=>{
   const site=hit(e)
   if(site)centerSite(site)
 }
 $('zoom').oninput=()=>{
   magnify($('zoom').value)
   redraw()
 }
 $('dismiss').onclick=()=>loupe.close()
 loupe.onclose=()=>{
   if(focusSite)magnify(instrumentZoom)
   focusSite=null
   detail=false
   $('map').hidden=!mapped
   $('directory').hidden=true
   loupe.classList.remove('catalog')
   loupe.setAttribute('aria-label','Globe detail')
   $('inspect').append($('sphere'))
   redraw()
 }
}
const cycle=(id,choices,read,write)=>{
 const el=$(id)
 let gesture
 const change=delta=>write(choices[(choices.indexOf(read())+delta+3)%3])
 el.onpointerdown=e=>{
   if(e.button!==0)return
   gesture={x:e.clientX,index:choices.indexOf(read()),moved:false}
   el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
   if(!gesture||!el.hasPointerCapture(e.pointerId))return
   const dx=e.clientX-gesture.x
   if(Math.abs(dx)<7&&!gesture.moved)return
   gesture.moved=true
   const next=choices[Math.max(0,Math.min(2,gesture.index+Math.round(dx/Math.max(12,el.clientWidth*.28))))]
   if(next!==read())write(next)
 }
 el.onpointercancel=()=>{gesture=null}
 el.onclick=e=>{if(!gesture?.moved||!e.detail)change(1);gesture=null}
 el.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
     e.preventDefault();change(['ArrowRight','ArrowUp'].includes(e.key)?1:-1)
   }
 }
}
cycle('modeDial',['landing','earth','off'],()=>!drive?'off':motor.selected?'landing':'earth',selectMode)
cycle('place',['1','0.1','0.01'],()=>$('step').value,v=>{
 audio.knob(true)
 $('step').value=v;render();describe($('place'))
})
$('step').onchange=()=>{audio.knob(true);render()}
$('english').onclick=()=>{
 const enabled=$('english').getAttribute('aria-pressed')!=='true'
 $('english').setAttribute('aria-pressed',String(enabled))
 $('unit').classList.toggle('translated',enabled)
}
// Both rows use the same instant, even while the motor is between stops.
function forecast(){
 $('presentFix').textContent=coordinates(state)
 $('landingFix').textContent=coordinates(displayed(state,motor,motor.angle))
 $('spin').textContent=westward(motor,motor.angle).toFixed(2)+'° west'
}
function fillSettings(){
 for(const key of manual)$('edit_'+key).value=$(key).getAttribute('aria-valuenow')
 $('descentMin').value=Math.floor(motor.descent/60)
 $('descentSec').value=motor.descent%60
 forecast()
}
for(const [id,max] of [['descentMin',99],['descentSec',59]]){
 const field=$(id)
 field.oninput=()=>{
   if(field.value==='' || indication(motor)!=='Earth')return
   const value=Math.min(max,Math.max(0,Math.round(Number(field.value))))
   setDescent(motor,id==='descentMin'?60*value+motor.descent%60:60*Math.floor(motor.descent/60)+value)
   $('exampleNote').hidden=true
   forecast()
 }
 field.onchange=fillSettings
}
$('example').onclick=()=>{
 if(drill||indication(motor)!=='Earth')return
 $('mission').hidden=true
 // TMA-16M planned retrofire, ascending. The angle is fitted to the
 // endpoints as described in docs/research/landing.md.
 align(state,'orbit',288.10)
 align(state,'daily',318.10)
 setStop(motor,144)
 setDescent(motor,52*60+13)
 setSpeed(1)
 branch();render();fillSettings()
 $('exampleNote').hidden=false
}
function settings(focus){
 toggle(false)
 const locked=indication(motor)!=='Earth'
 for(const name of manual){
   const field=$('edit_'+name)
   field.disabled=locked
   field.onchange=()=>{
     if(field.value!=='')changes[name](Number(field.value))
     $('exampleNote').hidden=true
     fillSettings()
   }
 }
 $('exampleNote').hidden=true
 $('example').disabled=locked||drill
 $('descentMin').disabled=$('descentSec').disabled=locked
 fillSettings()
 $('chooseLanding').disabled=$('landing').disabled
 for(const mode of ['Earth','Landing','Off']){
   const item=$('choose'+mode)
   item.setAttribute('aria-pressed',$(mode.toLowerCase()).getAttribute('aria-pressed'))
   item.onclick=()=>{
     $('settings').close()
     selectMode(mode.toLowerCase())
   }
 }
 $('lock').textContent=locked?'Select Earth and wait for the motor to return home to unlock these settings.':''
 $('settings').showModal()
 if(focus&&!$(focus).disabled)$(focus).select()
}
$('periodDigits').onclick=()=>settings('period')
$('revDigits').onclick=()=>settings('edit_rev')
$('landingDigits').onclick=()=>settings('edit_stop')
$('quick').onclick=()=>settings()
$('done').onclick=$('apply').onclick=()=>$('settings').close()
$('settings').onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.target.blur();$('settings').close()}}
let solo=false
function instrumentOnly(enabled){
 solo=enabled
 document.body.classList.toggle('solo',solo)
 $('feedback').textContent=''
 $(solo?'unit':'solo').focus()
}
$('solo').onclick=()=>instrumentOnly(true)
$('leave').onclick=()=>instrumentOnly(false)
document.onkeydown=e=>{
 if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key.toLowerCase()==='m'&&!e.repeat)sound.onclick()
 if(e.key==='Escape'&&solo)instrumentOnly(false)
 if(e.key.toLowerCase()==='f'&&!e.repeat)instrumentOnly(!solo)
 if(e.code==='Space'&&!e.repeat&&drive&&!e.target.closest('button,input,select,a')){
   e.preventDefault();$('play').onclick()
 }
}
let feedbackTimer
function describe(el){
 if(!el?.dataset||solo)return
 let help=el.dataset.help
 if(!help)return
 const number=el.getAttribute('aria-valuenow')
 if(number!==null)help+=' · '+number+({entry:'%',duration:'%',periodKnob:' min',rev:' rev'}[el.id]??'°')
 if(el.id==='place'||el.id==='periodKnob')help+=' · Step '+$('step').value+' min'
 if(el.getAttribute('aria-disabled')==='true')help+=' · Return to Earth to adjust'
 else if(number!==null)help+=' · Drag vertically'
 $('feedback').textContent=help
 clearTimeout(feedbackTimer)
 feedbackTimer=setTimeout(()=>{$('feedback').textContent=''},2400)
}
if(ctx){
 for(const el of document.querySelectorAll('[data-help]')){
   el.onpointerenter=el.onfocus=()=>describe(el)
   el.onpointerleave=()=>{$('feedback').textContent=''}
 }
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
reducedMotion.addEventListener?.('change',event=>{if(event.matches)toggle(false)})
reset();toggle(!reducedMotion.matches);requestAnimationFrame(animate)
