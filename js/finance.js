/* Pure Ethiopian employment calculations. Keep legal inputs reviewed and effective-dated. */
(function(global){
'use strict';
var TAX_BANDS=[
 {up:2000,rate:0},{up:4000,rate:0.15},{up:7000,rate:0.20},
 {up:10000,rate:0.25},{up:14000,rate:0.30},{up:Infinity,rate:0.35}
];
var OVERTIME_MULTIPLIERS=[1.5,1.75,2,2.5];
function employmentTax(income){
 var tax=0,lower=0,marginal=0;
 for(var i=0;i<TAX_BANDS.length;i++){
  var band=TAX_BANDS[i];
  if(income<=lower)break;
  tax+=(Math.min(income,band.up)-lower)*band.rate;
  marginal=band.rate;
  lower=band.up;
 }
 return {tax:tax,net:income-tax,marginal:marginal,effective:income?tax/income:0};
}
function overtimePay(rate,hours){
 var categories=[],total=0;
 for(var i=0;i<OVERTIME_MULTIPLIERS.length;i++){
  var pay=rate*hours[i]*OVERTIME_MULTIPLIERS[i];
  if(hours[i]>0)categories.push({index:i,hours:hours[i],multiplier:OVERTIME_MULTIPLIERS[i],pay:pay});
  total+=pay;
 }
 return {total:total,categories:categories};
}
function annualLeave(years,months){
 if(years===0)return {kind:'prorata',days:16*months/12};
 return {kind:'annual',days:16+Math.floor((years-1)/2)};
}
global.EthioFinance={employmentTax:employmentTax,overtimePay:overtimePay,annualLeave:annualLeave,taxBands:TAX_BANDS,overtimeMultipliers:OVERTIME_MULTIPLIERS};
})(window);
