import { ownership } from "./universe.ts";
import { proFight } from "./ranking.ts";
import { agencies } from "./management.ts";
import { arenas } from "./roster.ts";
import type { Career, Deal } from "./career.ts";
import { month, post } from "./economy.ts";
export type StaffRole = "cutman"|"manager";
export type Staff = {id:number;name:string;age:number;nation:string;reputation:number;quality:number;trait:string;salary:number;role:StaffRole};
export const staff:Staff[] = [
  {id:0,name:"Adi Siregar",age:45,nation:"ID",reputation:30,quality:40,trait:"Loyal",salary:22,role:"cutman"},
  {id:1,name:"Mason Reed",age:38,nation:"GB",reputation:65,quality:71,trait:"Profesional",salary:58,role:"cutman"},
  {id:2,name:"Elias Grant",age:51,nation:"US",reputation:90,quality:89,trait:"Ambisius",salary:135,role:"cutman"},
  {id:3,name:"Nadia Sim",age:31,nation:"SG",reputation:28,quality:44,trait:"Pragmatis",salary:24,role:"manager"},
  {id:4,name:"Lena Ortiz",age:38,nation:"ES",reputation:66,quality:72,trait:"Profesional",salary:64,role:"manager"},
  {id:5,name:"Amir Saleh",age:49,nation:"EG",reputation:88,quality:90,trait:"Ambisius",salary:145,role:"manager"}
];
export const nicknames=["","The Highlander","Iron Fist","The Ghost","The Comeback King","The Prodigy","The Technician","The People's Champion"];
export const properties=[
  {name:"Apartemen kecil",cost:650,upkeep:25,perk:"Pemulihan +2"},
  {name:"Rumah nyaman",cost:2600,upkeep:95,perk:"Pemulihan +4"},
  {name:"Pakaian premium",cost:180,upkeep:9,perk:"Citra +2"},
  {name:"Studio latihan",cost:1450,upkeep:58,perk:"Efisiensi latihan +8%"},
  {name:"Gym pribadi",cost:4800,upkeep:180,perk:"Efisiensi latihan +16%"},
  {name:"Brand merchandise",cost:720,upkeep:45,perk:"Pendapatan bulanan dari fans"},
];
type StaffContract={id:number;until:number;due:number;salary:number;relation:number};
export type ContractRecord={id:string;name:string;day:number;date:number;status:string;purse:number;fee:number;bonus:number;kind:string};
type CardFight={left:number;right:number;division:number;leftName:string;rightName:string;result:string};
export type EventCard={date:number;position:string;arena:string;promoter:string;fights:CardFight[];resolved:boolean};
export type CareerPlus={card?:EventCard;autoCoach?:boolean;nickname:string;sentiment:number;social:string[];cutman:StaffContract|null;manager:StaffContract|null;assets:number[];lastMonth:number;contracts:ContractRecord[];lastResult:string;winStreak:number;};
export function extra(c:Career):CareerPlus {
  const migrated=!c.plus;
  const p=c.plus??=( {nickname:"",sentiment:50,social:[],cutman:null,manager:null,assets:[],lastMonth:month(c.day),contracts:[],lastResult:"",winStreak:0} );
  if(migrated&&c.contract){const t=c.contract; const f=(c.pro?c.world[c.div].pool:c.amateurs).find(x=>x.id===t.foe);p.contracts.push({id:[t.foe,t.date,c.cycle].join("-"),name:f?.name??"Lawan",day:c.day,date:t.date,status:"Aktif",purse:t.purse,fee:t.share??0,bonus:t.bonus,kind:t.kind});}
  return p;
}
const clamp=(v:number)=>Math.max(0,Math.min(100,v));
export function chooseNickname(c:Career,i:number) {
  if(!Number.isInteger(i)||i<0||i>=nicknames.length)return false;
  extra(c).nickname=nicknames[i];return true;
}
export function recruit(c:Career,id:number) {
  const f=staff.find(f=>f.id===id);if(!f||c.retired||c.rep<f.reputation-30)return false;
  const p=extra(c);if(p[f.role]?.id===id)return false;
  if(!post(c,"Kontrak "+f.name,-f.salary))return false;
  p[f.role]={id,until:c.day+182,due:c.day+7,salary:f.salary,relation:50};return true;
}
export function releaseStaff(c:Career,role:StaffRole) {
  const p=extra(c),contract=p[role]; if(!contract)return false;
  if(c.day<contract.until&&!post(c,"Terminasi staf",-contract.salary*2))return false;
  p[role]=null;return true;
}
export function buyAsset(c:Career,id:number) {
  const p=extra(c),a=properties[id];
  if(!a||p.assets.includes(id)||!post(c,"Beli "+a.name,-a.cost))return false;
  if(id===1)p.assets=p.assets.filter(x=>x!==0);
  if(id===4)p.assets=p.assets.filter(x=>x!==3);
  p.assets.push(id);if(id===2)p.sentiment=clamp(p.sentiment+2);
  return true;
}
export const staffQuality=(c:Career,role:StaffRole)=>staff.find(f=>f.id===c.plus?.[role]?.id)?.quality??0;
export function staffPortrait(id:number) {
  const skin=["#c18a59","#dbad82","#82543d","#bb8158","#dfb987","#9f6548"][id%6];
  const hair=["#292336","#32252d","#aeb2bb","#27263b","#732d30","#13151c"][id%6];
  const shirt=id<3?"#dfebf5":"#35405c";
  return `<svg class="staff-portrait" viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges"><rect width="32" height="32" fill="#252b3c"/><path fill="#151827" d="M7 32V26h4v-5h10v5h4v6z"/><path fill="${shirt}" d="M4 32v-5h5v-4h14v4h5v5z"/><path fill="${skin}" d="M9 8h14v3h2v10h-4v3H11v-3H7V11h2z"/><path fill="${hair}" d="M8 6h16v7h-4V9H12v4H8z"/><path fill="#1c1922" d="M10 14h4v2h-4zM18 14h4v2h-4zM13 20h6v1h-6z"/><path fill="#f5dfc1" d="M11 10h9v1h-9z"/><path fill="#dcad52" d="M15 26h2v6h-2z"/></svg>`;
}
export function recommend(c:Career,deals:Deal[]) {
  if(!c.plus?.manager||!deals.length)return 0;
  const p=c.world[c.div].pool,quality=staffQuality(c,"manager");
  const score=(t:Deal)=> t.mandatory?1e8:t.purse*(1-(t.share??0)/100)+t.bonus*.35+t.belts.length*400-Math.max(0,(p.find(f=>f.id===t.foe)?.rating??c.rating)-c.rating)*(1.4-quality/100);
  let i=0;for(let n=1;n<deals.length;n++)if(score(deals[n])>score(deals[i]))i=n;
  return i;
}
export function tickPlus(c:Career){
  const p=c.plus;if(!p)return;
  const e=p.card;
  if(e&&!e.resolved&&e.date<=c.day){
    e.resolved=true;
    for(const match of e.fights){
      const pool=c.world[match.division].pool,a=pool.find(x=>x.id===match.left),b=pool.find(x=>x.id===match.right);
      if(!a||!b||a.readyDay>c.day||b.readyDay>c.day||a.condition<65||b.condition<65||ownership(c,match.division,a.id)||ownership(c,match.division,b.id)){
        match.result="Dibatalkan · tidak siap";continue;
      }
      const result=proFight(c,a,b);
      match.result=result.win===0?"Draw":(result.win>0?a.name:b.name)+" · "+(result.ko?"KO":"PTS");
    }
  }
  for(const role of ["cutman","manager"] as const){
    const t=p[role];if(!t)continue;
    if(c.day>=t.until||c.day>=t.due&&!post(c,"Gaji "+role,-t.salary,true)){p[role]=null;continue;}
    if(c.day>=t.due)t.due=c.day+7;
  }
  if(month(c.day)>p.lastMonth){
    for(const id of [...p.assets]){
      const a=properties[id];
      if(!post(c,"Perawatan "+a.name,-a.upkeep,true))p.assets=p.assets.filter(i=>i!==id);
    }
    if(p.assets.includes(5))post(c,"Merchandise",Math.max(0,Math.floor(c.fans*(.003+p.sentiment*.00012))));
    if(c.day-c.lastDay>90)p.sentiment=clamp(p.sentiment-2);
    p.lastMonth=month(c.day);
    // Stories follow performance and actual obligations, with monthly cadence.
    for(const role of ["cutman","manager"] as const){
      const t=p[role];
      if(t){t.relation=clamp(t.relation+(p.lastResult==="W"?3:c.day-c.lastDay>120?-4:0));
      if(t.relation<35)p.social.unshift("H"+c.day+" · Tim: "+role+" mengharapkan jadwal dan hasil yang lebih stabil.");}
    }
    if(c.contract&&c.energy<35)p.social.unshift("H"+c.day+" · Coach: Kurangi intensitas menjelang laga. Kesiapan rendah.");
    p.social=p.social.slice(0,30);
  }
}
export function recordSigning(c:Career,t:Deal,name:string) {
  const p=extra(c),id=[t.foe,t.date,c.cycle].join("-");
  if(p.contracts.some(x=>x.id===id))return;
  p.contracts.unshift({id,name,day:c.day,date:t.date,status:"Aktif",purse:t.purse,fee:t.share??0,bonus:t.bonus,kind:t.kind});
  const stage=t.belts.length||c.rep>=65?"Main Event":c.rep>=25||t.regional?"Co-Main Event":"Undercard";
  const available=c.world[c.div].pool.filter(f=>f.id!==t.foe && f.readyDay<=t.date && f.condition>=65&&!ownership(c,c.div,f.id)).sort((a,b)=>a.lastDay-b.lastDay);
  const fights:CardFight[]=[];
  if(c.pro)for(let i=0;i<Math.min(4,available.length-1);i+=2){
    const a=available[i],b=available[i+1];
    fights.push({left:a.id,right:b.id,division:c.div,leftName:a.name,rightName:b.name,result:"Dijadwalkan"});
  }
  p.card={date:t.date,position:c.pro?stage:"Amateur Tournament",arena:arenas[t.belts.length?2:c.pro?1:0],promoter:c.pro?(agencies[c.agency]?.name??"Promotor Lokal"):"Gym lokal",fights,resolved:false};
}
export function finishStory(c:Career,r:number,method:string,opponent:string,t:Deal) {
  const p=extra(c),ko=method.endsWith("KO"),last=p.lastResult;
  const ct=p.contracts.find(x=>x.id===[t.foe,t.date,c.cycle].join("-"));
  if(ct)ct.status="Selesai";
  p.winStreak=r>0?p.winStreak+1:0;
  p.lastResult=r>0?"W":r<0?"L":"D";
  p.sentiment=clamp(p.sentiment+(r>0?(ko?7:4):r<0?-3:0)+(t.belts.length&&r>0?4:0));
  const line=r>0?ko?`Fans: "${c.name} meraih ${method} melawan ${opponent}!"`:
    `Fans: "Kemenangan atas ${opponent} lewat keputusan juri."`:r<0?`Fans: "Kekalahan melawan ${opponent}. Kami tunggu comeback."`:`Fans: "Laga melawan ${opponent} berakhir imbang."`;
  p.social.unshift("H"+c.day+" · "+line);
  if(last==="L"&&r>0)p.social.unshift("H"+c.day+" · Media: Petinju bangkit setelah kekalahan terakhir.");
  if(p.winStreak>=3&&ko&&!p.nickname)p.nickname="Iron Fist";
  else if(last==="L"&&r>0&&!p.nickname)p.nickname="The Comeback King";
  p.social=p.social.slice(0,30);
}

export function negotiatedPurse(c:Career,deal:Deal,requested:boolean) {
  if(!requested||!c.pro||deal.purse<=0)return deal.purse;
  const leverage=c.rep*.42+c.skills[12]*.23+staffQuality(c,"manager")*.3;
  const resistance=26+(deal.foe%11)*2+(deal.belts.length?7:0);
  return leverage>=resistance?Math.floor(deal.purse*(1+Math.min(.12,leverage/600))):deal.purse;
}

export function cardReserved(c:Career,id:number){
  const e=c.plus?.card;
  return !!e&&!e.resolved&&e.date>=c.day&&e.fights.some(x=>x.left===id||x.right===id);
}
