import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {scenarios,alignment} from './dist/scenarios.mjs'
import {advance,position,physical,frame} from './dist/orbit.mjs'
import {stations} from './dist/stations.mjs'

const near=(v,target)=>assert(Math.abs(v-target)<1e-6,v+' vs '+target)
const startingState=m=>({time:0,u:0,...alignment(m)})
const pass=startingState(scenarios.rehearsal)
near(position(physical(pass)).lat,39.196699)
near(position(physical(pass)).lon,50.402307)
advance(pass,180)
const station=stations.find(s=>s.id===7)
const [depth,x,y]=frame(physical(pass))(station.center)
near(depth,1)
near(x,0)
near(y,0)
assert.equal(pass.time,180)
const contact=startingState(scenarios.docking)
near(position(physical(contact)).lat,40)
near(position(physical(contact)).lon,340)
advance(contact,210)
near(position(physical(contact)).lat,47.202447)
near(position(physical(contact)).lon,356.035041)
console.log('Mission alignment, station 7 under the reticle and Atlantic track passed')

// Drive the real modal and replay handlers with a deterministic clock.
const html=readFileSync(new URL('./dist/index.html',import.meta.url),'utf8')
const nodes=new Map([...html.matchAll(/id="([^"]+)"/g)].map(([,id])=>[id,{
 setAttribute(name,value){this[name]=String(value)},getAttribute(name){return this[name]},
 style:{setProperty(){}},setPointerCapture(){},focus(){},showModal(){this.open=true},close(){this.open=false}
}]))
const get=id=>nodes.get(id)
const click=id=>get(id).onclick()
get('rates').children=[1,10,60,120].map(n=>({textContent:n+'×',setAttribute(k,v){this[k]=v}}))
get('period').value='92.00'
get('step').value='0.1'
globalThis.document={getElementById:get,body:{classList:{toggle(){}}},querySelector:()=>({getContext:()=>null})}
globalThis.matchMedia=()=>({matches:false})
let frameCallback,now=0
globalThis.requestAnimationFrame=f=>frameCallback=f
globalThis.performance={now:()=>now}
await import('./dist/app.mjs')
function tick(ms){now+=ms;frameCallback(now)}
const read=()=>['time','lat','lon','revValue','lighting'].map(id=>get(id).textContent)
click('landing')
tick(1500)
const held=read()
click('missions')
assert(get('scenarios').open)
click('missionClose')
tick(6000)
assert.deepEqual(read(),held)
assert.equal(get('travel').textContent,'Held 45.0°')
click('missions')
click('rehearsal')
assert(!get('scenarios').open && !get('mission').hidden)
assert.equal(get('period').value,'89.30')
assert.equal(get('status').textContent,'Paused')
assert.equal(get('travel').textContent,'Motor home')
assert.equal(get('time').textContent,'00:00:00')
assert.equal(get('rates').children[1]['aria-pressed'],true)
click('play')
tick(18000)
const livePass=read()
assert.deepEqual(livePass.slice(0,3),['00:03:00','45.70° N','63.50° E'])
click('missionCheckpoint')
assert.deepEqual(read(),livePass)
assert.equal(get('status').textContent,'Paused')
get('seek').value=0
get('seek').oninput()
assert.deepEqual(read().slice(0,3),['00:00:00','39.20° N','50.40° E'])
click('exercise')
assert(get('mission').hidden)
assert(get('landing').disabled)
click('missions')
click('docking')
assert(get('card').hidden && !get('landing').disabled)
assert.equal(get('period').value,'88.91')
const firstContact=read()
assert.deepEqual(firstContact.slice(0,4),['00:00:00','40.00° N','340.00° E','35.0'])
click('missionCheckpoint')
assert.deepEqual(read().slice(0,3),['00:03:30','47.20° N','356.04° E'])
click('missionCheckpoint')
assert.deepEqual(read(),firstContact)
click('missionEnd')
assert(get('mission').hidden)
assert.deepEqual(read(),firstContact)
click('missions')
click('docking')
click('reset')
assert(get('mission').hidden)
assert.equal(get('lon').textContent,'0.00° E')
console.log('Mission cancel, load, playback, checkpoints, seek, drill, dismiss and reset passed')
