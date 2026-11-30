'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const context={window:{}};vm.createContext(context);
vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../../js/finance.js'),'utf8'),context);
const f=context.window.EthioFinance;
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,`${actual} != ${expected}`);

test('employment tax bands and boundaries',()=>{
 const cases=[[0,0],[2000,0],[2001,0.15],[4000,300],[7000,900],[10000,1650],[14000,2850],[20000,4950]];
 for(const [income,tax] of cases){const r=f.employmentTax(income);close(r.tax,tax);close(r.net,income-tax);}
 close(f.employmentTax(2000).marginal,0);
 close(f.employmentTax(2001).marginal,0.15);
 close(f.employmentTax(20000).marginal,0.35);
});

test('overtime categories and total',()=>{
 const r=f.overtimePay(100,[2,2,2,2]);
 close(r.total,1550);
 assert.equal(JSON.stringify(r.categories.map(c=>c.pay)),JSON.stringify([300,350,400,500]));
 assert.equal(JSON.stringify(r.categories.map(c=>c.multiplier)),JSON.stringify([1.5,1.75,2,2.5]));
});

test('annual leave entitlement and first-year pro-rata',()=>{
 assert.equal(JSON.stringify(f.annualLeave(0,6)),JSON.stringify({kind:'prorata',days:8}));
 for(const [years,days] of [[1,16],[2,16],[3,17],[4,17],[5,18],[6,18],[7,19]]){
  assert.equal(JSON.stringify(f.annualLeave(years,11)),JSON.stringify({kind:'annual',days}));
 }
});
