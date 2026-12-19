import {wrap} from './orbit.mjs'

// Two identical 180° sectors. The white mask exposes a quadrant of
// each sector. Moving the inner wheel changes the overlap at egress.
export function indicator({u,offset,entry,duration}){
  // Small forward tolerance keeps accumulated pulse roundoff at entry on the dark side.
  const travel=(u+offset-entry*3.6)/2
  const phase=wrap(2*travel+1e-8)/3.6
  const dark=duration>0 && phase<duration
  return {dark,outer:-travel,inner:-travel+duration*1.8-90}
}
export function adjust(s,key,value){
  const v=Math.round(value*10)
  if(key==='entry')s.entry=((v%1000+1000)%1000)/10
  else if(key==='duration')s.duration=Math.min(500,Math.max(0,v))/10
  else throw new Error('Unknown wheel')
}
