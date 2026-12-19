// Exercise production audio and control handlers with a deterministic browser clock.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sampleRate,waveform} from './dist/mechanics.mjs'

const voices=['pulse','selector','stop','dial','wheel','motor']
const bank=new Map(voices.map(name=>[name,waveform(name)]))
const power=data=>data.reduce((sum,value)=>sum+value*value,0)/data.length
for(const [name,data] of bank){
  assert(data.every(n=>Number.isFinite(n)&&Math.abs(n)<=1),name)
  assert(power(data)>.001,name)
  assert.deepEqual(waveform(name),data)
}
const pulse=bank.get('pulse')
const energy=(a,b)=>power(pulse.slice(a*sampleRate/1000,b*sampleRate/1000))
assert(energy(0,20)>100*energy(70,90))
assert(energy(100,120)>100*energy(70,90))
assert(energy(185,210)<1e-6)
console.log('Six bounded non-silent waveforms and 100 ms pull/release timing passed')

let now=0,frame,contexts=0,closed=0
const events=[]
const starts=name=>events.filter(e=>e.name===name)
const loops=()=>events.filter(e=>e.loop&&!e.stopped)
const param=()=>({
  value:1, cancelScheduledValues(){},
  setValueAtTime(v){this.value=v},
  linearRampToValueAtTime(v){this.value=v},
  exponentialRampToValueAtTime(v){this.value=v},
  setTargetAtTime(v){this.value=v}
})
class Context{
  constructor(){contexts++}
  get currentTime(){return now/1000}
  async resume(){this.state='running'}
  async close(){closed++;this.state='closed'}
  createGain(){return {gain:param(),connect(){},disconnect(){}}}
  createBuffer(channels,size,rate){
    assert.equal(channels,1)
    assert.equal(rate,sampleRate)
    return {copyToChannel(data){
      assert.equal(data.length,size)
      this.name=voices.find(name=>data.length===bank.get(name).length && data[1]===bank.get(name)[1])
      assert(this.name)
    }}
  }
  createBufferSource(){
    return {playbackRate:param(),connect(){},disconnect(){},
      start(){this.name=this.buffer.name;events.push(this)},
      stop(){this.stopped=true;this.onended()}
    }
  }
}
const html=readFileSync(new URL('./dist/index.html',import.meta.url),'utf8')
const nodes=new Map([...html.matchAll(/id="([^"]+)"/g)].map(([,id])=>[id,{
  setAttribute(key,value){this[key]=String(value)},getAttribute(key){return this[key]},
  style:{setProperty(){}},setPointerCapture(){}
}]))
const get=id=>nodes.get(id)
const click=id=>get(id).onclick()
get('rates').children=[1,10,60,120].map(n=>({textContent:n+'×',setAttribute(){}}))
get('period').value='92.00'
get('step').value='0.1'
get('sound')['aria-pressed']='false'
globalThis.document={getElementById:get,body:{classList:{toggle(){}}},
  querySelector:q=>q==='dialog[open]'?null:{getContext:()=>null}}
globalThis.matchMedia=()=>({matches:false})
globalThis.requestAnimationFrame=f=>frame=f
globalThis.performance={now:()=>now}
globalThis.AudioContext=Context
await import('./dist/app.mjs')
const tick=ms=>{now+=ms;frame(now)}
tick(2000)
click('landing')
tick(4000)
click('reset')
assert.equal(contexts,0)
assert.equal(events.length,0)
await click('sound')
assert.equal(get('sound')['aria-pressed'],'true')
assert.equal(contexts,1)
assert.equal(events.length,0)
console.log('No context or sound before opt-in, silent paused activation passed')

for(const rate of get('rates').children){
  rate.onclick()
  click('reset')
  click('play')
  const n=starts('pulse').length
  tick(999)
  assert.equal(starts('pulse').length,n)
  tick(1)
  assert.equal(starts('pulse').length,n+1)
  tick(17500)
  assert.equal(starts('pulse').length,n+2)
}
click('play')
const paused=events.length
tick(4000)
get('seek').value=90
get('seek').oninput()
tick(2000)
assert.equal(events.length,paused)
console.log('All four playback rates, missed-frame coalescing, pause and seek passed')

click('reset')
click('landing')
assert.equal(loops().length,1)
tick(500)
const forward=loops()[0]
click('earth')
assert(forward.stopped)
assert.equal(loops().length,1)
assert(loops()[0].playbackRate.value<forward.playbackRate.value)
tick(500)
assert.equal(starts('stop').length,1)
assert.equal(loops().length,0)
click('landing')
tick(1000)
click('play')
assert.equal(loops().length,0)
click('play')
assert.equal(loops().length,1)
click('off')
assert.equal(loops().length,0)
const off=events.length
tick(6000)
click('off')
assert.equal(events.length,off)
click('landing')
tick(2999)
assert.equal(starts('stop').length,1)
tick(1)
assert.equal(starts('stop').length,2)
assert.equal(get('lamp')['data-lit'],'true')
assert.equal(loops().length,0)
tick(500)
assert.equal(starts('stop').length,2)
console.log('Reversal, pause, power loss, both limit switches and lamp synchronization passed')

click('earth')
tick(250)
document.hidden=true;document.onvisibilitychange()
assert.equal(loops().length,0)
const silent=events.length
now+=50000
document.hidden=false;document.onvisibilitychange()
assert.equal(loops().length,1)
assert.equal(events.length,silent+1)
tick(3750)
assert.equal(loops().length,0)
click('off')
const selectors=starts('selector').length
click('off')
assert.equal(starts('selector').length,selectors)
get('rev').onkeydown({key:'ArrowUp',preventDefault(){}})
assert.equal(starts('dial').length,1)
tick(50)
get('orbit').onkeydown({key:'ArrowUp',preventDefault(){}})
assert.equal(starts('wheel').length,1)
get('volume').value='0'
get('volume').oninput()
const quiet=events.length
click('landing')
tick(3000)
assert.equal(events.length,quiet)
click('reset')
get('volume').value='60';get('volume').oninput()
click('landing')
assert.equal(loops().length,1)
document.onkeydown({key:'m'})
assert.equal(get('sound')['aria-pressed'],'false')
assert.equal(loops().length,0)
assert.equal(closed,0)
await new Promise(resolve=>setTimeout(resolve,60))
assert.equal(closed,1)
const muted=events.length
tick(10000)
assert.equal(events.length,muted)
console.log('Hidden tab, manual controls while off, volume and M shortcut passed')
