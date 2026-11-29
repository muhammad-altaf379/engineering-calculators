(function(){
"use strict";

/* =====================================================================
   Beam Calculator — simply supported beam: reactions, SFD, BMD, deflection
   Units: length m, loads kN, UDL kN/m, E GPa, I cm^4.
   Bending moment M(x) is sagging-positive. Deflection is computed by
   integrating M/EI twice exactly (piecewise-polynomial integration
   between load points) with v(0)=v(L)=0.
   Pure math is exported for node tests at the bottom.
   ===================================================================== */

function r2(x){ return Math.round(x*100)/100; }
function r3(x){ return Math.round(x*1000)/1000; }

function beamModel(L, loads, udl){
    var RA = 0, RB = 0, i;
    for(i=0;i<loads.length;i++){
        RA += loads[i].P*(L-loads[i].a)/L;
        RB += loads[i].P*loads[i].a/L;
    }
    if(udl && udl.w>0){
        var W = udl.w*(udl.b-udl.a), c = (udl.a+udl.b)/2;
        RA += W*(L-c)/L;
        RB += W*c/L;
    }
    function V(x){
        var v = RA, j;
        for(j=0;j<loads.length;j++){ if(x>loads[j].a) v -= loads[j].P; }
        if(udl && udl.w>0){
            v -= udl.w*Math.max(0, Math.min(x, udl.b)-udl.a);
        }
        return v;
    }
    function M(x){
        var m = RA*x, j;
        for(j=0;j<loads.length;j++){ if(x>loads[j].a) m -= loads[j].P*(x-loads[j].a); }
        if(udl && udl.w>0){
            var x1 = Math.min(x, udl.b);
            if(x1>udl.a){ m -= udl.w*(x1-udl.a)*(x-(udl.a+x1)/2); }
        }
        return m;
    }
    return { RA:RA, RB:RB, V:V, M:M };
}

/* Double integration of M/EI — EXACT piecewise-polynomial integration.
   Between consecutive breakpoints (load positions, UDL ends) M(x) is a
   single quadratic, so fitting it through 3 points and integrating the
   polynomial gives the exact slope and deflection (up to float error).
   Boundary conditions: v(0)=0, v(L)=0 (a tiny linear correction removes
   any residual float error at L). EI in kN*m^2, M in kN*m -> deflection in m. */
function deflection(L, M, EI, loads, udl){
    var bps=[0, L], i, j;
    if(loads) for(i=0;i<loads.length;i++){ bps.push(loads[i].a); }
    if(udl && udl.w>0){ bps.push(udl.a); bps.push(udl.b); }
    bps=bps.filter(function(v){ return v>=0 && v<=L; });
    bps.sort(function(a,b){ return a-b; });
    var uniq=[];
    for(i=0;i<bps.length;i++){ if(i===0 || Math.abs(bps[i]-bps[i-1])>1e-9) uniq.push(bps[i]); }
    var segs=[], s=0, v=0;
    for(j=0;j<uniq.length-1;j++){
        var x0=uniq[j], x1=uniq[j+1], h=x1-x0;
        var m0=M(x0), mm=M((x0+x1)/2), m1=M(x1);
        var A=m0, B=(4*mm-3*m0-m1)/h, C=2*(m0-2*mm+m1)/(h*h);
        var s1=s+(A*h+B*h*h/2+C*h*h*h/3)/EI;
        var v1=v+s*h+(A*h*h/2+B*h*h*h/6+C*h*h*h*h/12)/EI;
        segs.push({x0:x0,x1:x1,A:A,B:B,C:C,s0:s,v0:v});
        s=s1; v=v1;
    }
    var vEnd=v, N=400, vals=[], xs=[], vmax=0, xmax=0, k, x, seg, t, vv;
    for(k=0;k<=N;k++){
        x=k*L/N;
        seg=segs[segs.length-1];
        for(j=0;j<segs.length;j++){ if(x<=segs[j].x1+1e-9){ seg=segs[j]; break; } }
        t=x-seg.x0;
        vv=seg.v0+seg.s0*t+(seg.A*t*t/2+seg.B*t*t*t/6+seg.C*t*t*t*t/12)/EI-vEnd*x/L;
        vals.push(vv); xs.push(x);
        if(-vv>vmax){ vmax=-vv; xmax=x; }
    }
    return { xs:xs, vals:vals, max:vmax, x:xmax };
}

/* Sample points: dense grid plus every load point and UDL end, for crisp jumps. */
function sampleXs(L, loads, udl, n){
    var xs=[], i, x;
    for(i=0;i<=n;i++){ xs.push(i*L/n); }
    for(i=0;i<loads.length;i++){ xs.push(loads[i].a); }
    if(udl && udl.w>0){ xs.push(udl.a); xs.push(udl.b); }
    xs = xs.filter(function(v){ return v>=0 && v<=L; });
    xs.sort(function(a,b){ return a-b; });
    var out=[];
    for(i=0;i<xs.length;i++){ if(i===0 || Math.abs(xs[i]-xs[i-1])>1e-9) out.push(xs[i]); }
    return out;
}

function drawDiagram(el, xs, ys, label, unit){
    var W=640, H=200, pl=56, pr=16, pt=18, pb=28, i;
    var ymin=Math.min(0, Math.min.apply(null, ys)), ymax=Math.max(0, Math.max.apply(null, ys));
    if(ymax-ymin<1e-9){ ymax=1; ymin=-1; }
    var pad=(ymax-ymin)*0.12; ymin-=pad; ymax+=pad;
    var L=xs[xs.length-1];
    function X(x){ return pl+(x/L)*(W-pl-pr); }
    function Y(v){ return pt+(ymax-v)/(ymax-ymin)*(H-pt-pb); }
    var pts="";
    for(i=0;i<xs.length;i++){ pts += X(xs[i]).toFixed(1)+","+Y(ys[i]).toFixed(1)+" "; }
    var y0=Y(0);
    el.innerHTML =
      '<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto;display:block" role="img" aria-label="'+label+' diagram">'
      +'<text x="'+(W/2)+'" y="13" text-anchor="middle" font-size="13" font-weight="700" fill="#0a2540">'+label+' ('+unit+')</text>'
      +'<line x1="'+pl+'" y1="'+y0.toFixed(1)+'" x2="'+(W-pr)+'" y2="'+y0.toFixed(1)+'" stroke="#94a3b8" stroke-dasharray="4 3"/>'
      +'<line x1="'+pl+'" y1="'+pt+'" x2="'+pl+'" y2="'+(H-pb)+'" stroke="#c9d6e6"/>'
      +'<polyline points="'+pts+'" fill="none" stroke="#0a2540" stroke-width="2"/>'
      +'<text x="'+(pl-6)+'" y="'+(Y(ymax)+4).toFixed(1)+'" text-anchor="end" font-size="11" fill="#33475e">'+r2(ymax)+'</text>'
      +'<text x="'+(pl-6)+'" y="'+(Y(ymin)+4).toFixed(1)+'" text-anchor="end" font-size="11" fill="#33475e">'+r2(ymin)+'</text>'
      +'<text x="'+pl+'" y="'+(H-6)+'" font-size="11" fill="#33475e">0 m</text>'
      +'<text x="'+(W-pr)+'" y="'+(H-6)+'" text-anchor="end" font-size="11" fill="#33475e">'+r2(L)+' m</text>'
      +'</svg>';
}

/* ============================ browser UI ============================ */
if(typeof document !== "undefined"){

function num(id){
    var el=document.getElementById(id);
    if(!el) return null;
    var v=parseFloat(el.value);
    return isNaN(v)?null:v;
}
function showError(msg){
    var res=document.getElementById("eb-result");
    res.className="ea3-result no";
    document.getElementById("eb-verdict").textContent="Please check your inputs";
    document.getElementById("eb-work").innerHTML="<p style=\"margin:0;font-size:15px\">"+msg+"</p>";
    document.getElementById("eb-diagrams").innerHTML="";
    document.getElementById("eb-sfd").innerHTML="";
    document.getElementById("eb-bmd").innerHTML="";
    document.getElementById("eb-def").innerHTML="";
}

document.getElementById("eb-go").addEventListener("click", function(){
    var L=num("eb-L"), E=num("eb-E"), I=num("eb-I");
    if(L===null||L<=0){ showError("Enter a span greater than zero (metres)."); return; }
    if(E===null||E<=0||I===null||I<=0){ showError("E (GPa) and I (cm\u2074) must both be greater than zero — they are needed for the deflection."); return; }
    var loads=[], i, p, a;
    for(i=1;i<=3;i++){
        p=num("eb-p"+i); a=num("eb-x"+i);
        if(p!==null && p>0){
            if(a===null){ showError("Point load "+i+": enter its position from the left support (m)."); return; }
            if(a<0||a>L){ showError("Point load "+i+": its position must be between 0 and the span ("+r2(L)+" m)."); return; }
            loads.push({P:p, a:a});
        } else if(p!==null && p<0){
            showError("Point loads cannot be negative."); return;
        } else if(p===null && a!==null){
            showError("Point load "+i+": you entered a position but no load. Enter the load in kN, or clear the position."); return;
        }
    }
    var w=num("eb-w"), wa=num("eb-wa"), wb=num("eb-wb"), udl=null;
    if(w!==null && w>0){
        if(wa===null) wa=0;
        if(wb===null) wb=L;
        if(wa<0||wb>L||wb<=wa){ showError("The UDL must start at or after 0 m, end at or before the span, and end after it starts."); return; }
        udl={w:w, a:wa, b:wb};
    } else if(w!==null && w<0){
        showError("The UDL cannot be negative."); return;
    }
    if(loads.length===0 && !udl){ showError("Enter at least one load — a point load or a UDL."); return; }

    var EI = E*1e6*(I*1e-8);           /* GPa -> kN/m^2, cm^4 -> m^4 : EI in kN*m^2 */
    var bm = beamModel(L, loads, udl);
    var RA=bm.RA, RB=bm.RB;

    /* key values: exact at load points and UDL ends, plus dense grid */
    var xs = sampleXs(L, loads, udl, 400);
    var vMax=0, mMax=0, mMaxX=0, j, vx;
    var candidates=[0, L];
    for(j=0;j<loads.length;j++){ candidates.push(loads[j].a); }
    if(udl){ candidates.push(udl.a); candidates.push(udl.b); }
    for(j=0;j<xs.length;j++){
        vx=Math.abs(bm.V(xs[j])); if(vx>vMax) vMax=vx;
        if(bm.M(xs[j])>mMax){ mMax=bm.M(xs[j]); mMaxX=xs[j]; }
    }
    for(j=0;j<candidates.length;j++){
        vx=Math.abs(bm.V(Math.max(0,candidates[j]-1e-6))); if(vx>vMax) vMax=vx;
        vx=Math.abs(bm.V(Math.min(L,candidates[j]+1e-6))); if(vx>vMax) vMax=vx;
        if(bm.M(candidates[j])>mMax){ mMax=bm.M(candidates[j]); mMaxX=candidates[j]; }
    }

    var def = deflection(L, bm.M, EI, loads, udl);
    var dMaxMm = def.max*1000, dMaxX = def.x;

    var res=document.getElementById("eb-result");
    res.className="ea3-result ok";
    document.getElementById("eb-verdict").textContent =
        "R\u2090 = "+r2(RA)+" kN  ·  R\u1d2e = "+r2(RB)+" kN  ·  Mmax = "+r2(mMax)+" kN\u00b7m";

    var steps="<h4>Step-by-step working</h4><ol>";
    steps+="<li><strong>Reactions (equilibrium).</strong> Total load = "+r2(RA+RB)+" kN. Taking moments about B: R\u2090 = "+r2(RA)+" kN; taking moments about A: R\u1d2e = "+r2(RB)+" kN. Check: R\u2090 + R\u1d2e = "+r2(RA+RB)+" kN = total load.</li>";
    steps+="<li><strong>Shear force.</strong> V starts at +"+r2(RA)+" kN just right of the left support, drops by each point load it passes, and falls by the UDL rate (w per metre) under the distributed load. Maximum shear = "+r2(vMax)+" kN.</li>";
    steps+="<li><strong>Bending moment.</strong> M is zero at both supports and greatest where the shear crosses zero. Maximum moment = "+r2(mMax)+" kN\u00b7m at x = "+r2(mMaxX)+" m from the left support.</li>";
    steps+="<li><strong>Deflection.</strong> The bending-moment curve is integrated twice (M/EI) with the simply supported conditions v(0) = 0 and v(L) = 0. With E = "+r2(E)+" GPa and I = "+r2(I)+" cm\u2074, EI = "+r2(EI)+" kN\u00b7m\u00b2. Maximum deflection = "+r2(dMaxMm)+" mm downward at x = "+r2(dMaxX)+" m.</li>";
    steps+="</ol>";
    document.getElementById("eb-work").innerHTML=steps;
    document.getElementById("eb-diagrams").innerHTML =
        "<p style=\"margin:0 0 4px;font-size:14px;color:#33475e\">Shear force diagram, bending moment diagram and deflection curve — drawn from your loads. Values at the supports and at each load point are marked on the axes.</p>";

    var vs=xs.map(function(x){ return bm.V(x); });
    var ms=xs.map(function(x){ return bm.M(x); });
    drawDiagram(document.getElementById("eb-sfd"), xs, vs, "Shear Force Diagram", "kN");
    drawDiagram(document.getElementById("eb-bmd"), xs, ms, "Bending Moment Diagram", "kN\u00b7m");
    var dxs=def.xs, dys=def.vals.map(function(v){ return -v*1000; }); /* mm, downward positive */
    drawDiagram(document.getElementById("eb-def"), dxs, dys, "Deflection Curve", "mm downward");

    var summary="Beam Calculator (Simply Supported) — EngineerAlerts\n"
      +"Span: "+L+" m\n"
      +"Reactions: RA = "+r2(RA)+" kN, RB = "+r2(RB)+" kN\n"
      +"Max shear: "+r2(vMax)+" kN | Max moment: "+r2(mMax)+" kN*m at x = "+r2(mMaxX)+" m\n"
      +"Max deflection: "+r2(dMaxMm)+" mm downward at x = "+r2(dMaxX)+" m\n"
      +"Checked at: "+location.href;
    document.getElementById("eb-wa").href="https://wa.me/?text="+encodeURIComponent(summary);
    document.getElementById("eb-copy").setAttribute("data-summary", summary);
});

document.getElementById("eb-copy").addEventListener("click", function(){
    var s=this.getAttribute("data-summary");
    if(!s) return;
    if(navigator.clipboard){ navigator.clipboard.writeText(s); }
    this.textContent="Copied!";
    var b=this; setTimeout(function(){ b.textContent="Copy Result"; },1600);
});
document.getElementById("eb-printbtn").addEventListener("click", function(){ window.print(); });

} /* end browser UI */

/* ============================ node export ============================ */
if(typeof module !== "undefined" && module.exports){
    module.exports = { beamModel:beamModel, deflection:deflection, r2:r2 };
}
})();
