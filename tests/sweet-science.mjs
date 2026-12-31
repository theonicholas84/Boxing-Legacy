import { test } from "node:test";
import assert from "node:assert/strict";
import { Boxer } from "../src/engine.ts";
import { Quick, makeBout } from "../src/match.ts";
import { scorePressure } from "../src/ai.ts";
import { fresh, sign, card } from "../src/career.ts";
test("career rules ignore Quick Fight difficulty setting", () => {
  const c = fresh();
  assert.ok(sign(c, 0));
  for (const d of [0, 1, 2]) {
    const fight = card(c, d);
    assert.equal(fight.careerRules, true);
    assert.equal(fight.difficulty, 1);
    const b = makeBout(fight);
    assert.equal(b.difficulty, 1);
    assert.ok(b.a.fairTiming && b.b.fairTiming);
  }
  const q = new Quick();
  q.difficulty = 2;
  assert.equal(makeBout(q.card).difficulty, 2);
});
test("identical career attributes have equal attack preparation, cost, damage and recovery", () => {
  const a = new Boxer([60,60,60,60,60,60]);
  const b = new Boxer([60,60,60,60,60,60]);
  a.fairTiming = b.fairTiming = true;
  for (let i = 0; i < 4; i++) {
    a.set("idle"); b.set("idle"); a.sp = b.sp = 100;
    a.clearChain(); b.clearChain();
    assert.ok(a.act(i, false));
    assert.ok(b.act(i, true, false, 0.34));
    for (const k of ["prep","end","power","sp"]) assert.equal(a[k], b[k]);
  }
});
test("AI score estimate responds to visible performance and remaining rounds", () => {
  const q = new Quick(), b = makeBout({...q.card, careerRules:true});
  assert.equal(scorePressure(b), 0);
  b.a.damage = 45;
  const early = scorePressure(b);
  b.round = b.rounds; b.time = 5;
  assert.ok(scorePressure(b) > early);
  b.b.damage = 90;
  assert.ok(scorePressure(b) < 0);
});
import { weekly, advanceWeek, autoPlan, changeSession } from "../src/weekly.ts";
import { load,persist } from "../src/storage.ts";
test("weekly plan advances calendar, accrues progress, and persists without adding days on edit", () => {
  const c=fresh(), start=c.day;
  autoPlan(c,1);
  assert.equal(c.day,start);
  assert.ok(changeSession(c,0,0));
  assert.equal(c.day,start);
  const result=advanceWeek(c);
  assert.equal(result.days,7);
  assert.ok(c.energy>=0&&c.energy<=100);
  assert.ok(c.cash>=0);
  const store=new Map(), storage={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)};
  persist(storage,c);
  const migrated=load(storage);
  assert.deepEqual(weekly(migrated),weekly(c));
});
test("weekly plan stops at the booked amateur match", () => {
  const c=fresh();
  assert.ok(sign(c,0));
  const date=c.contract.date;
  advanceWeek(c);
  assert.ok(c.day<=date);
  if(c.day===date) assert.equal(advanceWeek(c).days,0);
});
import { posePunch } from "../src/poses.ts";
test("authored animation meets the combat impact and returns to guard",()=>{
  for(let move=0;move<4;move++){
    const start=posePunch(move,0,.2,.5), impact=posePunch(move,.2,.2,.5), end=posePunch(move,.5,.2,.5);
    assert.equal(start.extend,0);assert.equal(impact.extend,1);assert.equal(end.extend,0);
    assert.equal(end.turn,0);
  }
});
test("doctor decision only follows a medical pause, on either corner",()=>{
  for(const side of ["a","b"]){
    const b=makeBout(new Quick().card);
    b.reset();const p=b[side];b.patient=p;b.phase="doctor";b.clock=0;
    p.headDamage=125;p.hp=12;p.downs=2;
    b.tick(2);assert.equal(b.phase,"doctor");
    b.tick(.8);assert.equal(b.method,"Doctor TKO");assert.equal(b.result,side==="a"?-1:1);
  }
});
import { extra, recruit, buyAsset, chooseNickname, negotiatedPurse, staffQuality } from "../src/careerplus.ts";
import { advance, settle } from "../src/career.ts";
test("career extra contracts and staff preserve accounting and persist",()=>{
  const c=fresh(); c.cash=c.opening=10000; c.rep=70;
  const p=extra(c);
  assert.ok(recruit(c,1));assert.equal(staffQuality(c,"cutman"),71);assert.equal(recruit(c,1),false);
  assert.ok(buyAsset(c,5));assert.equal(buyAsset(c,5),false);
  assert.ok(chooseNickname(c,1));assert.equal(p.nickname,"The Highlander");
  assert.ok(sign(c,0));assert.equal(p.contracts[0].status,"Aktif");
  advance(c,100);assert.ok(settle(c,1,"Decision"));
  assert.equal(p.contracts[0].status,"Selesai");assert.ok(p.social.length);
  assert.equal(settle(c,1,"Decision"),"");
  assert.equal(c.cash,c.opening+c.income-c.expenses);
});
test("fight card NPC matches resolve at scheduled date exactly once",()=>{
  const c=fresh();
  for(let i=0;i<2;i++){assert.ok(sign(c,0));advance(c,100);assert.ok(settle(c,1,"Decision"))}
  // pro progression uses the existing license function
  return import("../src/career.ts").then(({license})=>{
    assert.ok(license(c,0));extra(c);
    assert.ok(sign(c,0));
    const event=c.plus.card;
    assert.ok(event.fights.length);
    advance(c,200);
    assert.equal(event.resolved,true);
    assert.ok(event.fights.every(f=>f.result!=="Dijadwalkan"));
    const before=c.npcFights;
    advance(c,7);
    assert.equal(c.npcFights,before);
  });
});
