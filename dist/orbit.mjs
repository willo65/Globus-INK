export const rad=Math.PI/180, tilt=(51+46/60)*rad, daily=84952
export const wrap=x=>((x%360)+360)%360
export function advance(state,pulses){
  state.time+=pulses
  state.u+=360*pulses/(state.period*.6)
  state.a-=360*pulses/daily
}
export function position({u,a}){
  const s=Math.sin(u*rad)
  return {lat:Math.asin(Math.sin(tilt)*s)/rad,
    lon:wrap(a+Math.atan2(Math.cos(tilt)*s,Math.cos(u*rad))/rad)}
}
// Earth-fixed vector into the orbit frame. X points at the viewer.
export function frame({u,a}){
 const c=Math.cos(a*rad),s=Math.sin(a*rad),h=Math.cos(tilt),k=Math.sin(tilt)
 const p=Math.cos(u*rad),q=Math.sin(u*rad)
 return ([x,y,z])=>{
   const X=c*x+s*y,Y=c*y-s*x,B=h*Y+k*z
   return [p*X+q*B,p*B-q*X,h*z-k*Y]
 }
}
