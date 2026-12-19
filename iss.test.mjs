import assert from 'node:assert/strict'
import {readISS,exampleTLE,getISS,checkAge,formatUTC,positionAt,trackAt} from './dist/iss.mjs'
import {projectionMatrix,uv} from './dist/map.mjs'

const near=(a,b,tolerance=1e-6)=>assert(Math.abs(a-b)<tolerance,a+' vs '+b)
const orbit=readISS('ISS (ZARYA)\r\n'+exampleTLE.replace('\n','\r\n'))
assert.equal(formatUTC(orbit.epoch),'2019-06-05 12:12:58 UTC')
assert.throws(()=>readISS(''))
assert.throws(()=>readISS(exampleTLE.replace('25544','25545')))
assert.throws(()=>readISS(exampleTLE.slice(0,-1)+'3'))
assert.throws(()=>readISS(exampleTLE.replace('51.64','51.65')))
const hour=3600000
checkAge(orbit,orbit.epoch+48*hour)
assert.throws(()=>checkAge(orbit,orbit.epoch+48*hour+1),/48 hours/)
assert.throws(()=>checkAge(orbit,orbit.epoch-6*hour-1),/six hours/)
console.log('ISS identity, line checksums, UTC and stale/future rejection passed')

// Independent Python sgp4 2.25 + Bowring geodetic conversion, see ISS notes.
for(const [h,m,lat,lon,alt,speed] of [
  [12,13,3.203315236,-15.105131082,408.22587597,7.670472615],
  [12,43,42.544464482,108.507487371,418.62359183,7.664700067],
  [13,43,-5.289764409,-44.679636629,409.74835422,7.668822715]
]){
  const fix=positionAt(orbit,Date.UTC(2019,5,5,h,m))
  near(fix.lat,lat);near(fix.lon,lon);near(fix.height,alt,1e-5);near(fix.speed,speed)
}
console.log('Three independent SGP4, WGS84 and inertial speed fixtures passed')

let crossed=false
for(let minute=0;minute<94;minute+=2){
  const {view,points,fix}=trackAt(orbit,orbit.epoch+minute*60000)
  const [u,v]=uv(projectionMatrix(view),0,0)
  near(360*u-180,fix.lon)
  near(90-180*v,fix.lat)
  near(points[30].x,0);near(points[30].y,0)
  near(view(fix.north)[2],1)
  if(Math.abs(fix.lon)>175)crossed=true
  for(const [i,p] of points.entries()){
    assert(p.depth>0)
    if(i)assert(Math.hypot(p.x-points[i-1].x,p.y-points[i-1].y)<.04)
  }
}
assert(crossed)
console.log('ISS map center, north-up frame, angle wrap and track continuity passed')

const [line1,line2]=exampleTLE.split('\n')
const data={id:'25544',line1,line2}
let response={ok:true,json:async()=>data}
globalThis.fetch=async(url,options)=>{
  assert.equal(url,'https://api.wheretheiss.at/v1/satellites/25544/tles')
  assert.equal(options.credentials,'omit')
  return response
}
assert.equal((await getISS()).epoch,orbit.epoch)
response={ok:false,status:429}
await assert.rejects(getISS(),/429/)
response={ok:true,json:async()=>({...data,id:'123'})}
await assert.rejects(getISS(),/Missing ISS/)
console.log('ISS network adapter, HTTP failure and unexpected object rejection passed')

// Exercise actual dialog handlers without a browser or network. The clock
// travels back to 2019 to make the published sample a fresh element set.
const elements=new Map()
function get(id){
  if(!elements.has(id))elements.set(id,{setAttribute(){},dataset:{},getContext(){return null}})
  return elements.get(id)
}
globalThis.document={getElementById:get}
globalThis.Image=class {async decode(){}}
let now=orbit.epoch,callback=null,requests=0
Date.now=()=>now
globalThis.setInterval=f=>{callback=f;return 9}
globalThis.clearInterval=key=>{if(key===9)callback=null}
globalThis.fetch=async()=>{requests++;return {ok:true,json:async()=>data}}
const {openTracker}=await import('./dist/iss-view.mjs')
get('iss').open=true
openTracker()
await new Promise(resolve=>setImmediate(resolve))
assert.equal(requests,0)
assert.equal(get('issMode').dataset.live,false)
await get('issLive').onclick()
assert.equal(requests,1)
assert.equal(get('issMode').dataset.live,true)
const before=get('issTime').textContent
now+=4000
callback()
assert.notEqual(get('issTime').textContent,before)
now+=49*hour
callback()
assert.equal(callback,null)
assert.match(get('issMode').textContent,/frozen/)
assert.match(get('issStatus').textContent,/48 hours/)
get('issOffline').onclick()
now=orbit.epoch
get('issInput').value=exampleTLE
get('issUse').onclick()
assert.equal(requests,1)
assert.equal(get('issMode').dataset.live,true)
get('iss').onclose()
assert.equal(callback,null)
console.log('Opt-in network, local time updates, stale freeze, paste and cleanup passed')
