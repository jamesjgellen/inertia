/* Cortelo's name: its own letters, with the eye as the last o. The ball in the eye is a hole, so it is always the colour behind it. */
const CORTELO=(()=>{// the real seam of a tennis ball, turned in 3D and drawn as we would see it from the front
const turn=(p,r)=>{if(r.length===9)return [0,3,6].map(i=>r[i]*p[0]+r[i+1]*p[1]+r[i+2]*p[2]);const [ax,ay,az]=r;let [x,y,z]=p,c,s;c=Math.cos(ax);s=Math.sin(ax);[y,z]=[y*c-z*s,y*s+z*c];c=Math.cos(ay);s=Math.sin(ay);[x,z]=[x*c+z*s,z*c-x*s];c=Math.cos(az);s=Math.sin(az);return [x*c-y*s,x*s+y*c,z]};
const at=t=>[.75*Math.cos(t)+.25*Math.cos(3*t),.75*Math.sin(t)-.25*Math.sin(3*t),.866*Math.sin(2*t)];
const seamPath=(rot,r,w=.115)=>{const N=240,rows=[];for(let i=0;i<=N;i++){const t=i/N*Math.PI*2,p=at(t),q=at(t+.001),d=q.map((v,k)=>v-p[k]),c=[p[1]*d[2]-p[2]*d[1],p[2]*d[0]-p[0]*d[2],p[0]*d[1]-p[1]*d[0]],l=Math.hypot(...c);
 rows.push([1,-1].map(s=>turn(p.map((v,k)=>v+s*w*c[k]/l),rot)).concat([turn(p,rot)]))}
 // each short piece of the ribbon is drawn only where it faces us
 let o='';for(let i=0;i<N;i++){const a=rows[i],b=rows[i+1];if(a[2][2]<-.02||b[2][2]<-.02)continue;
 // where the ribbon rolls over the horizon, hold it on the ball's edge so it ends cleanly
 const f=v=>{const k=v[2]<0?r*1.03/Math.hypot(v[0],v[1]):r;return (v[0]*k).toFixed(3)+' '+(v[1]*k).toFixed(3)};o+=`M${f(a[0])}L${f(b[0])}L${f(b[1])}L${f(a[1])}Z`}return o};

const T=29,k=4,tilt=20,tail=1,gap=7,open=40,R=52,asc=40;
const D=Math.PI/180,f=v=>+v.toFixed(2),P=(cx,cy,r,a)=>f(cx+r*Math.cos(a*D))+' '+f(cy+r*Math.sin(a*D));
// a slice of a ring, running clockwise from angle a to b
const arc=(cx,cy,o,i,a,b)=>{const O=o-k,I=i+k,da=k/((O+I)/2)/D,s=a+da,e=b-da,L=e-s>180?1:0;return `M${P(cx,cy,O,s)}A${O} ${O} 0 ${L} 1 ${P(cx,cy,O,e)}L${P(cx,cy,I,e)}A${I} ${I} 0 ${L} 0 ${P(cx,cy,I,s)}Z`};
const box=(x,y,w,h)=>`M${f(x+k)} ${f(y+k)}H${f(x+w-k)}V${f(y+h-k)}H${f(x+k)}Z`;
// a stem that curves into a foot, in one smooth outline (n: inside radius of the curve, e: how far the foot runs on)
const foot=(x,top,n,e)=>{const q=T+n;return `M${f(x+k)} ${f(top+k)}V${f(base-q)}A${q-k} ${q-k} 0 0 0 ${f(x+q)} ${f(base-k)}H${f(x+q+e-k)}V${f(base-T+k)}H${f(x+q)}A${n+k} ${n+k} 0 0 1 ${f(x+T-k)} ${f(base-q)}V${f(top+k)}Z`};
const y=asc,cy=y+R,base=y+2*R,r=R-T;let x=0,x0=0;const L=[];let P0=[];const add=(d,t)=>{P0.push({d,t})},cut=()=>{L.push({x:x0,w:x-x0,p:P0});x0=x;P0=[]};
// c
add(arc(R,cy,R,r,open,360-open));x+=R+R*Math.cos((open-14)*D)+gap-9;
cut();
// o: one ring
{const c=x+R;P0.push({d:`M${c-R+k} ${cy}a${R-k} ${R-k} 0 1 0 ${2*(R-k)} 0a${R-k} ${R-k} 0 1 0 ${-2*(R-k)} 0ZM${c-r-k} ${cy}a${r+k} ${r+k} 0 1 0 ${2*(r+k)} 0a${r+k} ${r+k} 0 1 0 ${-2*(r+k)} 0Z`,hole:1});x+=2*R+gap+3}
cut();
// r: a stem and the top of the same circle
{const c=x+R,e=286-k/((R+r)/2)/D;add(`M${f(x+k)} ${f(base-k)}V${f(y+k)}H${f(c)}A${R-k} ${R-k} 0 0 1 ${P(c,cy,R-k,e)}L${P(c,cy,r+k,e)}A${r+k} ${r+k} 0 0 0 ${f(x+T-k)} ${f(cy)}V${f(base-k)}Z`)}x+=R+R*Math.cos(74*D)+gap-2;
cut();
// t
{const s=x+T*.52,q=T+11;add(foot(s,y-26,11,18));add(box(x,y,T*.52+q+17,T*.86));x=s+q+18+gap-1}
cut();
// e: ring, bar, and an opening low on the right. tilt turns the whole letter
{const c=x+R,t=tilt?[-tilt,c,cy]:null,h=T*.72;add(arc(c,cy,R,r,44,360+Math.asin(h/2/R)/D),t);add(box(c-R+T*.5,cy-h/2,2*R-T*.5-.6,h),t);x+=2*R+gap+3}
cut();
// l
if(tail){const e=Math.max(5,2*k-1);add(foot(x,0,9,e));x+=T+9+e+gap-4}else{add(box(x,0,T,base));x+=T+gap+1}
cut();
const H=base,r0=.52*R,off=.38*R*Math.SQRT1_2,seams=seamPath([0,0,Math.PI],r0),em=v=>+(v/H).toFixed(4)+'em';
const letter=(l,s)=>`<i style="width:${em(l.w)};${s}"><svg viewBox="${f(l.x)} 0 ${f(l.w)} ${H}" fill="currentColor" stroke="currentColor" stroke-width="${2*k}" stroke-linejoin="round" aria-hidden="true">${l.p.map(p=>`<path d="${p.d}"${p.hole?' fill-rule="evenodd"':''}${p.t?` transform="rotate(${p.t.join(' ')})"`:''}/>`).join('')}</svg></i>`;
return {W:x+2*R,H,seamAt:at,seams,
 /* the ball in the eye as a flat picture, for the front of the 3D ball */
 face(c,w,col){c.fillStyle=col;c.fillRect(0,0,w,w);c.save();c.translate(w/2,w/2);c.scale(w/2/r0,w/2/r0);c.fillStyle='#fff';c.fill(new Path2D(seams));c.restore()},
 eye:(asc+R)/H,top:asc/H,off:off/H,pupil:2*r0/H,
 /* for the page: a letter at a time, sized in ems. .stem is the white of the eye, .dot is the ball in it */
 html:(col,wait=()=>'')=>L.map((l,i)=>letter(l,wait(i))).join('')+`<i class="eye" style="width:${em(2*R)};${wait(L.length)}"><b class="stem"></b><span class="dot" style="left:${em(R+off)};top:${em(asc+R+off)};width:${em(2*r0)};height:${em(2*r0)};background:${col}"><svg viewBox="${-r0} ${-r0} ${2*r0} ${2*r0}" fill="currentColor"><path d="${seams}"/></svg></span></i>`,
 /* for the rackets: painted on a canvas. No seams on the ball and it sits further in, or at this size the o reads as an e */
 paint(c,x1,y1,h,col){c.save();c.translate(x1,y1);c.scale(h/H,h/H);c.fillStyle=c.strokeStyle=col;c.lineWidth=2*k;c.lineJoin='round';for(const l of L)for(const p of l.p){c.save();if(p.t){c.translate(p.t[1],p.t[2]);c.rotate(p.t[0]*Math.PI/180);c.translate(-p.t[1],-p.t[2])}const q=new Path2D(p.d);c.fill(q,p.hole?'evenodd':'nonzero');c.stroke(q);c.restore()}
  c.translate(x+R,asc+R);c.beginPath();c.arc(0,0,R,0,7);c.fill();c.translate(off*.55,off*.55);c.globalCompositeOperation='destination-out';c.beginPath();c.arc(0,0,r0*.92,0,7);c.fill();c.restore()}};
})();
