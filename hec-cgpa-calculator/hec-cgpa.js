(function(){
var BANDS=[
{lo:3.67,hi:4.00,grade:"A",pct:85,top:"100"},
{lo:3.34,hi:3.66,grade:"A-",pct:80,top:"84"},
{lo:3.01,hi:3.33,grade:"B+",pct:75,top:"79"},
{lo:2.67,hi:3.00,grade:"B",pct:71,top:"74"},
{lo:2.34,hi:2.66,grade:"B-",pct:68,top:"70"},
{lo:2.01,hi:2.33,grade:"C+",pct:64,top:"67"},
{lo:1.67,hi:2.00,grade:"C",pct:61,top:"63"},
{lo:1.31,hi:1.66,grade:"C-",pct:58,top:"60"},
{lo:1.01,hi:1.30,grade:"D+",pct:54,top:"57"},
{lo:0.10,hi:1.00,grade:"D",pct:50,top:"53"}];
function findBand(c){
for(var i=0;i<BANDS.length;i++){if(c>=BANDS[i].lo&&c<=BANDS[i].hi){return{band:BANDS[i],idx:i};}}
return null;
}
var summary="";
function showResult(c){
var res=document.getElementById("ea5-result"),verd=document.getElementById("ea5-verdict"),det=document.getElementById("ea5-detail");
if(c===null||isNaN(c)||c<0||c>4){
res.className="ea3-result no";verd.textContent="Please enter a CGPA between 0.00 and 4.00";
det.innerHTML="";summary="";return;}
var f=findBand(c);
res.className="ea3-result ok";
if(!f){
verd.textContent="CGPA "+c.toFixed(2)+" — Grade F, below 50%";
det.innerHTML="A CGPA below 0.10 falls in grade F under HEC's table — below 50%. The ×25 shortcut would wrongly say "+(c*25).toFixed(2)+"%.";
summary="HEC CGPA to Percentage — EngineerAlerts\nCGPA: "+c.toFixed(2)+"\nHEC percentage: below 50% (Grade F)\nChecked at: "+location.href;
}else{
var b=f.band,wrong=c*25;
verd.textContent="CGPA "+c.toFixed(2)+" = "+b.pct+"%  (Grade "+b.grade+")";
var next="";
if(f.idx>0){var nb=BANDS[f.idx-1];next="<br>Next grade up: CGPA "+nb.lo.toFixed(2)+" ("+nb.grade+") gives "+nb.pct+"%.";}
det.innerHTML="Under HEC's table your CGPA falls in the "+b.grade+" band ("+b.lo.toFixed(2)+" – "+b.hi.toFixed(2)+"), whose percentage range is "+b.pct+"% – "+b.top+"% — and HEC gives every CGPA in a band the <strong>lowest</strong> percentage of that band. That is why "+c.toFixed(2)+" is <strong>"+b.pct+"%</strong>, not "+wrong.toFixed(1)+"% as the ×25 shortcut would say."+next;
summary="HEC CGPA to Percentage — EngineerAlerts\nCGPA: "+c.toFixed(2)+"\nHEC percentage: "+b.pct+"% (Grade "+b.grade+")\nChecked at: "+location.href;
}
document.getElementById("ea5-wa").href="https://wa.me/?text="+encodeURIComponent(summary);
}
document.getElementById("ea5-go").addEventListener("click",function(){
var c=parseFloat(document.getElementById("ea5-cgpa").value);
showResult(c);
});
var GRADES=[["A",4.0],["A-",3.7],["B+",3.3],["B",3.0],["B-",2.7],["C+",2.3],["C",2.0],["C-",1.7],["D+",1.3],["D",1.0],["F",0]];
function addRow(){
var rows=document.getElementById("ea5-rows");
if(rows.children.length>=8){return;}
var div=document.createElement("div");
div.className="ea5-row";
var ch=document.createElement("input");ch.type="number";ch.min="1";ch.max="6";ch.step="1";ch.placeholder="Credit hours";ch.className="ea5-ch";
var sel=document.createElement("select");sel.className="ea5-grade";
GRADES.forEach(function(g){var o=document.createElement("option");o.value=g[1];o.textContent=g[0]+" ("+g[1].toFixed(1)+")";sel.appendChild(o);});
div.appendChild(ch);div.appendChild(sel);rows.appendChild(div);
}
document.getElementById("ea5-add").addEventListener("click",addRow);
addRow();addRow();addRow();
document.getElementById("ea5-build-go").addEventListener("click",function(){
var rows=document.getElementById("ea5-rows").children,tot=0,pts=0,used=0;
for(var i=0;i<rows.length;i++){
var ch=parseFloat(rows[i].querySelector(".ea5-ch").value);
var gp=parseFloat(rows[i].querySelector(".ea5-grade").value);
if(isNaN(ch)||ch<=0){continue;}
tot+=ch;pts+=ch*gp;used++;
}
var out=document.getElementById("ea5-build-out");
if(used===0||tot===0){out.textContent="Enter credit hours for at least one course.";return;}
var cgpa=pts/tot;
out.textContent="Your CGPA is "+cgpa.toFixed(2)+" ("+tot+" credit hours). Converted below.";
document.getElementById("ea5-cgpa").value=cgpa.toFixed(2);
showResult(cgpa);
});
document.getElementById("ea5-copy").addEventListener("click",function(){if(!summary){return;}if(navigator.clipboard){navigator.clipboard.writeText(summary);}this.textContent="Copied!";var b=this;setTimeout(function(){b.textContent="Copy Result";},1600);});
document.getElementById("ea5-printbtn").addEventListener("click",function(){window.print();});
})();
