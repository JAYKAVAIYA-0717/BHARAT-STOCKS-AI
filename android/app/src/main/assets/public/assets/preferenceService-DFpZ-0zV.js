import{c as s}from"./index-NxWwbVIp.js";/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n=[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]],p=s("chevron-right",n);/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]],y=s("plus",r),g=t=>{const e=JSON.parse(localStorage.getItem("categoryViews")||"{}");e[t]=(e[t]||0)+1,localStorage.setItem("categoryViews",JSON.stringify(e))},m=()=>{const t=JSON.parse(localStorage.getItem("categoryViews")||"{}");let e="Stocks",o=0;for(const[a,c]of Object.entries(t))c>o&&(o=c,e=a);return e},h=t=>{const e={Stocks:[{symbol:"RELIANCE",price:"2,985.40",change:"+1.54%",type:"Bluechip"},{symbol:"TCS",price:"4,120.15",change:"+1.43%",type:"IT Giant"},{symbol:"INFY",price:"1,620.45",change:"+1.38%",type:"Tech"}],IPOs:[{symbol:"TECH_IPO",price:"450.00",change:"Upcoming",type:"Tech"},{symbol:"FOOD_IPO",price:"120.00",change:"Live",type:"Consumer"},{symbol:"GREEN_IPO",price:"300.00",change:"Upcoming",type:"Energy"}],Bonds:[{symbol:"GOV_BOND_10Y",price:"7.15%",change:"-0.02%",type:"G-Sec"},{symbol:"CORP_BOND_AAA",price:"8.45%",change:"+0.05%",type:"Corporate"},{symbol:"GOLD_BOND_S6",price:"6,250",change:"+1.2%",type:"Sovereign"}],Commodities:[{symbol:"GOLD",price:"72,450",change:"+0.85%",type:"Metal"},{symbol:"SILVER",price:"84,120",change:"+1.15%",type:"Metal"},{symbol:"CRUDE_OIL",price:"6,850",change:"-0.45%",type:"Energy"}]};return e[t]||e.Stocks};export{p as C,y as P,h as a,m as g,g as t};
