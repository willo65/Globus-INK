import {loadMap,projectionMatrix} from './map.mjs'
import {readISS,exampleTLE,getISS,checkAge,trackAt,formatUTC} from './iss.mjs'
const $=id=>document.getElementById('iss'+id)
const dialog=$('')
const sample=readISS(exampleTLE)
let drawMap,mapReady,interval,request,nextRequest=0
const status=text=>{$('Status').textContent=text}
function trail(points){
  const ctx=$('Trail').getContext('2d')
  if(!ctx)return
  ctx.clearRect(0,0,768,768)
  ctx.save()
  ctx.translate(384,384)
  // The same north-up basis projects each model point and the atlas.
  ctx.lineCap='round'
  for(const past of [true,false]){
    ctx.beginPath()
    for(const {x,y,seconds} of points){
      if(past?seconds<=0:seconds>=0)ctx.lineTo(x*384,-y*384)
    }
    ctx.setLineDash(past?[9,12]:[])
    ctx.strokeStyle='#152029e8';ctx.lineWidth=10;ctx.stroke()
    ctx.strokeStyle='#ff914c';ctx.lineWidth=5;ctx.stroke()
  }
  ctx.setLineDash([])
  const end=points.at(-1),prev=points.at(-2)
  ctx.save()
  ctx.translate(384*end.x,-384*end.y)
  ctx.rotate(Math.atan2(prev.y-end.y,end.x-prev.x))
  ctx.beginPath()
  ctx.moveTo(9,0);ctx.lineTo(-16,13);ctx.lineTo(-16,-13);ctx.closePath()
  ctx.strokeStyle='#142326';ctx.lineWidth=5;ctx.stroke()
  ctx.fillStyle='#ff914c';ctx.fill();ctx.restore()
  for(const [radius,ink] of [[20,'#141f24'],[16,'#fff8de'],[11,'#141f24'],[6,'#ff914c']]){
    ctx.beginPath();ctx.arc(0,0,radius,0,2*Math.PI);ctx.fillStyle=ink;ctx.fill()
  }
  ctx.restore()
}
function render(orbit,ms){
  const {view,points,fix}=trackAt(orbit,ms)
  $('Time').textContent=formatUTC(ms)
  $('Lat').textContent=Math.abs(fix.lat).toFixed(2)+'° '+(fix.lat<0?'S':'N')
  $('Lon').textContent=Math.abs(fix.lon).toFixed(2)+'° '+(fix.lon<0?'W':'E')
  $('Alt').textContent=fix.height.toFixed(1)+' km'
  $('Speed').textContent=fix.speed.toFixed(2)+' km/s'
  if(drawMap)drawMap(projectionMatrix(view),1,false)
  trail(points)
}
function stop(){
  clearInterval(interval)
  request?.abort()
  request=null
  $('Live').disabled=false
}
function label(orbit,source){
  $('Mode').textContent=source+' · '+(orbit===sample?'offline':'SGP4 estimate')
  $('Mode').dataset.live=orbit!==sample
  $('Source').textContent='Epoch '+formatUTC(orbit.epoch)
  $('Sample').hidden=orbit!==sample
}
function seek(){
  const seconds=Math.round(sample.period*60*Number($('Seek').value)/1000)
  const offset='+'+Math.floor(seconds/60)+'m '+String(seconds%60).padStart(2,'0')+'s'
  $('Seek').setAttribute('aria-valuetext',offset)
  $('Offset').textContent=offset
  render(sample,sample.epoch+seconds*1000)
}
function example(){
  stop();status('');label(sample,'2019 example')
  $('Seek').value=0
  seek()
}
function follow(orbit,source){
  function tick(){
    const now=Date.now()
    checkAge(orbit,now)
    render(orbit,now)
  }
  tick()
  stop();status('');label(orbit,source)
  $('Manual').open=false
  interval=setInterval(()=>{
    if(!dialog.open){stop();return}
    try{tick()}catch(error){
      stop()
      $('Mode').textContent='Last estimate · frozen'
      $('Mode').dataset.live=false
      status(error.message)
    }
  },1000)
}
$('Live').onclick=async()=>{
  if(Date.now()<nextRequest){status('Wait a moment before requesting more data.');return}
  nextRequest=Date.now()+2000
  const controller=request=new AbortController()
  const timeout=setTimeout(()=>controller.abort(),10000)
  $('Live').disabled=true
  status('Requesting current ISS elements…')
  try{
    const orbit=await getISS(controller.signal)
    if(request===controller&&dialog.open)follow(orbit,'Where the ISS at?')
  }catch(error){
    if(request!==controller)return
    status((error instanceof TypeError||error.name==='AbortError'||error instanceof SyntaxError
      ?'ISS service unavailable.':error.message)+' Try pasting a recent TLE.')
  }finally{
    clearTimeout(timeout)
    if(request===controller){request=null;$('Live').disabled=false}
  }
}
$('Use').onclick=()=>{
  try{follow(readISS($('Input').value),'Pasted TLE')}catch(error){status(error.message)}
}
$('Offline').onclick=example
$('Seek').oninput=seek
dialog.onclose=stop
export function openTracker(){
  dialog.scrollTop=0
  $('Manual').open=false
  example()
  mapReady??=loadMap($('Map')).then(draw=>{drawMap=draw}).catch(()=>{})
  mapReady.then(()=>{
    if(!dialog.open)return
    if(!drawMap){$('Map').hidden=true;status('Map unavailable. Coordinates still update.')}
    else if(!$('Sample').hidden)seek()
  })
}
