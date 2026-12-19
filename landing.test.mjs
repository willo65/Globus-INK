import assert from 'node:assert/strict'
import {mechanism,setStop,setDescent,westward,displayed,moveMotor} from './dist/landing.mjs'
import {physical,position,advance,align} from './dist/orbit.mjs'
import {basis,uv} from './dist/map.mjs'
import {turns} from './dist/face.mjs'
import {indicator} from './dist/shadow.mjs'

const near=(a,b,tolerance=1e-8)=>assert(Math.abs(a-b)<tolerance,a+' vs '+b)
const fresh=()=>({u:0,a:0,time:0,period:9200,offset:0,turnBias:2,entry:12.5,duration:35})
const m=mechanism()
near(westward(m,m.angle),10.02737909244)
setDescent(m,3133)
near(westward(m,m.angle),13.08990779026)
setStop(m,90)
m.selected=true
moveMotor(m,1.5)
near(westward(m),6.54495389513)
setDescent(m,120)
assert.equal(m.descent,3133)
m.selected=false
setDescent(m,120)
assert.equal(m.descent,3133)
moveMotor(m,.5)
near(westward(m),13.08990779026/3)
m.selected=true
moveMotor(m,.5)
near(westward(m),6.54495389513)
m.selected=false
moveMotor(m,2)
near(westward(m),0)
setDescent(m,-1)
setDescent(m,NaN)
assert.equal(m.descent,0)
setDescent(m,6000)
assert.equal(m.descent,5999)
console.log('Descent bounds, setting locks and reversible partial correction passed')

// Independent reference. Rotate the starting radius and tangent in the
// orbit plane, then turn that vector west around the terrestrial pole.
// Use the sidereal rotation rate in degrees per mean solar day.
const d=Math.PI/180
const c=x=>Math.cos(x*d),sin=x=>Math.sin(x*d)
function reference(s,travel,seconds){
  const u=s.u+s.offset,i=51+46/60
  const x=c(u)*c(travel)-sin(u)*sin(travel)
  const along=sin(u)*c(travel)+c(u)*sin(travel)
  const y=along*c(i),z=along*sin(i)
  const w=s.a-seconds*360.98564736629/86400
  const X=c(w)*x-sin(w)*y,Y=sin(w)*x+c(w)*y
  return [Math.atan2(z,Math.hypot(X,Y))/d,(Math.atan2(Y,X)/d+360)%360]
}
const difference=(a,b)=>(a-b+540)%360-180
for(const period of [8685,9200,9685]){
 for(const a of [-179.99,0,179.99,359.99]){
  const s={...fresh(),period,a,offset:-83.375}
  advance(s,2139)
  const original={...s}
  for(const angle of [1,90,144,180]){
   for(const descent of [0,2400,3133,5999]){
    for(const fraction of [0,.12,.5,1]){
     const motor={angle,descent,travel:angle*fraction,selected:true}
     const view=displayed(s,motor)
     const [lat,lon]=reference(s,angle*fraction,descent*fraction)
     const result=position(physical(view))
     near(result.lat,lat)
     near(difference(result.lon,lon),0)
     const [x,y]=uv(basis(physical(view)),0,0)
     near(90-180*y,lat)
     near(difference(360*x-180,lon),0)
     assert.equal(turns(view),turns(s))
     assert.deepEqual(indicator(view),indicator({...s,offset:s.offset+angle*fraction}))
    }
   }
  }
  assert.deepEqual(s,original)
 }
}
console.log('768 independent vector and map checks, drum and shadow isolation passed')

const fixture=fresh()
align(fixture,'orbit',288.10)
align(fixture,'daily',318.10)
const example=mechanism()
setStop(example,144)
setDescent(example,3133)
const prediction=position(physical(displayed(fixture,example,144)))
near(prediction.lat,48.37208533)
near(prediction.lon,69.60912382)
assert.equal(example.travel,0)
assert.equal(fixture.time,0)
console.log('Paused TMA-16M worked example and non-mutating preview passed')

const live=fresh(),control=fresh(),motor=mechanism()
for(let n=0;n<100;n++){
 for(const [forward,elapsed,pulses] of [[true,1,60],[false,.4,24],[true,6,360],[true,2,120],[false,5,300]]){
  motor.selected=forward
  moveMotor(motor,elapsed)
  advance(live,pulses)
  advance(control,pulses)
  const view=displayed(live,motor)
  if(motor.travel===0)assert.deepEqual(view,control)
  assert.deepEqual(live,control)
 }
}
assert.equal(motor.travel,0)
console.log('100 reversals, holds and returns match an uninterrupted orbit passed')
