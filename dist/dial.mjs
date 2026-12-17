import {indicator} from './shadow.mjs'
const get=id=>document.getElementById(id)
// Project the perimeters of the nested wheels into the narrow slot.
// Mirror the projection for both scales so ticks retain the same index.
const xAt=deg=>129.5+300*Math.sin((deg-1800/92)*Math.PI/180)
let fixed=''
for(let minute=0;minute<=20;minute++){
  const x=xAt(180*minute/92)
  fixed+='<path stroke="#82332a" d="M'+x+' 18v'+(minute%5?3:5)+'"/>'
  if(minute%5===0)fixed+='<text x="'+x+'" y="34">'+minute+'</text>'
}
get('minutes').innerHTML=fixed
function band(outer){
  const phase=((-outer%180)+180)%180/1.8
  const start=Math.floor(phase/2)*2
  let ticks=''
  for(let i=start-4;i<=start+28;i+=2){
    const x=xAt((i-phase)*1.8)
    const n=(i+100)%100
    ticks+='<path stroke="white" d="M'+x+' 18v-4"/>'
    if(n%10===0)ticks+='<text fill="white" x="'+x+'" y="13">'+n+'</text>'
  }
  get('percent').innerHTML=ticks
}
export function showShadow(s){
  const {dark,outer,inner}=indicator(s)
  for(const [id,angle] of [['mask',outer],['sector',inner]]){
    get(id).setAttribute('transform','rotate('+angle+')')
  }
  band(outer)
  for(const key of ['entry','duration']){
    const n=s[key]
    get(key).style.setProperty('--turn',n*3.6+'deg')
    get(key).setAttribute('aria-valuenow',n)
    get(key).setAttribute('aria-valuetext',n+' percent of an orbit')
    get(key+'Value').textContent=n.toFixed(1)+'%'
  }
  get('lighting').textContent=dark?'Shadow':'Sunlight'
}
