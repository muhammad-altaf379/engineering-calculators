(function(){
var RULES={
ppsc:{printM:35,printF:38,note:"PPSC advertisements already include the general relaxation (+5 years men, +8 years women) in the printed age limit. Never add it twice.",cats:{
general:{label:"General — relaxation already included in the ad",add:0},
disabled:{label:"Specially Abled / Disabled (+15 years)",add:15},
armed:{label:"Ex-Armed Forces — service period excluded (up to 10 years)",armed:true,cap:10},
govt:{label:"In-service Punjab Government Servant (up to +10 years)",add:10}}},
pms:{note:"PMS is different: age is counted on 1 January of the exam year in Punjab and 1 September in Sindh, and the Punjab general relaxation (+5/+8) does NOT apply to the Combined Competitive Examination.",cats:{
punjab_general:{label:"Punjab PMS (PPSC) — General candidate",add:0},
punjab_govt:{label:"Punjab PMS — Government servant, 4+ years service (limit 35)",add:0},
punjab_disabled:{label:"Punjab PMS — Special person (+15 years)",add:0},
sindh_general:{label:"Sindh CCE / PMS (SPSC) — General candidate",add:0},
sindh_govt:{label:"Sindh CCE — Government employee, 4+ years service (limit 35)",add:0}}},
fpsc:{printM:35,printF:35,note:"FPSC allows the 5-year general relaxation (already clubbed into the advertised limit) plus relaxation in ONE category only.",cats:{
general:{label:"General — 5-year relaxation already clubbed in the ad",add:0},
backward:{label:"Scheduled Caste / Buddhist / Tribal Areas / AJK / Gilgit-Baltistan (+3 years)",add:3},
sindhbaloch:{label:"Sindh (Rural) or Balochistan domicile — posts BPS-15 and below (+3 years)",add:3},
armed:{label:"Released / Retired Armed Forces — years served excluded (up to 15 years)",armed:true,cap:15},
govt:{label:"Government servant, 2+ years continuous service (+10 years, up to age 55)",add:10,capAge:55},
disabled:{label:"Person with Disability (+10 years)",add:10},
widow:{label:"Widow / son / daughter of a civil servant who died in service (+5 years)",add:5}}},
css:{note:"CSS has NO general relaxation. Age is judged on 31 December of the year before the exam — set the closing date above to that 31 December.",cats:{
none:{label:"General candidate — no relaxation (max 30)",add:0},
rule6:{label:"Rule 6 category — govt servant (2+ years), backward area, Scheduled Caste / Buddhist, or disabled (max 32)",add:0}}},
spsc:{printM:33,printF:33,note:"Sindh Rules 2024 plus the 2026 blanket relaxation (28 to 33) — most 2026 ads print the limit with the blanket relaxation included. Always check your ad.",cats:{
general:{label:"General — blanket relaxation normally included in the ad",add:0},
govt:{label:"Government employee with 2 years service (+5 years)",add:5},
widow:{label:"Widow / son / daughter of an employee who died in service (+5 years)",add:5},
disabled:{label:"Person with disability / widow / divorced woman (+5 years)",add:5}}},
kppsc:{printM:35,printF:35,note:"Under the KP Rules 2008, general relaxation applies only where the advertisement or a government notification grants it.",cats:{
general:{label:"General — count relaxation only if the ad grants it",add:0},
govt:{label:"Government employee with 2 years service (+10 years)",add:10},
disabled:{label:"Person with disability / widow / divorced woman (+10 years)",add:10},
backward:{label:"Backward area — ex-FATA / PATA domicile (+3 years)",add:3}}},
bpsc:{note:"Under the Balochistan notification of 31 August 2026 (valid 3 years), the upper age limit itself is raised — the printed ad limit is replaced by the caps below.",caps:{general:43,govt:50,disabled:43},cats:{
general:{label:"General candidate — upper limit 43 years",add:0},
govt:{label:"Government servant with 2+ years service — upper limit 50 years",add:0},
disabled:{label:"Person with disability / heir of a Shaheed — upper limit 43 years",add:0}}}
};
var MN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function pd(v){if(!v){return null;}var p=v.split("-");return new Date(+p[0],+p[1]-1,+p[2]);}
function fmt(d){return d.getDate()+" "+MN[d.getMonth()]+" "+d.getFullYear();}
function addYears(d,n){var t=new Date(d.getFullYear()+n,d.getMonth(),d.getDate());if(t.getMonth()!==d.getMonth()){t=new Date(d.getFullYear()+n,d.getMonth()+1,0);}return t;}
function ymd(a,b){var y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),dd=b.getDate()-a.getDate();if(dd<0){m--;dd+=new Date(b.getFullYear(),b.getMonth(),0).getDate();}if(m<0){y--;m+=12;}return{y:y,m:m,d:dd};}
function ymdStr(o){var s="";if(o.y){s+=o.y+(o.y===1?" year":" years");}if(o.m){s+=(s?", ":"")+o.m+(o.m===1?" month":" months");}if(o.d||!s){s+=(s?", ":"")+o.d+(o.d===1?" day":" days");}return s;}
var commEl=document.getElementById("ea3-comm"),catEl=document.getElementById("ea3-cat"),genderWrap=document.getElementById("ea3-gender-wrap"),genderEl=document.getElementById("ea3-gender"),armedWrap=document.getElementById("ea3-armed-wrap"),armedEl=document.getElementById("ea3-armed"),printWrap=document.getElementById("ea3-print-wrap"),printEl=document.getElementById("ea3-print"),minWrap=document.getElementById("ea3-min-wrap"),minEl=document.getElementById("ea3-min"),noteEl=document.getElementById("ea3-commnote");
function refreshCats(){
var r=RULES[commEl.value];catEl.innerHTML="";
for(var k in r.cats){var o=document.createElement("option");o.value=k;o.textContent=r.cats[k].label;catEl.appendChild(o);}
noteEl.textContent=r.note;
genderWrap.style.display=(commEl.value==="ppsc")?"":"none";
printWrap.style.display=(commEl.value==="css"||commEl.value==="bpsc"||commEl.value==="pms")?"none":"";
minWrap.style.display=(commEl.value==="css"||commEl.value==="pms")?"none":"";
if(r.printM){printEl.value=(commEl.value==="ppsc"&&genderEl.value==="female")?r.printF:r.printM;}
armedWrap.style.display="none";
}
catEl.addEventListener("change",function(){var r=RULES[commEl.value];var c=r.cats[catEl.value];armedWrap.style.display=(c&&c.armed)?"":"none";});
commEl.addEventListener("change",refreshCats);
genderEl.addEventListener("change",refreshCats);
var closeEl=document.getElementById("ea3-close");
var today=new Date();closeEl.value=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
refreshCats();
var summary="";
document.getElementById("ea3-go").addEventListener("click",function(){
var dob=pd(document.getElementById("ea3-dob").value),close=pd(closeEl.value);
var res=document.getElementById("ea3-result"),verd=document.getElementById("ea3-verdict"),ageEl=document.getElementById("ea3-age"),list=document.getElementById("ea3-work-list");
if(!dob||!close||close<dob){res.className="ea3-result no";verd.textContent="Please check your dates";ageEl.innerHTML="Enter a valid date of birth and a closing date after it.";list.innerHTML="";summary="";return;}
var comm=commEl.value,r=RULES[comm],cat=r.cats[catEl.value],catKey=catEl.value;
var age=ymd(dob,close),totalDays=Math.floor((close-dob)/86400000);
var printMax=parseInt(printEl.value,10)||0,maxYears,ruleStep;
if(comm==="bpsc"){maxYears=r.caps[catKey];ruleStep="Balochistan notification of 31 August 2026: for your category the upper age limit itself is "+maxYears+" years — the limit printed in the ad does not apply.";}
else if(comm==="css"){maxYears=(catKey==="rule6")?32:30;ruleStep=(catKey==="rule6")?"CSS Rule 6: your category qualifies for the maximum 2 years of relaxation, so the upper limit is 32 years. There is no general relaxation in CSS.":"CSS: the upper age limit is 30 years and there is no general relaxation — only Rule 6 categories can reach 32.";}
else if(comm==="pms"){
if(catKey==="punjab_general"){var yr=close.getFullYear();maxYears=(yr===2026||yr===2027)?32:30;ruleStep=(maxYears===32)?"Punjab PMS: the base limit is 30, but a special S&GAD notification gives every candidate 2 extra years for the 2026 and 2027 exams, so the upper limit is 32. The general +5/+8 Punjab relaxation does not apply to the Combined Competitive Examination.":"Punjab PMS: the upper age limit is 30 years, counted on 1 January of the exam year. The general +5/+8 Punjab relaxation does not apply to the Combined Competitive Examination — the special +2 years was notified for the 2026 and 2027 exams only.";}
else if(catKey==="punjab_govt"){maxYears=35;ruleStep="Punjab PMS: government servants with at least 4 years of service — Punjab Government officials, and federal officials domiciled in Punjab — have an upper age limit of 35 years.";}
else if(catKey==="punjab_disabled"){maxYears=45;ruleStep="Punjab PMS: special persons get up to 15 years of relaxation under the 1976 Rules, so the upper limit is 30 + 15 = 45 years. Confirm the figure in your advertisement.";}
else if(catKey==="sindh_general"){maxYears=30;ruleStep="Sindh CCE (SPSC): the age limit is 21 to 30, counted on 1 September of the exam year — the date above should be that 1 September.";}
else{maxYears=35;ruleStep="Sindh CCE: permanent government employees with at least 4 years of continuous service may be up to 35 years of age.";}}
else{var add=cat.armed?Math.min(parseInt(armedEl.value,10)||0,cat.cap):cat.add;
maxYears=printMax+add;if(cat.capAge){maxYears=Math.min(maxYears,cat.capAge);}
ruleStep="The advertisement prints a maximum age of "+printMax+" years (general relaxation is already included in that figure). Your category — "+cat.label+" — adds "+add+" year"+(add===1?"":"s")+", so your effective maximum age is "+maxYears+" years."+(cat.capAge?" (Capped at age "+cat.capAge+".)":"");}
var limitDate=addYears(dob,maxYears);
var minAge=(comm==="css"||comm==="pms")?21:(parseInt(minEl.value,10)||0);
var minDate=minAge>0?addYears(dob,minAge):null;
var tooYoung=minDate?(close<minDate):false;
var eligible=!tooYoung&&close<=limitDate;
var margin=eligible?ymd(close,limitDate):(tooYoung?ymd(close,minDate):ymd(limitDate,close));
res.className="ea3-result "+(eligible?"ok":"no");
verd.textContent=eligible?"You are ELIGIBLE on age":(tooYoung?"You are NOT eligible yet — minimum age":"You are NOT eligible on age");
var ageLine="Your age on <strong>"+fmt(close)+"</strong> is <strong>"+ymdStr(age)+"</strong> ("+totalDays.toLocaleString()+" days). Your effective maximum age is <strong>"+maxYears+" years</strong> — you reach it on <strong>"+fmt(limitDate)+"</strong>.";
if(minAge>0){ageLine+=" The minimum age for this check is <strong>"+minAge+" years</strong> — you reach it on <strong>"+fmt(minDate)+"</strong>.";}
ageEl.innerHTML=ageLine;
var steps=[];
steps.push("Age counted from your date of birth ("+fmt(dob)+") to the closing date ("+fmt(close)+"): "+ymdStr(age)+", which is "+totalDays.toLocaleString()+" days in total.");
if(minAge>0){steps.push(tooYoung?("Minimum age: this exam or post needs at least "+minAge+" years. You reach "+minAge+" on "+fmt(minDate)+", which is after the closing date — so the minimum age is not met yet."):("Minimum age: you passed "+minAge+" years on "+fmt(minDate)+", so the minimum age is satisfied."));}
steps.push(ruleStep);
steps.push("You turn "+maxYears+" on "+fmt(limitDate)+". The closing date, "+fmt(close)+", falls "+(close<=limitDate?"before":"after")+" that day.");
steps.push(tooYoung?("Verdict: NOT eligible yet — you are "+ymdStr(margin)+" short of the minimum age. You meet the age condition from "+fmt(minDate)+"; look for the next advertisement or exam cycle after that date."):(eligible?("Verdict: ELIGIBLE — you have "+ymdStr(margin)+" to spare before you cross the limit."):("Verdict: NOT eligible — you cross the age limit "+ymdStr(margin)+" before the closing date. Check whether another category or a newer advertisement gives you more room.")));
list.innerHTML="";steps.forEach(function(s){var li=document.createElement("li");li.textContent=s;list.appendChild(li);});
summary="Government Job Age Calculator — EngineerAlerts\nMy age on "+fmt(close)+": "+ymdStr(age)+"\nEffective maximum age: "+maxYears+" years (I reach it on "+fmt(limitDate)+")"+(minAge>0?("\nMinimum age: "+minAge+" years ("+(tooYoung?"not met yet — I reach it on "+fmt(minDate):"met")+")"):"")+"\nResult: "+(eligible?"ELIGIBLE":(tooYoung?"NOT eligible yet (minimum age)":"NOT eligible"))+" on age\nChecked at: "+location.href;
document.getElementById("ea3-wa").href="https://wa.me/?text="+encodeURIComponent(summary);
});
document.getElementById("ea3-copy").addEventListener("click",function(){if(!summary){return;}if(navigator.clipboard){navigator.clipboard.writeText(summary);}this.textContent="Copied!";var b=this;setTimeout(function(){b.textContent="Copy Result";},1600);});
document.getElementById("ea3-printbtn").addEventListener("click",function(){window.print();});
})();
