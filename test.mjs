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

import {wrap} from './dist/orbit.mjs'
import {indicator,adjust} from './dist/shadow.mjs'
const light={...initial(),offset:0,entry:12.5,duration:35}
for(let t=0;t<11040;t++){
  const elapsed=t%5520
  const {dark,outer,inner}=indicator(light)
  assert.equal(dark,elapsed>=690 && elapsed<2622,'pulse '+t)
  // Independently intersect the two visible quadrants at the index.
  const exposed=wrap(-outer+1e-8)%180<90
  const black=wrap(-inner+1e-8)%180<90
  assert.equal(dark,exposed && black)
  advance(light,1)
}
near(indicator(light).outer,22.5-360)
adjust(light,'entry',95)
adjust(light,'duration',75)
assert.equal(light.duration,50)
assert(indicator(light).dark)
light.a+=15
light.period=8685
assert(indicator(light).dark)
align(light,'orbit',162)
assert(!indicator(light).dark)
adjust(light,'duration',-1)
assert.equal(light.duration,0)
for(let u=0;u<360;u++)assert(!indicator({...light,u,offset:0}).dark)
console.log('Two orbits of wheel overlap, wrap, duration stops and shaft coupling passed')

import {mechanism,setStop,setDescent,moveMotor,indication,displayed} from './dist/landing.mjs'
for(const angle of [1,95,120,180]){
  const motor=mechanism()
  const orbit={...initial(),offset:15,a:-18}
  const reference={...orbit}
  setStop(motor,angle)
  setDescent(motor,0) // Reproduce the original angle-only display.
  motor.selected=true
  moveMotor(motor,angle/60)
  near(motor.travel,angle/2)
  assert.equal(indication(motor),'Advancing')
  setStop(motor,77)
  assert.equal(motor.angle,angle)
  advance(orbit,300)
  moveMotor(motor,10)
  near(motor.travel,angle)
  assert.equal(indication(motor),'At stop')
  near(physical(displayed(orbit,motor)).u,physical(orbit).u+angle)
  near(displayed(orbit,motor).a,orbit.a)
  motor.selected=false
  assert.equal(indication(motor),'Returning')
  advance(orbit,600)
  moveMotor(motor,10)
  advance(reference,900)
  assert.equal(indication(motor),'Earth')
  assert.deepEqual(displayed(orbit,motor),reference)
}
console.log('Landing offset, both stops and uninterrupted time passed')

import {basis,uv} from './dist/map.mjs'
// Check the actual texture lookup independently of the forward projection.
function checkCenter(view,lat,lon){
  const [x,y]=uv(basis(view),0,0)
  near(90-180*y,lat)
  near(wrap(360*x-180-lon+180)-180,0)
}
for(let i=0;i<fixtures.length;i++){
  const s=initial()
  advance(s,690*i)
  checkCenter(s,...fixtures[i])
}
const corrected={...initial(),offset:90}
checkCenter(physical(corrected),51+46/60,90)
align(corrected,'daily',-179.999)
checkCenter(physical(corrected),51+46/60,-179.999)
for(const travel of [0,30,75,120,180]){
  const view=physical(displayed(corrected,{...mechanism(),angle:180,travel}))
  const {lat,lon}=position(view)
  checkCenter(view,lat,lon)
  for(const [l,b] of [[90,50],[37.62,55.75],[-95.37,29.76],[139.69,35.68],[-179.99,-20]]){
    const [depth,x,y]=frame(view)([Math.cos(b*rad)*Math.cos(l*rad),Math.cos(b*rad)*Math.sin(l*rad),Math.sin(b*rad)])
    if(depth<=0)continue
    const [u,v]=uv(basis(view),x,y)
    near(u*360-180,l)
    near(90-v*180,b)
  }
}
console.log('Map centering, off-axis landmarks, date line and landing offsets passed')

import {turns,setTurns} from './dist/face.mjs'
const counter={...initial(),offset:0,turnBias:0}
advance(counter,1875)
setTurns(counter,999.9)
near(turns(counter),999.9)
advance(counter,552)
near(turns(counter),0)
advance(counter,5520)
near(turns(counter),1)
near(turns(displayed(counter,{...mechanism(),angle:135,travel:135})),1)
console.log('Revolution register initialization, rollover and motor isolation passed')

// A center-only test cannot detect a 90 degree rotation about the sightline.
// K2 film 00:15–22 and K3's horizontal shaft constrain the panel frame.
const landmark=(lon,lat=0)=>[Math.cos(lon*rad)*Math.cos(lat*rad),Math.sin(lon*rad)*Math.cos(lat*rad),Math.sin(lat*rad)]
const north=landmark(0,90)
for(const u of [0,90,180,270]){
  const view={u,a:0}
  const [depth,right,up]=frame(view)(north)
  near(right,-Math.cos((51+46/60)*rad))
  near(up,[1,0,-1,0][u/90]*Math.sin((51+46/60)*rad))
  near(depth,[0,1,0,-1][u/90]*Math.sin((51+46/60)*rad))
  const fix=position(view)
  const target=landmark(fix.lon,fix.lat)
  const later=frame({u:u+10,a:0})(target)
  near(later[1],0)
  near(later[2],-Math.sin(10*rad))
}
// K3 front photo, equatorial pass near 100 E. India appears upper
// left and Australia lower right. Reverse the seam on the other pass.
const plate=frame({u:0,a:100})
const india=plate(landmark(78,22)),australia=plate(landmark(134,-25))
assert(india[0]>0 && india[1]<0 && india[2]>0)
assert(australia[0]>0 && australia[1]>0 && australia[2]<0)
for(const u of [0,180]){
  const [,right,up]=frame({u,a:100-u})(landmark(110))
  assert(right*up*(u===0?1:-1)>0)
}
console.log('Horizontal shaft, vertical sweep, both seam slopes and specimen landmarks passed')
