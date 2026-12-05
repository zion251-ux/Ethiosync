/* EthioSync — shared pure calculator functions (tax, overtime, annual leave, Amharic numbers). */
(function(global){
'use strict';

var TAX_BANDS=[
 {up:2000,rate:0},
 {up:4000,rate:0.15},
 {up:7000,rate:0.20},
 {up:10000,rate:0.25},
 {up:14000,rate:0.30},
 {up:Infinity,rate:0.35}
];

function calculateIncomeTax(income){
 if(!Number.isFinite(income)||income<0){return null;}
 var tax=0,lower=0,marginal=0,breakdown=[];
 for(var i=0;i<TAX_BANDS.length;i++){
  var b=TAX_BANDS[i];
  if(income>lower){
   var taxableSlice=Math.min(income,b.up)-lower;
   var sliceTax=taxableSlice*b.rate;
   tax+=sliceTax;
   marginal=b.rate;
   breakdown.push({from:lower,to:b.up,rate:b.rate,taxableSlice:taxableSlice,sliceTax:sliceTax});
   lower=b.up;
  }else{
   break;
  }
 }
 var net=income-tax;
 return {
  income:income,
  tax:tax,
  netAfterTax:net,
  marginalRate:marginal,
  effectiveRate:income>0?(tax/income)*100:0,
  annualTax:tax*12,
  annualNet:net*12,
  breakdown:breakdown
 };
}

var OVERTIME_RATES=[
 {key:'day',mult:1.5},
 {key:'night',mult:1.75},
 {key:'rest',mult:2},
 {key:'holiday',mult:2.5}
];

function calculateOvertime(hourlyRate,hours){
 var values=[hourlyRate,hours.day,hours.night,hours.rest,hours.holiday];
 if(values.some(function(x){return !Number.isFinite(x)||x<0;})){return null;}
 var keys=['day','night','rest','holiday'];
 var total=0,items=[];
 for(var i=0;i<keys.length;i++){
  var k=keys[i],h=hours[k],mult=OVERTIME_RATES[i].mult;
  if(h>0){
   var pay=hourlyRate*h*mult;
   total+=pay;
   items.push({key:k,hours:h,mult:mult,pay:pay});
  }
 }
 return {hourlyRate:hourlyRate,total:total,items:items};
}

function calculateAnnualLeave(years,months){
 if(!Number.isInteger(years)||!Number.isInteger(months)||years<0||years>80||months<0||months>11){return null;}
 if(years===0){
  return {mode:'prorata',years:years,months:months,days:16*months/12};
 }
 return {mode:'annual',years:years,months:months,days:16+Math.floor((years-1)/2)};
}

var ET_ONES=['','አንድ','ሁለት','ሶስት','አራት','አምስት','ስድስት','ሰባት','ስምንት','ዘጠኝ'];
var ET_TEENS=['አስር','አስራ አንድ','አስራ ሁለት','አስራ ሶስት','አስራ አራት','አስራ አምስት','አስራ ስድስት','አስራ ሰባት','አስራ ስምንት','አስራ ዘጠኝ'];
var ET_TENS=['','','ሀያ','ሰላሳ','አርባ','ሃምሳ','ስልሳ','ሰባ','ሰማንያ','ዘጠና'];
function wordsBelow100(n){if(n<10)return ET_ONES[n];if(n<20)return ET_TEENS[n-10];var t=Math.floor(n/10),o=n%10;return (ET_TENS[t]+(o?' '+ET_ONES[o]:'')).trim();}
function wordsBelow1000(n){var h=Math.floor(n/100),r=n%100;return ((h?ET_ONES[h]+' መቶ':'')+(r?' '+wordsBelow100(r):'')).trim();}
function amharicWords(n){
 if(!Number.isInteger(n)||n<0||n>999999999)return null;
 if(n===0)return 'ዜሮ';
 var parts=[],mill=Math.floor(n/1000000),thou=Math.floor((n%1000000)/1000),rest=n%1000;
 if(mill)parts.push(wordsBelow1000(mill)+' ሚሊዮን');
 if(thou)parts.push(wordsBelow1000(thou)+' ሺህ');
 if(rest)parts.push(wordsBelow1000(rest));
 return parts.join(' ');
}

var GE_DIG=['','፩','፪','፫','፬','፭','፮','፯','፰','፱'],GE_TEN=['','፲','፳','፴','፵','፶','፷','፸','፹','፺'];
function geezBelow100(n){return GE_TEN[Math.floor(n/10)]+GE_DIG[n%10];}
function geezBelow10000(n){var h=Math.floor(n/100),r=n%100;return (h?(h===1?'፻':geezBelow100(h)+'፻'):'')+(r?geezBelow100(r):'');}
function geezNumber(n){
 if(!Number.isInteger(n)||n<0||n>999999999)return null;
 if(n===0)return null;
 var groups=[];
 while(n>0){groups.unshift(n%10000);n=Math.floor(n/10000);}
 var out='';
 groups.forEach(function(g,i){
  if(!g)return;
  var power=groups.length-i-1,prefix=geezBelow10000(g);
  if(g===1&&power>0)prefix='';
  out+=prefix+'፼'.repeat(power);
 });
 return out;
}

var api={
 TAX_BANDS:TAX_BANDS,
 calculateIncomeTax:calculateIncomeTax,
 OVERTIME_RATES:OVERTIME_RATES,
 calculateOvertime:calculateOvertime,
 calculateAnnualLeave:calculateAnnualLeave,
 amharicWords:amharicWords,
 geezNumber:geezNumber
};
global.EthioCalculators=api;
if(typeof module!=='undefined'&&module.exports){module.exports=api;}
})(typeof window!=='undefined'?window:globalThis);
