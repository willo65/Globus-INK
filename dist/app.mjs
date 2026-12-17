import {loadMap} from './map.mjs'
import {mechanism,setStop,moveMotor,indication,displayed} from './landing.mjs'
import {adjust} from './shadow.mjs'
import {showShadow} from './dial.mjs'
import {advance,frame,rad,position,physical,align,ready,wrap} from './orbit.mjs'
const $=id=>document.getElementById(id)
const ctx=$('overlay').getContext?.('2d')
let drawMap, mapped=false, detail=false
const point=(l,b)=>[Math.cos(l*rad)*Math.cos(b*rad),Math.sin(l*rad)*Math.cos(b*rad),Math.sin(b*rad)]
const curves=[],labels=[]
for(let l=0;l<360;l+=15){
 curves.push([l===0,Array.from({length:181},(_,j)=>point(l,j-90))])
 for(let b=-60;b<=60;b+=30)labels.push([point(l,b+2.5),l+'°'])
}
for(let b=-80;b<=80;b+=10)curves.push([b===0,Array.from({length:361},(_,j)=>point(j,b))])
function globe(actual){
 if(!ctx)return
 const c=ctx,transform=frame(actual)
 const zoom=detail?Number($('zoom').value):1
 c.setTransform(1,0,0,1,0,0)
 c.clearRect(0,0,960,960)
 c.setTransform(1,0,0,1,480,480)
 const wash=(x,y,r,colors)=>{
   const g=c.createRadialGradient(x,y,0,0,0,r)
   colors.forEach(([t,v])=>g.addColorStop(t,v))
   c.fillStyle=g;c.fillRect(-480,-480,960,960)
 }
 if(mapped){
   drawMap(actual,zoom,detail)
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
 c.beginPath()
 for(let i=0;i<4;i++){
  c.moveTo(20,0);c.lineTo(110,0)
  c.moveTo(432,0);c.lineTo(480,0)
  c.rotate(Math.PI/2)
 }
 c.moveTo(44,0);c.arc(0,0,44,0,Math.PI*2)
 c.strokeStyle=mapped?'#fff6cf99':'#241803aa';c.lineWidth=mapped?6:9;c.stroke()
 c.strokeStyle=mapped?'#241b14':'#ff8a42';c.lineWidth=mapped?3:5;c.stroke()
 c.fillStyle='#ff8a42';c.fillRect(-5,-5,10,10)
}
let motor=mechanism()
let drive=true,drill=false,completed=false
let state,history,origin,running=false,speed=60,last=performance.now(),fraction=0
function reset(){
 motor=mechanism()
 state={entry:12.5,duration:35,u:0,offset:0,a:0,time:0,period:Math.round(100*Number($('period').value))}
 origin=0;history=[{...state}];fraction=0;last=performance.now();render()
}
function render(){
 const shown=displayed(state,motor)
 const actual=physical(shown)
 panel()
 const {lat,lon}=position(actual)
 const angle=Number(wrap(actual.u).toFixed(2))%360
 $('angle').textContent=angle.toFixed(2)+'°'
 for(const [key,value] of [['orbit',angle],['daily',Number(lon.toFixed(2))%360]]){
   $(key).style.setProperty('--turn',value+'deg')
   $(key).setAttribute('aria-valuenow',value)
 }
 if(drill){
   const hint=completed?'Setup complete. At the original settings, the next ascending crossing is 21.74° E.':
     state.period!==9150?'Set the orbital period to 91.50 minutes.':
     Math.abs(wrap(angle+180)-180)>.005?'Turn Orbit to 0° for the ascending crossing.':
     !ready(state)?'Turn Daily until longitude reads 45.00° E.':
     'Aligned. Switch the drive to З (Earth) to begin tracking.'
   if($('hint').textContent!==hint)$('hint').textContent=hint
 }
 $('lat').textContent=Math.abs(lat).toFixed(2)+'° '+(Math.abs(lat)<.005?'':lat<0?'S':'N')
 $('lon').textContent=(Number(lon.toFixed(2))%360).toFixed(2)+'° E'
 const t=Math.round(state.time)
 $('time').textContent=[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(v=>String(v).padStart(2,'0')).join(':')
 $('phase').textContent='Travel '+(state.u-origin).toFixed(1)+'°'
 $('seek').value=state.u-origin
 showShadow(shown)
 globe(actual)
}
function toggle(on){
 running=on;last=performance.now()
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
 for(const id of ['landing','earth','off'])$(id).setAttribute('aria-pressed',id===mode)
 $('landing').disabled=drill&&!completed
 $('play').disabled=!drive
 $('seek').disabled=!drive||engaged
 $('play').ariaLabel=running?'Pause':'Play'
 $('setting').textContent=motor.angle+'°'
 $('stop').style.setProperty('--turn',(motor.angle*1.5-135)+'deg')
 $('stop').setAttribute('aria-valuenow',motor.angle)
 for(const id of ['orbit','daily','entry','duration','stop']){
   $(id).setAttribute('aria-disabled',engaged)
 }
 $('lamp').setAttribute('data-lit',lit)
 $('lamp').setAttribute('aria-label','Landing stop lamp '+(lit?'on':'off'))
 $('travel').textContent=engaged?(drive&&running?phase:'Held')+' '+motor.travel.toFixed(1)+'°':'Motor home'
 $('notice').textContent=engaged?'Angle demonstration only · No descent correction':'Landing mode demonstrates the angle setting only.'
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
   drive=false;toggle(false);return
 }
 if(!drive && drill && !completed){
   if(!ready(state)){
     $('hint').textContent='Check alignment. '+$('hint').textContent.replace(/^Check alignment. /,'')
     return
   }
   completed=true
 }
 motor.selected=mode==='landing'
 drive=true
 branch()
 toggle(true);render()
}
for(const mode of ['landing','earth','off'])$(mode).onclick=()=>selectMode(mode)
for(const key of ['orbit','daily','entry','duration','stop']){
 const wheel=key==='entry'||key==='duration'
 const fine=wheel ? .1 : .01
 const knob=$(key)
 let drag=null
 function move(value){
   toggle(false)
   if(key==='stop')setStop(motor,value)
   else if(wheel)adjust(state,key,value)
   else align(state,key,Math.round(value*100)/100)
   branch();render()
 }
 const value=()=>Number(knob.getAttribute('aria-valuenow'))
 knob.onpointerdown=e=>{
   if(e.button!==0||indication(motor)!=='Earth')return
   toggle(false);knob.setPointerCapture(e.pointerId)
   drag={y:e.clientY,start:value(),id:e.pointerId}
 }
 knob.onpointermove=e=>{
   if(drag?.id!==e.pointerId||indication(motor)!=='Earth')return
   move(drag.start+Math.round(drag.y-e.clientY)*(e.shiftKey && key!=='stop' ? fine : 1))
 }
 knob.onlostpointercapture=()=>{drag=null}
 knob.onkeydown=e=>{
   if(indication(motor)!=='Earth')return
   const step={ArrowUp:1,ArrowRight:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key]
   if(!step && e.key!=='Home')return
   e.preventDefault()
   move(step?value()+step*(e.shiftKey && key!=='stop' ? fine : 1):0)
 }
}
function setPeriod(value){
 state.period=Math.max(8685,Math.min(9685,value))
 $('period').value=(state.period/100).toFixed(2)
 branch();render()
}
$('period').onchange=e=>setPeriod(e.target.value?Math.round(e.target.value*100):state.period)
$('minus').onclick=()=>setPeriod(state.period-Number($('step').value)*100)
$('plus').onclick=()=>setPeriod(state.period+Number($('step').value)*100)
for(const b of $('rates').children)b.onclick=()=>{
 speed=parseInt(b.textContent)
 for(const other of $('rates').children)other.setAttribute('aria-pressed',other===b)
}
$('guide').onclick=()=>{toggle(false);document.querySelector('dialog').showModal()}
$('close').onclick=()=>document.querySelector('dialog').close()
document.onvisibilitychange=()=>{last=performance.now()}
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
   $('layer').onclick=()=>layer(!mapped)
   layer(true)
 }).catch(error=>{
   console.warn('Map unavailable',error)
   $('layer').textContent='Grid only'
 })
 $('inspect').onclick=$('expand').onclick=()=>{
   toggle(false)
   detail=true
   $('coords').textContent=$('lat').textContent+'  /  '+$('lon').textContent
   $('lens').append($('sphere'))
   loupe.showModal()
   redraw()
 }
 $('zoom').oninput=()=>{
   $('factor').textContent=Number($('zoom').value).toFixed(1)+'×'
   redraw()
 }
 $('dismiss').onclick=()=>loupe.close()
 loupe.onclose=()=>{
   detail=false
   $('inspect').append($('sphere'))
   redraw()
 }
}
reset();toggle(!matchMedia('(prefers-reduced-motion: reduce)').matches);requestAnimationFrame(animate)
