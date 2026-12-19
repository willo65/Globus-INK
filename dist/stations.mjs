// Choose the sticker shown when the Stations viewer opens (1–9).
export const firstStation = 1

import {rad} from './orbit.mjs'

// Sticker numbers come from the photographed globe. Locations are from
// Bazhinov & Yastrebov, table 1. See docs/research/stations.md.
export const stations = [
  [1,'ППК','Petropavlovsk-Kamchatsky','Kamchatka',53.0,158.7],
  [2,'ТБЛ','Tbilisi','Caucasus',41.6,45.2],
  [3,'КЛП','Kolpashevo','Western Siberia',58.2,82.9],
  [4,'УЛД','Ulan-Ude','Lake Baikal',51.8,107.6],
  [5,'УСК','Ussuriysk','Pacific coast region',43.9,131.6],
  [6,'ЕВТ','Yevpatoria','Crimea',45.2,33.4],
  [7,'ДЖС','Dzhusaly','Kazakh steppe',45.7,63.5],
  [8,'КЮГ','Kosmonavt Yuri Gagarin','Nova Scotia',44.6,-59.6],
  [9,'АСК','Akademik Sergei Korolev','Honduras',16.4,-87.3]
].map(([id,code,name,region,lat,lon])=>{
  const c=Math.cos(lon*rad),s=Math.sin(lon*rad)
  const h=Math.cos(lat*rad),k=Math.sin(lat*rad)
  return {id,code,name,region,lat,lon,ship:id>=8,
    center:[h*c,h*s,k],east:[-s,c,0],north:[-k*c,-k*s,h]}
})

// A north-up inspection camera, independent of the two instrument shafts.
export function stationView({center,east,north}){
  return ([x,y,z])=>[center,east,north].map(v=>v[0]*x+v[1]*y+v[2]*z)
}

// 4 mm paper discs on a roughly 127 mm globe. Project the local east
// and north vectors with the map, so ink and paper turn and foreshorten.
export const radius=4/127
export function projectStations(project,zoom){
  const scale=480*zoom
  const marks=[]
  for(const site of stations){
    const [depth,x,y]=project(site.center)
    if(depth<=0 || Math.hypot(x,y)>1/zoom+radius)continue
    const [,ex,ey]=project(site.east),[,nx,ny]=project(site.north)
    marks.push({site,x:x*scale,y:-y*scale,scale:scale*radius,
      axes:[ex,-ey,-nx,ny]})
  }
  return marks
}

export function pickStation(marks,x,y,tolerance){
  const dist=m=>Math.hypot(m.x-x,m.y-y)
  let best
  for(const m of marks){
    if(dist(m)<=Math.max(tolerance,m.scale) && (!best||dist(m)<dist(best)))best=m
  }
  return best?.site
}

// Hand-drawn strokes on a local 100-unit square. Slight variations in
// placement and cut stay fixed to each disc through the whole orbit.
const ink=[
  'M-9 -19 L3 -29 Q5 -4 4 28',
  'M-15 -16 C-14 -35 16 -35 15 -15 Q15 -5 -15 25 L16 26',
  'M-15 -26 L13 -27 L-3 -4 C19 -9 22 21 5 26 Q-10 30 -16 18',
  'M9 28 L8 -27 L-18 10 L18 10',
  'M14 -26 L-10 -27 L-14 -3 C-1 -12 18 -7 15 13 C13 31 -9 33 -16 19',
  'M10 -27 C-8 -21 -23 4 -12 21 C-2 36 21 24 14 7 Q6 -9 -13 3',
  'M-17 -26 L16 -26 Q-3 -2 -5 28',
  'M0 -2 C-29 -14 -9 -37 7 -27 C26 -13 -9 -4 -14 8 C-22 34 16 35 15 14 Q15 5 0 -2',
  'M-9 27 C10 16 23 -16 9 -25 C-9 -37 -25 -15 -10 -2 Q0 5 13 -5'
]
const pens=new Map()
export function paintStations(c,marks){
  for(const {site:{id},x,y,scale,axes} of marks){
    const r=scale/50
    c.save()
    c.translate(x,y)
    c.transform(...axes,0,0)
    c.scale(r,r)
    c.rotate([0,-4,7,-5,-8,-3,6,2,-6,4][id]*rad)
    c.beginPath()
    for(let i=0;i<48;i++){
      const t=i*Math.PI/24
      const edge=49+.7*Math.sin(3*t+id)+.5*Math.sin(7*t-id)
      c.lineTo(edge*Math.cos(t),edge*Math.sin(t))
    }
    c.closePath()
    c.fillStyle=id%3===0?'#e6dec9':'#eee7d7'
    c.fill()
    c.strokeStyle='#574733ab'
    c.lineWidth=2.8
    c.stroke()
    c.lineWidth=9.5
    c.strokeStyle='#261e1c'
    c.lineCap='round'
    c.lineJoin='round'
    if(!pens.has(id))pens.set(id,new Path2D(ink[id-1]))
    c.stroke(pens.get(id))
    c.restore()
  }
}
