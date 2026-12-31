import { advance, matchDay, type Career } from "./career.ts";
import { post } from "./economy.ts";
import { learn, disciplines, used, capacity } from "./special.ts";
import { setPlan } from "./camp.ts";
export const sessions = ["Strength","Conditioning","Technique","Defense","Punch specialization","Footwork","Media","Weight preparation","Rest"];
export const intensities = ["Ringan", "Normal", "Tinggi"];
export const presets = ["Balanced","Technical","Power","Endurance","Fight preparation"];
const patterns = [
  [0,1,2,8,3,5,8],
  [2,4,3,8,5,4,8],
  [0,4,1,8,0,2,8],
  [1,5,1,8,3,1,8],
  [2,3,5,7,8,8,8],
];
type Plan = { preset?:number; slots:number[]; intensity:number; focus:number; progress:number[]; last:string; lastDay:number };
export function weekly(c: Career): Plan {
  if (!c.weeklyPlan || c.weeklyPlan.slots?.length !== 7 || c.weeklyPlan.progress?.length !== 6)
    c.weeklyPlan={preset:0,slots:[...patterns[0]],intensity:1,focus:0,progress:Array(6).fill(0),last:"Belum ada sesi",lastDay:0};
  return c.weeklyPlan;
}
export function autoPlan(c:Career, preset:number) {
  const p=weekly(c);
  if(preset<0)return;
  p.preset=preset;
  p.slots=[...(patterns[preset]??patterns[0])];
  p.intensity=preset===4?0:1;
}
export function changeSession(c:Career, day:number, session:number) {
  if (!Number.isInteger(day)||day<0||day>=7||!Number.isInteger(session)||session<0||session>=sessions.length) return false;
  const p=weekly(c); p.slots[day]=session;p.preset=-1;return true;
}
const important = (c:Career) => c.mail.filter(m => m.state==="Aktif" && ["Mandatory","Tantangan","Rematch"].includes(m.type) && m.deadline <= c.day+7);
export function advanceWeek(c:Career) {
  if(c.plus?.autoCoach)autoPlan(c,c.contract&&c.contract.date-c.day<=10?4:c.energy<50?3:c.style===1?2:1);
  const p=weekly(c), from=c.day, before=[...c.stats], cash=c.cash;
  if (c.retired||matchDay(c)) return {days:0, delta:before.map(()=>0), cost:0, reason:"Laga / karier selesai"};
  let reason="Jadwal selesai", completed=0;
  for(let d=0;d<7;d++){
    if(matchDay(c)){reason="Hari laga";break;}
    if(important(c).length){reason="Inbox: keputusan penting";break;}
    const s=p.slots[(c.day-1)%7], intensity=Math.max(0,Math.min(2,Math.floor(p.intensity)));
    const cost=[0,2,5][intensity], energy=[10,17,25][intensity];
    const recover=s===8 || c.injury>c.day || c.energy<energy+15 || c.contract?.date===c.day+1;
    if(recover || c.cash<cost){ advance(c,1,true); continue; }
    if(!post(c,"Latihan mingguan · "+sessions[s],-cost)) {advance(c,1,true);continue;}
    c.energy-=energy; c.xp+= [2,4,5][intensity]; completed++;
    // Attribute progress is accrued in fractions; high ability, age and
    // approaching potential reduce returns regardless of the training click rate.
    const primary=[0,2,4,3,-1,1,-1,-1][s];
    const gainAttr=(i:number,weight=1)=>{
      if(i<0||c.stats[i]>=95)return;
      const specialty=(c.coach===1?[1,3,4]:c.coach===2?[0,2,5]:[]).includes(i);
      const gain=[0.48,0.78,1.08][intensity] * weight * (1+c.gym*0.11+Number(specialty)*0.18+(c.plus?.assets.includes(4)?0.16:c.plus?.assets.includes(3)?0.08:0)) *
        Math.max(0.12,1-(c.stats[i]-40)/62) * (c.age>=30&&i!==4?0.65:1) *
        (c.stats[i]>=c.potential?0.35:1) * (0.65+Math.min(100,c.energy)*0.0035);
      p.progress[i]+=gain;
      const whole=Math.min(95-c.stats[i],Math.floor(p.progress[i]));
      c.stats[i]+=whole;p.progress[i]-=whole;
    };
    gainAttr(primary);
    if(s===1)gainAttr(5,0.35);
    if(s===4&&used(c.skills)<capacity)learn(c.skills,Math.max(0,Math.min(13,p.focus)),[1,2,3][intensity]);
    if(s===5)learn(c.skills,8,[1,1,2][intensity]);
    if(s===6)learn(c.skills,p.focus>=10?Math.min(13,p.focus):10,[1,2,3][intensity]);
    if(s===7) setPlan(c,intensity===2?1:0);
    if(c.gear>0)c.gear--;
    advance(c,1,false);
  }
  const delta=c.stats.map((n,i)=>n-before[i]);
  p.lastDay=c.day;
  p.last= `${c.day-from} hari, ${completed} latihan · ${delta.reduce((a,b)=>a+b,0)} atribut · ${reason}`;
  return {days:c.day-from,delta,cost:cash-c.cash,reason};
}
