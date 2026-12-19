// Display motor only. These are exhibit settings, not measured limits.
// The presentation clock keeps travel visible at any orbit playback rate.
export const motorRate=30
export function mechanism(){
  return {angle:120,travel:0,selected:false,descent:2400}
}
export function setStop(m,value){
  if(m.selected || m.travel!==0 || !Number.isFinite(value))return
  m.angle=Math.min(180,Math.max(1,Math.round(value)))
}
export function moveMotor(m,seconds){
  const goal=m.selected?m.angle:0
  const step=motorRate*seconds
  m.travel=m.travel<goal?Math.min(goal,m.travel+step):Math.max(goal,m.travel-step)
}
export function indication(m){
  if(!m.selected)return m.travel===0?'Earth':'Returning'
  return m.travel===m.angle?'At stop':'Advancing'
}
// The duration is an exhibit input in seconds, independent of the stop.
// S1 p. 31 describes terrestrial spin during descent. Use a mean sidereal
// day here. orbit.mjs already accounts for nodal drift while tracking.
const siderealDay=86164.09054
export function setDescent(m,seconds){
  if(m.selected || m.travel!==0 || !Number.isFinite(seconds))return
  m.descent=Math.max(0,Math.min(5999,Math.round(seconds)))
}
export function westward(m,travel=m.travel){
  // Linear coupling during motor travel is inferred, not measured.
  return 360*m.descent/siderealDay*(travel/m.angle)
}
export function displayed(s,m,travel=m.travel){
  // Recompute from the live shafts even on reversal. Never integrate a
  // second clock or write the predicted position back to the orbit.
  return {...s,offset:s.offset+travel,a:s.a-westward(m,travel)}
}
