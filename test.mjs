import assert from 'node:assert/strict'
import {rad,advance,position,frame} from './dist/orbit.mjs'
const initial=()=>({u:0,a:0,time:0,period:9200})
const near=(x,y)=>assert(Math.abs(x-y)<1e-5, x+' vs '+y)
const fixtures=[[0,0],[33.74035,28.82793],[51.76667,84.15199],[33.74035,139.47605],[0,168.30398],[-33.74035,197.13191],[-51.76667,252.45598],[-33.74035,307.78004],[0,336.60797]]
fixtures.forEach(([lat,lon],i)=>{
 const s=initial()
 advance(s,i*690)
 near(position(s).lat,lat)
 near(position(s).lon,lon)
 const [x,y,z]=frame(s)([Math.cos(lat*rad)*Math.cos(lon*rad),Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad)])
 near(x,1);near(y,0);near(z,0)
})
for(const period of [8685,9200,9685]){
 const s={...initial(),period},b={...s}
 advance(s,5520)
 for(let j=0;j<5520;j++)advance(b,1)
 near(s.u,b.u);near(s.a,b.a)
 const point=position(s)
 s.period=9100
 assert.deepEqual(position(s),point)
 s.a+=70
 near(position(s).lat,point.lat)
}
console.log('Nine fixtures, projection, pulse batching and setting changes passed')
import {physical,align,ready} from './dist/orbit.mjs'
const unit={...initial(),offset:0,period:9150}
align(unit,'orbit',180)
align(unit,'daily',45)
near(position(physical(unit)).lat,0)
assert(!ready(unit))
align(unit,'orbit',0)
align(unit,'daily',45)
assert(ready(unit))
advance(unit,5490)
near(position(physical(unit)).lon,45-360*5490/84952)
align(unit,'orbit',270)
align(unit,'daily',359.99)
near(position(physical(unit)).lat,-51.7666667)
near(position(physical(unit)).lon,359.99)
assert.equal(unit.time,5490)
console.log('Manual alignment, crossing direction and corrected orbit passed')
