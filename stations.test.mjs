import assert from 'node:assert/strict'
import {frame,physical,align,advance,wrap} from './dist/orbit.mjs'
import {mechanism,displayed} from './dist/landing.mjs'
import {basis,projectionMatrix,uv} from './dist/map.mjs'
import {stations,firstStation,projectStations,pickStation,stationView,radius} from './dist/stations.mjs'

const near=(x,y)=>assert(Math.abs(x-y)<1e-7,x+' vs '+y)
assert(stations.some(s=>s.id===firstStation),'Choose an opening station from 1 through 9')
assert.deepEqual(stations.map(s=>s.id),[1,2,3,4,5,6,7,8,9])
assert.deepEqual(stations.filter(s=>s.ship).map(s=>s.id),[8,9])
// Independent ordering, Soviet navigation study table 1.
const locations=[
  ['АСК',9,16.4,-87.3],['КЮГ',8,44.6,-59.6],['ЕВТ',6,45.2,33.4],
  ['ТБЛ',2,41.6,45.2],['ДЖС',7,45.7,63.5],['КЛП',3,58.2,82.9],
  ['УЛД',4,51.8,107.6],['УСК',5,43.9,131.6],['ППК',1,53,158.7]
]
for(const [code,id,lat,lon] of locations){
  const s=stations.find(s=>s.code===code)
  assert.deepEqual([s.id,s.lat,s.lon],[id,lat,lon])
}
near(127*radius,4)
console.log('Seven land stations and two ship positions match the reference table')

function checkTexture(m,mark,zoom){
  const [u,v]=uv(m,mark.x/(480*zoom),-mark.y/(480*zoom))
  near(wrap(u*360-180-mark.site.lon+180)-180,0)
  near(90-180*v,mark.site.lat)
}
for(const station of stations){
  const project=stationView(station)
  for(const zoom of [1,2,3]){
    const marks=projectStations(project,zoom)
    const center=marks.find(m=>m.site===station)
    near(center.x,0)
    near(center.y,0)
    near(center.scale,480*zoom*4/127)
    center.axes.forEach((n,i)=>near(n,[1,0,0,1][i]))
    assert.equal(pickStation(marks,0,0,16),station)
    assert.equal(pickStation(marks,900,900,16),undefined)
    for(const mark of marks)checkTexture(projectionMatrix(project),mark,zoom)
  }
  const opposite=v=>project(v).map(x=>-x)
  assert(!projectStations(opposite,1).some(m=>m.site===station))
}
console.log('North-up centers, hit testing, three zoom levels and hidden hemisphere passed')

const seen=new Set()
for(const lon of [-179.9,0,90,179.9]){
  const s={period:9200,u:0,time:0,offset:0,a:0}
  align(s,'orbit',15)
  align(s,'daily',lon)
  for(let step=0;step<92;step++){
    const before={...s}
    for(const travel of [0,74,120]){
      const actual=physical(displayed(s,{...mechanism(),travel}))
      const project=frame(actual),m=basis(actual)
      for(const mark of projectStations(project,1)){
        const [a,b,c,d]=mark.axes
        const depth=project(mark.site.center)[0]
        assert(depth>0)
        near(a*d-b*c,depth)
        checkTexture(m,mark,1)
        seen.add(mark.site.id)
      }
    }
    assert.deepEqual(s,before)
    advance(s,60)
  }
}
assert.equal(seen.size,9)
console.log('Sticker registration through orbital motion, manual alignment, date line and landing passed')
