// Exercise the actual UI callbacks with a minimal DOM and a synthetic clock.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync(new URL('./dist/index.html',import.meta.url),'utf8')
const nodes=new Map([...html.matchAll(/id="([^"]+)"/g)].map(([,id])=>[id,{
 setAttribute(name,value){this[name]=String(value)},
 getAttribute(name){return this[name]},
 style:{setProperty(){}},setPointerCapture(){}
}]))
const get=id=>nodes.get(id)
get('rates').children=[]
get('period').value='92.00'
get('step').value='0.1'
globalThis.document={getElementById:get,body:{classList:{toggle(){}}},querySelector:()=>({getContext:()=>null})}
globalThis.matchMedia=()=>({matches:false})
let frame
globalThis.requestAnimationFrame=f=>frame=f
let now=0
globalThis.performance={now:()=>now}
await import('./dist/app.mjs')
function tick(ms){now+=ms;frame(now)}
function turn(id,delta){
 const k=get(id)
 k.onpointerdown({button:0,pointerId:2,clientY:100})
 k.onpointermove({pointerId:2,clientY:100-delta})
 k.onlostpointercapture()
}
get('exercise').onclick()
get('earth').onclick()
tick(1000)
assert.equal(get('status').textContent,'Drive off')
assert.equal(get('time').textContent,'00:00:00')
for(let j=0;j<5;j++)get('minus').onclick()
assert.equal(get('period').value,'91.50')
turn('orbit',-15)
assert.equal(get('angle').textContent,'0.00°')
turn('daily',15)
assert.equal(get('lon').textContent,'45.00° E')
assert.match(get('hint').textContent,/Aligned/)
get('earth').onclick()
tick(91500)
assert.equal(get('time').textContent,'01:31:30')
assert.equal(get('lon').textContent,'21.74° E')
get('off').onclick()
tick(10000)
assert.equal(get('time').textContent,'01:31:30')
get('earth').onclick()
get('play').onclick()
tick(10000)
assert.equal(get('status').textContent,'Paused')
assert.equal(get('earth')['aria-pressed'],'true')
get('reset').onclick()
assert.equal(get('lon').textContent,'0.00° E')
assert(get('card').hidden)
console.log('Setup drill, drive switch, playback and reset passed')
get('period').value='92.00'
get('reset').onclick()
get('play').onclick()
tick(11500)
assert.equal(get('lighting').textContent,'Shadow')
tick(32200)
assert.equal(get('lighting').textContent,'Sunlight')
get('seek').value=90
get('seek').oninput()
assert.equal(get('lighting').textContent,'Shadow')
turn('duration',-35)
assert.equal(get('lighting').textContent,'Sunlight')
get('seek').value=50
get('seek').oninput()
assert.equal(get('lighting').textContent,'Shadow')
get('seek').value=100
get('seek').oninput()
assert.equal(get('lighting').textContent,'Sunlight')
console.log('Entry, exit, duration and replay history passed')

get('reset').onclick()
get('landing').onclick()
tick(3999)
assert.equal(get('lamp')['data-lit'],'false')
assert(get('seek').disabled)
tick(1)
assert.equal(get('lamp')['data-lit'],'true')
assert.equal(get('time').textContent,'00:04:00')
get('earth').onclick()
assert.equal(get('lamp')['data-lit'],'false')
tick(4000)
assert.equal(get('travel').textContent,'Motor home')
assert(!get('seek').disabled)
const returned=['lat','lon','time','lighting'].map(id=>get(id).textContent)
get('reset').onclick()
get('play').onclick()
tick(8000)
assert.deepEqual(['lat','lon','time','lighting'].map(id=>get(id).textContent),returned)
turn('stop',-30)
assert.equal(get('setting').textContent,'90°')
get('landing').onclick()
tick(1500)
get('off').onclick()
tick(3000)
assert.equal(get('travel').textContent,'Held 45.0°')
get('earth').onclick()
tick(1500)
assert.equal(get('travel').textContent,'Motor home')
console.log('Landing lamp timing, Earth comparison, power interruption and reversal passed')

// Independent decade drums and direct manipulation of the new controls.
get('reset').onclick()
get('step').value='0.01'
get('place').onclick({detail:1})
assert.equal(get('step').value,'1')
get('place').onclick({detail:1})
assert.equal(get('step').value,'0.1')
turn('periodKnob',-25)
assert.equal(get('period').value,'91.50')
turn('rev',35)
assert.equal(get('revValue').textContent,'0.7')
turn('orbit',60)
turn('daily',15)
assert.equal(get('revValue').textContent,'0.7')
get('seek').value=36
get('seek').oninput()
assert.equal(get('revValue').textContent,'0.8')
get('seek').value=360
get('seek').oninput()
assert.equal(get('revValue').textContent,'1.7')
get('modeDial').onclick({detail:1})
assert.equal(get('status').textContent,'Drive off')
get('modeDial').onclick({detail:1})
assert.equal(get('status').textContent,'Advancing')
tick(4000)
assert.equal(get('revValue').textContent,'1.7')
assert.equal(get('lamp')['data-lit'],'true')
console.log('Three detents, place adjustment, counter independence and replay passed')
