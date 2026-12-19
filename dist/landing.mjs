// Display motor only. These are exhibit settings, not measured limits.
// The presentation clock keeps travel visible at any orbit playback rate.
export const motorRate=30
export function mechanism(){
  return {angle:120,travel:0,selected:false}
}
export function setStop(m,value){
  if(m.selected || m.travel!==0)return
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
// The daily shaft keeps tracking. No unverified descent-time correction.
export function displayed(s,m){
  return {...s,offset:s.offset+m.travel}
}
