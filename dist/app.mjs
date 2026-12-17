import {advance,frame,rad,position} from './orbit.mjs'
const $=id=>document.getElementById(id)
const ctx=document.querySelector('canvas').getContext('2d')
const point=(l,b)=>[Math.cos(l*rad)*Math.cos(b*rad),Math.sin(l*rad)*Math.cos(b*rad),Math.sin(b*rad)]
const curves=[],labels=[]
for(let l=0;l<360;l+=15){
 curves.push([l===0,Array.from({length:181},(_,j)=>point(l,j-90))])
 for(let b=-60;b<=60;b+=30)labels.push([point(l,b+2.5),l+'°'])
}
for(let b=-80;b<=80;b+=10)curves.push([b===0,Array.from({length:361},(_,j)=>point(j,b))])
function globe(state){
 if(!ctx)return
 const c=ctx,transform=frame(state)
 c.setTransform(1,0,0,1,480,480)
 const wash=(x,y,r,colors)=>{
   const g=c.createRadialGradient(x,y,0,0,0,r)
   colors.forEach(([t,v])=>g.addColorStop(t,v))
   c.fillStyle=g;c.fillRect(-480,-480,960,960)
 }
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
 wash(0,0,480,[[0,'#00112300'],[.68,'#00112300'],[.94,'#020e2066'],[1,'#010811f5']])
 wash(-210,-300,475,[[0,'#e3ffff25'],[.28,'#ffffff08'],[.6,'#ffffff00']])
 c.beginPath()
 for(let i=0;i<4;i++){
  c.moveTo(20,0);c.lineTo(110,0)
  c.moveTo(432,0);c.lineTo(480,0)
  c.rotate(Math.PI/2)
 }
 c.moveTo(44,0);c.arc(0,0,44,0,Math.PI*2)
 c.strokeStyle='#241803aa';c.lineWidth=9;c.stroke()
 c.strokeStyle='#ff8a42';c.lineWidth=5;c.stroke()
 c.fillStyle='#ff8a42';c.fillRect(-5,-5,10,10)
}
let state,history,origin,running=false,speed=60,last=performance.now(),fraction=0
function reset(){
 state={u:0,a:0,time:0,period:Math.round(100*Number($('period').value))}
 origin=0;history=[{...state}];fraction=0;last=performance.now();render()
}
function render(){
 const {lat,lon}=position(state)
 $('lat').textContent=Math.abs(lat).toFixed(2)+'° '+(Math.abs(lat)<.005?'':lat<0?'S':'N')
 $('lon').textContent=(Number(lon.toFixed(2))%360).toFixed(2)+'° E'
 const t=Math.round(state.time)
 $('time').textContent=[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(v=>String(v).padStart(2,'0')).join(':')
 $('phase').textContent='Phase '+(state.u-origin).toFixed(1)+'°'
 $('seek').value=state.u-origin
 globe(state)
}
function toggle(on){
 running=on;last=performance.now()
 document.body.classList.toggle('paused',!on)
 $('status').textContent=on?'Tracking':'Paused'
 $('play').ariaLabel=on?'Pause':'Play'
}
function branch(){
 history=history.filter(s=>s.u<state.u)
 history.push({...state})
}
function animate(now){
 if(running){
   fraction+=Math.max(0,now-last)*speed/1000
   const n=Math.floor(fraction)
   if(n){
     fraction-=n
     const next=origin+360
     const remaining=(next-state.u)*state.period*.6/360
     if(n+1e-8>=remaining){
       advance(state,remaining);state.u=next
       origin=next;history=[{...state}]
       advance(state,Math.max(0,n-remaining))
     }else advance(state,n)
     render()
   }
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
$('reset').onclick=()=>{reset();toggle(false)}
function setPeriod(value){
 state.period=Math.max(8685,Math.min(9685,value))
 $('period').value=(state.period/100).toFixed(2)
 branch()
}
$('period').onchange=e=>setPeriod(e.target.value?Math.round(e.target.value*100):state.period)
$('minus').onclick=()=>setPeriod(state.period-1)
$('plus').onclick=()=>setPeriod(state.period+1)
for(const b of $('rates').children)b.onclick=()=>{
 speed=parseInt(b.textContent)
 for(const other of $('rates').children)other.setAttribute('aria-pressed',other===b)
}
$('guide').onclick=()=>{toggle(false);document.querySelector('dialog').showModal()}
$('close').onclick=()=>document.querySelector('dialog').close()
document.onvisibilitychange=()=>{last=performance.now()}
reset();toggle(!matchMedia('(prefers-reduced-motion: reduce)').matches);requestAnimationFrame(animate)
