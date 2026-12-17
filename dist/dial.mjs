import {indicator} from './shadow.mjs'
const get=id=>document.getElementById(id)
const marks=(count,step,major,radius,color,caption)=>{
  let svg=''
  for(let i=0;i<count;i++){
    const big=i%major===0
    svg+='<g transform="rotate('+i*step+')"><path stroke="'+color+'" stroke-width="'+(big?2:1.2)+'" d="M0 -'+radius+'v'+(big?12:6)+'"/>'
    if(big)svg+='<text y="'+(-radius+28)+'" fill="'+color+'">'+caption(i)+'</text>'
    svg+='</g>'
  }
  return svg
}
// Fixed scale is calibrated to the 92-minute reference orbit.
// Moving scale has 50 divisions per half turn, each worth 2% of an orbit.
get('minutes').innerHTML=marks(21,180/92,5,388,'#faefd4',i=>i)
get('percent').innerHTML=marks(100,3.6,5,348,'#ffffff',i=>i*2%100)
export function showShadow(s){
  const {dark,outer,inner}=indicator(s)
  for(const [id,angle] of [['mask',outer],['percent',outer],['sector',inner]]){
    get(id).setAttribute('transform','rotate('+angle+')')
  }
  for(const key of ['entry','duration']){
    const n=s[key]
    get(key).style.setProperty('--turn',n*3.6+'deg')
    get(key).setAttribute('aria-valuenow',n)
    get(key).setAttribute('aria-valuetext',n+' percent of an orbit')
    get(key+'Value').textContent=n.toFixed(1)+'%'
  }
  get('lighting').textContent=dark?'Shadow':'Sunlight'
}
