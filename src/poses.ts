// Authored whole-body action curves sampled against the combat clock.
// Each tuple: time, extension, load, torso turn, level change, weight shift.
// Time 0..1 is windup, 1..2 is recovery; contact is always at 1.
type Key = [number,number,number,number,number,number];
const keys:Key[][] = [
  [[0,0,0,0,0,0],[.25,.02,.25,-.15,0,-.22],[.65,.64,.08,.4,0,.36],[1,1,0,.6,0,.7],[1.25,.78,0,.45,0,.56],[1.68,.16,0,.1,0,.14],[2,0,0,0,0,0]],
  [[0,0,0,0,0,0],[.3,.05,.85,-.58,.05,-.42],[.62,.4,.42,.25,.04,.15],[1,1,0,1,.04,.98],[1.22,.82,0,.72,.03,.8],[1.7,.18,0,.12,0,.2],[2,0,0,0,0,0]],
  [[0,0,0,0,0,0],[.32,.02,1,-.82,.12,-.48],[.63,.48,.5,.4,.11,.25],[1,1,0,1,.05,.9],[1.24,.92,0,.88,.05,.75],[1.68,.22,0,.25,.05,.25],[2,0,0,0,0,0]],
  [[0,0,0,0,0,0],[.34,.04,1,-.45,.72,-.45],[.65,.38,.62,.12,.52,.1],[1,1,0,.82,-.14,.86],[1.22,.9,0,.6,-.08,.7],[1.72,.12,0,.16,.05,.2],[2,0,0,0,0,0]],
];
const ease=(t:number)=>t*t*(3-2*t);
const clamp=(t:number)=>Math.max(0,Math.min(1,t));
export const posePunch=(move:number,age:number,prep:number,end:number)=>{
  const t=age<prep?clamp(age/Math.max(.001,prep)):1+clamp((age-prep)/Math.max(.001,end-prep));
  const list=keys[move]??keys[0];
  const i=list.findIndex(v=>v[0]>=t);
  const from=list[Math.max(0,i-1)], to=list[Math.max(0,i)];
  const e=from===to?0:ease(clamp((t-from[0])/(to[0]-from[0])));
  const v=(n:number)=>from[n]+(to[n]-from[n])*e;
  return {extend:v(1),load:v(2),turn:v(3),level:v(4),transfer:v(5)};
};
