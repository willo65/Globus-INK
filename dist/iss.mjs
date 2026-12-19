// Modern viewer only. Inputs are UTC milliseconds and NORAD 25544 TLEs.
// satellite.js 6.0.1 README sample, June 2019. Never used as a live fallback.
import {twoline2satrec,sgp4,eciToGeodetic,gstime} from './iss-sgp4.mjs'
import {stationView} from './stations.mjs'

export const exampleTLE = `1 25544U 98067A   19156.50900463  .00003075  00000-0  59442-4 0  9992
2 25544  51.6433  59.2583 0008217  16.4489 347.6017 15.51174618173442`
const hour=3600000
export const formatUTC=ms=>new Date(ms).toISOString().slice(0,19).replace('T',' ')+' UTC'
function checksum(line){
  let sum=0
  for(const ch of line.slice(0,68))sum+=ch==='-'?1:Number(ch)||0
  return String(sum%10)===line[68]
}
export function readISS(text){
  const lines=text.trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
  if(lines.length===3&&!/^[12] /.test(lines[0]))lines.shift()
  const [a,b]=lines
  if(lines.length!==2||!a.startsWith('1 25544U 98067A   ')||!b.startsWith('2 25544 '))
    throw Error('Use the two ISS element lines for NORAD 25544.')
  if(!lines.every(s=>s.length===69&&checksum(s))||!/^\d{5}\.\d{8}$/.test(a.slice(18,32)))
    throw Error('Check line lengths, spacing and checksums in the ISS elements.')
  const year=2000+Number(a.slice(18,20))
  const day=Number(a.slice(20,32))
  const epoch=Date.UTC(year,0,1)+(day-1)*86400000
  const period=1440/Number(b.slice(52,63))
  const record=twoline2satrec(a,b)
  if(day<1||epoch>=Date.UTC(year+1,0,1)||record.error||
     !(period>86&&period<99&&record.inclo>.87&&record.inclo<.93&&record.ecco<.02))
    throw Error('These elements are outside the expected ISS orbit.')
  const orbit={record,epoch,period}
  positionAt(orbit,epoch)
  return orbit
}
export function checkAge({epoch},now){
  if(now-epoch>48*hour)throw Error('Elements over 48 hours old. Load newer data.')
  if(epoch-now>6*hour)throw Error('Epoch over six hours ahead. Check your clock or data.')
}
export async function getISS(signal){
  const response=await fetch('https://api.wheretheiss.at/v1/satellites/25544/tles',
    {signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
  if(!response.ok)throw Error('ISS service returned HTTP '+response.status+'. Try again later.')
  const data=await response.json()
  if(String(data.id)!=='25544'||!data.line1||!data.line2)throw Error('Missing ISS elements.')
  return readISS(data.line1+'\n'+data.line2)
}
// satellite.js returns TEME km and km/s. Convert at the requested instant.
export function positionAt({record,epoch},ms){
  const result=sgp4(record,(ms-epoch)/60000)
  if(!result)throw Error('Unable to propagate these elements.')
  const {position,velocity:{x,y,z}}=result
  const {latitude:lat,longitude:lon,height}=eciToGeodetic(position,gstime(new Date(ms)))
  const speed=Math.hypot(x,y,z)
  if(![lat,lon,height,speed].every(Number.isFinite)||height<100||height>800)
    throw Error('ISS position outside the expected range.')
  const c=Math.cos(lon),s=Math.sin(lon),h=Math.cos(lat),k=Math.sin(lat)
  return {lat:lat*180/Math.PI,lon:lon*180/Math.PI,height,speed,
    center:[h*c,h*s,k],east:[-s,c,0],north:[-k*c,-k*s,h]}
}
export function trackAt(orbit,ms){
  const fix=positionAt(orbit,ms)
  const view=stationView(fix)
  const points=[]
  for(let seconds=-900;seconds<=900;seconds+=30){
    const [depth,x,y]=view(positionAt(orbit,ms+seconds*1000).center)
    points.push({seconds,depth,x,y})
  }
  return {fix,view,points}
}
