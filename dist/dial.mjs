import {indicator} from './shadow.mjs'
const get=id=>document.getElementById(id)

// The right-hand zero is "now". Both rims and the fixed glass use
// the same projection. The 92-minute calibration is an exhibit choice.
export const xAt=pct=>129.5-228*Math.sin((pct-1000/92)*Math.PI/100)
const minuteX=m=>xAt(100*m/92)
let fixed=''
for(let m=0;m<=20;m+=5){
  const x=minuteX(m)
  fixed+='<path stroke="#a43522" stroke-width="1.8" d="M'+x+' 15v6"/>'
  fixed+='<text x="'+x+'" y="33">'+m+'</text>'
}
get('minutes').innerHTML=fixed

// Project each exposed arc of the two nested discs into the window.
// The outer ivory quadrants hide the inner wheel for half a cycle.
// At the start of shadow the dark rim reads the set duration, then
// counts down toward its own zero at the light boundary (K3, note 9).
export function windowBand({outer,inner}){
  const phase=(-outer/1.8%100+100)%100
  const duration=50+(inner-outer)/1.8
  let rim='',marks=''
  function arc(from,to,dark,zero=to){
    if(to<=from+1e-8 || to< -10 || from>32)return
    const left=xAt(Math.min(to,32)),right=xAt(Math.max(from,-10))
    const ink=dark?'#72b4e4':'#2b5575'
    if(dark)rim+='<rect x="'+left+'" width="'+(right-left)+'" height="35" fill="#171b1c"/>'
    for(let n=0;n<50;n+=2){
      const t=zero-n
      if(t<from+1e-8 || t>to+1e-8 || t< -10 || t>32)continue
      const x=xAt(t)
      marks+='<path stroke="'+ink+'" stroke-width="1.4" d="M'+x+' 17v-'+(n%10?4:6)+'"/>'
      if(n%10===0 && (n!==0 || to-from>=1.6))marks+='<text fill="'+ink+'" x="'+x+'" y="11">'+n+'</text>'
    }
  }
  for(const start of [-phase,100-phase]){
    arc(start-50,start,false)
    arc(start,start+duration,true)
    // Exposed ivory on the inner disc shares its own zero with the dark arc.
    arc(start+duration,start+50,false,start+duration+50)
  }
  return {rim,marks}
}
export function showShadow(s){
  const wheels=indicator(s)
  const {rim,marks}=windowBand(wheels)
  get('rim').innerHTML=rim
  get('percent').innerHTML=marks
  for(const key of ['entry','duration']){
    const n=s[key]
    get(key).style.setProperty('--turn',n*3.6+'deg')
    get(key).setAttribute('aria-valuenow',n)
    get(key).setAttribute('aria-valuetext',n+' percent of an orbit')
    get(key+'Value').textContent=n.toFixed(1)+'%'
  }
  get('lighting').textContent=wheels.dark?'Shadow':'Sunlight'
}
