'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const context={Intl,Date,Math,Number,String,console};
context.window=context;
vm.createContext(context);
for(const file of ['js/ethiosync-core.js','js/ethiopian-holidays.js']){
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
}
const c=context;
const greg=j=>{const g=c.etJdnToGreg(j);return `${g.year}-${String(g.month).padStart(2,'0')}-${String(g.day).padStart(2,'0')}`;};
const weekday=j=>new Date(`${greg(j)}T00:00:00Z`).getUTCDay();
const event=(year,id)=>c.EthioHolidays.getEvents(year).find(e=>e.id===id);

test('known Gregorian to Ethiopian anchors',()=>{
 const anchors=new Map([
  ['2017-09-11',[2010,1,1]],['2018-09-11',[2011,1,1]],
  ['2019-09-11',[2011,13,6]],['2023-09-12',[2016,1,1]],
  ['2024-09-11',[2017,1,1]]
 ]);
 for(const [iso,expected] of anchors){
  const [y,m,d]=iso.split('-').map(Number);
  const actual=c.etJdnToEth(c.etGregToJdn(y,m,d));
  assert.deepEqual([actual.year,actual.month,actual.day],expected,iso);
 }
});

test('Ethiopian and Gregorian conversion round trips for 1900-2100',()=>{
 for(let j=c.etGregToJdn(1900,1,1);j<=c.etGregToJdn(2100,12,31);j++){
  const e=c.etJdnToEth(j),g=c.etJdnToGreg(j);
  assert.equal(c.etEthToJdn(e.year,e.month,e.day),j);
  assert.equal(c.etGregToJdn(g.year,g.month,g.day),j);
  assert.equal(c.etValidEth(e.year,e.month,e.day),true);
 }
});

test('reviewed movable-feast fixtures',()=>{
 const fixtures={
  2011:['2019-02-18','2019-04-28'],2012:['2020-02-10','2020-04-19'],
  2014:['2022-02-14','2022-04-24'],2015:['2023-02-06','2023-04-16'],
  2016:['2024-02-26','2024-05-05'],2017:['2025-02-10','2025-04-20'],
  2018:['2026-02-02','2026-04-12']
 };
 for(const [year,[nineveh,fasika]] of Object.entries(fixtures)){
  assert.equal(greg(c.EthioHolidays.getNineveh(Number(year)).jdn),nineveh,`Nineveh ${year}`);
  assert.equal(greg(event(Number(year),'fasika').start),fasika,`Fasika ${year}`);
 }
});

test('movable-feast invariants hold throughout supported range',()=>{
 for(let year=1900;year<=2100;year++){
  const nineveh=c.EthioHolidays.getNineveh(year).jdn;
  const fasika=event(year,'fasika'),siklet=event(year,'siklet');
  const hosanna=event(year,'hosanna'),lent=event(year,'great-lent');
  assert.equal(weekday(nineveh),1,`Nineveh Monday ${year}`);
  assert.equal(weekday(fasika.start),0,`Fasika Sunday ${year}`);
  assert.equal(weekday(siklet.start),5,`Siklet Friday ${year}`);
  assert.equal(weekday(hosanna.start),0,`Hosanna Sunday ${year}`);
  assert.equal(weekday(lent.start),1,`Great Lent Monday ${year}`);
  assert.equal(fasika.start-nineveh,69,`Fasika offset ${year}`);
  assert.equal(siklet.start-fasika.start,-2,`Siklet offset ${year}`);
  assert.equal(lent.end-lent.start+1,55,`Great Lent duration ${year}`);
 }
});
