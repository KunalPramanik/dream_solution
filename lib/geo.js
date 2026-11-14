export const dist=(a,b,c,d)=>{const t=x=>x*Math.PI/180,l=t(c-a),g=t(d-b),h=Math.sin(l/2)**2+Math.cos(t(a))*Math.cos(t(c))*Math.sin(g/2)**2;return 2*6371000*Math.asin(Math.sqrt(h))};
