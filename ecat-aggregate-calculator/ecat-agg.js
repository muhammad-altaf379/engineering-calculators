(function(){
var PRESETS={
mech:{y1:1150,y2:1100,label:"Mechanical"},
elec:{y1:1100,y2:1150,label:"Electrical"},
inst:{y1:1150,y2:1150,label:"Instrumentation"},
petro:{y1:1200,y2:1150,label:"Petroleum"},
metal:{y1:1200,y2:1100,label:"Metallurgy & Welding"},
custom:{y1:0,y2:0,label:"Other / custom"}};
function num(id){var v=parseFloat(document.getElementById(id).value);return isNaN(v)?null:v;}
function r2(x){return Math.round(x*100)/100;}
var modeEl=document.getElementById("ea4-mode"),discEl=document.getElementById("ea4-disc");
var fscBox=document.getElementById("ea4-fsc-box"),daeBox=document.getElementById("ea4-dae-box");
function refreshMode(){
var dae=modeEl.value==="dae";
fscBox.style.display=dae?"none":"";
daeBox.style.display=dae?"":"none";
}
modeEl.addEventListener("change",refreshMode);
discEl.addEventListener("change",function(){
var p=PRESETS[discEl.value];
if(p&&discEl.value!=="custom"){
document.getElementById("ea4-y1-tot").value=p.y1;
document.getElementById("ea4-y2-tot").value=p.y2;
}});
refreshMode();
var summary="";
function breakdown(rows){
var html="<table class=\"ea3-table\"><tr><th>Component</th><th>Your %</th><th>Weight</th><th>Contribution</th></tr>";
rows.forEach(function(r){html+="<tr><td>"+r[0]+"</td><td>"+r[1].toFixed(2)+"%</td><td>"+r[2]+"</td><td>"+r[3].toFixed(2)+"</td></tr>";});
return html+"</table>";
}
document.getElementById("ea4-go").addEventListener("click",function(){
var res=document.getElementById("ea4-result"),verd=document.getElementById("ea4-verdict"),brk=document.getElementById("ea4-break");
var dae=modeEl.value==="dae";
var ecat=num("ea4-ecat"),hafiz=num("ea4-hafiz");
if(hafiz===null){hafiz=0;}
if(ecat===null||ecat<0||ecat>400||hafiz<0||hafiz>20){
res.className="ea3-result no";verd.textContent="Please check your numbers";
brk.innerHTML="ECAT marks must be between 0 and 400, and Hafiz-e-Quran marks between 0 and 20.";summary="";return;}
var ecatPct=ecat/400*100,rows=[],agg,acadPct;
if(!dae){
var mo=num("ea4-mat-obt"),mt=num("ea4-mat-tot"),fo=num("ea4-fsc-obt"),ft=num("ea4-fsc-tot");
if(mo===null||mt===null||fo===null||ft===null||mt<=0||ft<=0||mo<0||mo>mt||fo<0||fo>ft){
res.className="ea3-result no";verd.textContent="Please check your marks";
brk.innerHTML="Obtained marks cannot be more than total marks, and totals must be above zero.";summary="";return;}
var mPct=mo/mt*100,fPct=fo/ft*100;
agg=mPct*0.17+fPct*0.50+ecatPct*0.33+hafiz;acadPct=fPct;
rows=[["Matric",mPct,"17%",mPct*0.17],["FSc Part-I",fPct,"50%",fPct*0.50],["ECAT",ecatPct,"33%",ecatPct*0.33]];
}else{
var y1o=num("ea4-y1-obt"),y1t=num("ea4-y1-tot"),y2o=num("ea4-y2-obt"),y2t=num("ea4-y2-tot");
if(y1o===null||y1t===null||y2o===null||y2t===null||y1t<=0||y2t<=0||y1o<0||y1o>y1t||y2o<0||y2o>y2t){
res.className="ea3-result no";verd.textContent="Please check your marks";
brk.innerHTML="Obtained marks cannot be more than total marks, and totals must be above zero.";summary="";return;}
var y1Pct=y1o/y1t*100,y2Pct=y2o/y2t*100;
agg=y1Pct*0.335+y2Pct*0.335+ecatPct*0.33+hafiz;acadPct=(y1Pct+y2Pct)/2;
rows=[["DAE Year 1",y1Pct,"33.5%",y1Pct*0.335],["DAE Year 2",y2Pct,"33.5%",y2Pct*0.335],["ECAT",ecatPct,"33%",ecatPct*0.33]];
}
if(hafiz>0){rows.push(["Hafiz-e-Quran (added marks)",hafiz,"—",hafiz]);}
var capped=false;
if(agg>100){agg=100;capped=true;}
agg=r2(agg);
var ok=agg>=50,acadOk=acadPct>=60;
res.className="ea3-result "+(ok&&acadOk?"ok":"no");
verd.textContent="Your UET aggregate is "+agg.toFixed(2)+"%";
var note="";
if(ok&&acadOk){note="You meet UET's minimum aggregate of 50%, and your academic marks are above the 60% required for engineering programmes.";}
else if(!ok){note="Below UET's minimum aggregate of 50% — this aggregate would not qualify for any UET undergraduate programme.";}
else{note="Your aggregate is above 50%, but your academic percentage ("+acadPct.toFixed(2)+"%) is below the 60% UET requires for engineering programmes.";}
if(capped){note+=" (Capped at 100%.)";}
brk.innerHTML=breakdown(rows)+"<p style=\"margin:10px 0 0;font-size:14px\">"+note+"</p>";
summary="UET ECAT Aggregate Calculator — EngineerAlerts\nMode: "+(dae?"DAE":"FSc (Pre-Engineering)")+"\nAggregate: "+agg.toFixed(2)+"%\nECAT: "+ecat+" / 400 ("+ecatPct.toFixed(2)+"%)\nChecked at: "+location.href;
document.getElementById("ea4-wa").href="https://wa.me/?text="+encodeURIComponent(summary);
});
document.getElementById("ea4-rev-go").addEventListener("click",function(){
var out=document.getElementById("ea4-rev-out");
var target=num("ea4-target");
var dae=modeEl.value==="dae";
var hafiz=num("ea4-hafiz");if(hafiz===null){hafiz=0;}
if(target===null||target<=0||target>100){out.textContent="Enter a target aggregate between 1 and 100.";return;}
var acad=0;
if(!dae){
var mo=num("ea4-mat-obt"),mt=num("ea4-mat-tot"),fo=num("ea4-fsc-obt"),ft=num("ea4-fsc-tot");
if(mo===null||mt===null||fo===null||ft===null||mt<=0||ft<=0){out.textContent="First fill in your Matric and FSc Part-I marks above.";return;}
acad=(mo/mt*100)*0.17+(fo/ft*100)*0.50;
}else{
var y1o=num("ea4-y1-obt"),y1t=num("ea4-y1-tot"),y2o=num("ea4-y2-obt"),y2t=num("ea4-y2-tot");
if(y1o===null||y1t===null||y2o===null||y2t===null||y1t<=0||y2t<=0){out.textContent="First fill in your DAE Year 1 and Year 2 marks above.";return;}
acad=(y1o/y1t*100)*0.335+(y2o/y2t*100)*0.335;
}
var needPct=(target-acad-hafiz)/0.33;
var needMarks=needPct*4;
if(needMarks>400){
var maxAgg=r2(acad+33+hafiz);
out.textContent="Not possible — even 400/400 in ECAT gives you only "+maxAgg.toFixed(2)+"% aggregate with these academics.";
}else if(needMarks<=0){
out.textContent="You are already above "+target+"% on academics alone — any ECAT score keeps you there.";
}else{
out.textContent="To reach "+target+"% aggregate you need "+Math.ceil(needMarks)+" marks out of 400 in ECAT ("+needPct.toFixed(2)+"% of the test).";
}});
document.getElementById("ea4-copy").addEventListener("click",function(){if(!summary){return;}if(navigator.clipboard){navigator.clipboard.writeText(summary);}this.textContent="Copied!";var b=this;setTimeout(function(){b.textContent="Copy Result";},1600);});
document.getElementById("ea4-printbtn").addEventListener("click",function(){window.print();});
})();
