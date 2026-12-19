// Exercise the real input handlers and the same small DOM surface as controls.test.mjs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync(new URL('./dist/index.html',import.meta.url),'utf8')
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
assert.equal(new Set(ids).size,ids.length)
for(const ref of html.matchAll(/(?:aria-controls|aria-labelledby|for)="([^"]+)"/g)){
 for(const id of ref[1].split(' '))assert(ids.includes(id),'Missing target '+id)
}
for(const id of ['guideTitle','settingsTitle'])assert(html.includes('aria-labelledby="'+id+'"'))
assert(!/user-scalable=no|maximum-scale=1/.test(html))
console.log('Named dialogs, linked controls, unique IDs and unrestricted viewport passed')

let focus,preference,frame,now=0
function classes(){
 const active=new Set()
 return {toggle(name,on){if(on)active.add(name);else active.delete(name)},contains:name=>active.has(name)}
}
const nodes=new Map(ids.map(id=>[id,{
 classList:classes(),style:{setProperty(){}},focus(){focus=id},
 getAttribute(key){return this[key]??null},setAttribute(key,value){this[key]=String(value)}
}]))
const get=id=>nodes.get(id)
const click=id=>get(id).onclick()
get('rates').children=[]
get('period').value='92.00'
get('step').value='0.01'
globalThis.document={getElementById:get,body:{classList:classes()},querySelector:()=>null}
globalThis.performance={now:()=>now}
globalThis.matchMedia=query=>{
 assert.equal(query,'(prefers-reduced-motion: reduce)')
 return {matches:true,addEventListener(event,fn){assert.equal(event,'change');preference=fn}}
}
globalThis.requestAnimationFrame=fn=>frame=fn
const tick=ms=>{now+=ms;frame(now)}
await import('./dist/app.mjs')
tick(5000)
assert.equal(get('time').textContent,'00:00:00')
assert.equal(get('status').textContent,'Paused')
click('play')
tick(1000)
assert.equal(get('time').textContent,'00:01:00')
preference({matches:true})
tick(2000)
preference({matches:false})
tick(2000)
assert.equal(get('time').textContent,'00:01:00')
assert.equal(get('status').textContent,'Paused')
console.log('Reduced motion starts paused and never silently restarts after a preference change')

const modes=['Landing','Earth','Off']
function checkMode(expected){
 for(const name of modes){
  const pressed=String(name===expected)
  assert.equal(get('tap'+name)['aria-pressed'],pressed)
  assert.equal(get(name.toLowerCase())['aria-pressed'],pressed)
 }
}
checkMode('Earth')
click('tapLanding')
checkMode('Landing')
tick(1600)
click('off')
checkMode('Off')
assert.equal(get('travel').textContent,'Held 48.0°')
click('tapEarth')
tick(1600)
checkMode('Earth')
assert.equal(get('travel').textContent,'Motor home')
click('tapOff')
checkMode('Off')
click('exercise')
assert(get('tapLanding').disabled)
click('tapLanding')
checkMode('Off')
click('reset')
assert(!get('tapLanding').disabled)
checkMode('Earth')
console.log('Touch and faceplate controls agree during motor travel, interruption, drill and reset')

const view=get('panelView')
click('panelZoom')
assert(view.classList.contains('magnified'))
assert.equal(get('panelZoom')['aria-pressed'],'true')
assert.equal(view.tabIndex,0)
view.scrollLeft=200
click('panelZoom')
assert(!view.classList.contains('magnified'))
assert.equal(view.scrollLeft,0)
assert.equal(view.tabIndex,-1)
assert.equal(get('panelZoom')['aria-pressed'],'false')
assert.equal(get('time').textContent,'00:00:00')
console.log('Panel zoom toggles keyboard access, resets horizontal pan and preserves orbit')

function key(key,interactive=false,repeat=false){
 let handled=false
 document.onkeydown({key,code:key===' '?'Space':key,repeat,target:{closest:()=>interactive},preventDefault(){handled=true}})
 return handled
}
key('f')
assert.equal(focus,'unit')
key('f',false,true)
assert(document.body.classList.contains('solo'))
assert(!key(' ',true))
assert.equal(get('status').textContent,'Paused')
assert(key(' '))
assert.equal(get('status').textContent,'Tracking')
key('Escape')
assert.equal(focus,'solo')
assert(!document.body.classList.contains('solo'))
get('daily').onkeydown({key:'ArrowUp',shiftKey:true,preventDefault(){}})
assert.equal(get('daily')['aria-valuetext'],'0.01 degrees east')
assert.equal(get('periodKnob')['aria-valuetext'],'92.00 minutes')
assert.equal(get('stop')['aria-valuetext'],'120 degrees')
assert.equal(get('rev')['aria-valuetext'],'0.0 revolutions')
assert.match(get('seek')['aria-valuetext'],/0.0° at 00:00:00/)
console.log('Instrument focus, native button activation, shortcut repeat and slider units passed')
