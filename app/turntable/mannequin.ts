// Coordinates are in centimetres on the reference mannequin. Positive z faces the shopper.
type Point = [number, number, number];
type Face = { vertices: Point[]; colour: string };
type Ring = [y: number, halfWidth: number, halfDepth: number, x?: number, z?: number];
export type Outfit = "base" | "shirt" | "dress";

export function makeMannequin(outfit: Outfit): Face[] {
  const faces: Face[] = [];
  const wood = "#bb926e", trousers = "#444a49", linen = "#e5dac1", knit = "#4c5552";
  function loft(rings: Ring[], colour: string, folds = 0) {
    const count = 36;
    const rows = rings.map(([y, w, d, x = 0, z = 0]) =>
      Array.from({ length: count }, (_, i): Point => {
        const angle = i * 2 * Math.PI / count;
        const ripple = 1 + folds * Math.cos(8 * angle);
        return [x + w * Math.sin(angle) * ripple, y, z + d * Math.cos(angle) * ripple];
      }));
    for (let j = 1; j < rows.length; j++) {
      for (let i = 0; i < count; i++) {
        const next = (i + 1) % count;
        faces.push({ vertices: [rows[j-1][i], rows[j-1][next], rows[j][next], rows[j][i]], colour });
      }
    }
    faces.push({ vertices: [...rows[0]].reverse(), colour }, { vertices: rows[rows.length-1], colour });
  }
  for (const s of [-1, 1]) {
    loft([[2,4,9,9*s,3],[4,4.4,10,9*s,3],[8,3.6,6,9*s,1]], "#473d34");
    loft([[7,5.2,5,9*s],[30,6,6,9*s],[50,6.5,7,8.5*s],[68,8,8,8*s],[88,9,10,8*s]], trousers);
    loft([[70,2,2,28*s],[74,3.3,2.5,28*s],[81,2.8,2.7,27*s],[95,4.5,4.3,26*s],[108,4.2,4.4,24*s],[122,5.1,5.5,22*s],[135,5.8,6,19*s],[140,3,4,17*s]], wood);
  }
  loft([[77,16.5,11],[85,18.1,12.1],[91,18,12.2],[93,17.8,12.1]], trousers);
  loft([[92,16.8,11.4],[97,16,11],[106,14,10],[117,16,11],[128,19,12],[136,20,10],[141,16,8],[144,5.6,5.6]], outfit === "base" ? "#a58365" : wood);
  loft([[141,5.3,5.4],[150,4.6,5],[154,5.2,5.3]],wood);
  loft([[149,2.6,4,0,2],[151,5.4,6,0,1.6],[156,7.2,8,0,.6],[163,8.2,9],[169,7.6,8],[173,5.8,6],[175,2.4,2.8]],wood);
  // A small nose gives the otherwise featureless wooden head an identifiable profile.
  loft([[157,1.4,1.8,0,8],[159,1.7,2.1,0,8.6],[163,.7,.8,0,8.4]], wood);
  if (outfit === "shirt") {
    loft([[87,19,13],[89,19.3,13.2],[107,18.2,12.3],[126,20,13.1],[136,20.8,11.5],[140,17,9],[143,6.3,6.3]],linen,.012);
    for (const s of [-1,1]) {
      loft([[117,6.6,7.6,23*s],[119,6.8,7.7,23*s],[132,7.1,8.3,20*s],[138,5.4,6.8,17*s],[140,3.4,4.8,16*s]], linen);
      faces.push({ vertices: [[0,135,12],[s*6,143.6,3.8],[s*10,138,8.7],[s*6,132,12.3]], colour:"#d2c4a9" });
    }
    for (const [y,z] of [[94,13],[104,12.7],[115,12.9],[126,13.4],[134,12.1]]) {
      loft([[y-.65,.6,.5,0,z],[y+.65,.6,.5,0,z]],"#726451");
    }
    faces.push({ vertices:[[7,124,12.6],[13,124,10.6],[13,118,10.4],[10,116,11.8],[7,118,12.4]], colour:"#d8cdb6" });
  } else if (outfit === "dress") {
    loft([[41,23,17],[43,23,17],[65,21,15],[88,19.4,13.6],[104,15.7,11.6],[119,18,12.7],[132,20,12.2],[139,16,9],[142,7,7]],knit,.024);
    for (const s of [-1,1]) loft([[125,6.8,7.6,22*s],[136,6.3,7.4,19*s],[139,4.2,5.6,16*s]],knit);
  }
  return faces;
}

export function drawMannequin(canvas: HTMLCanvasElement, faces: Face[], angle: number, height: number, weight: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(w*dpr), pixelHeight = Math.round(h*dpr);
  if (canvas.width !== width || canvas.height !== pixelHeight) {
    canvas.width = width; canvas.height = pixelHeight;
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,w,h);
  const yaw = angle*Math.PI/180, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const pitch = .075, cp = Math.cos(pitch), sp = Math.sin(pitch);
  const scale = Math.min(h*.88/200, w/105);
  const vertical = height/175, girth = Math.sqrt(weight/65/vertical);
  const floor = h*.94;
  function transform([x,y,z]: Point): Point {
    const depth = (z*cos-x*sin)*girth;
    return [(x*cos+z*sin)*girth, y*vertical*cp-depth*sp, depth*cp+y*vertical*sp];
  }
  ctx.fillStyle = "rgba(67,57,43,.11)";
  ctx.beginPath(); ctx.ellipse(w/2,floor,34*scale,3.6*scale,0,0,2*Math.PI); ctx.fill();
  const projected = faces.map(face => {
    const points = face.vertices.map(transform);
    return { points, colour: face.colour, depth: points.reduce((sum,p)=>sum+p[2],0)/points.length };
  }).sort((a,b)=>a.depth-b.depth);
  for (const { points, colour } of projected) {
    const [a,b,c] = points;
    const u = b.map((n,i)=>n-a[i]), v = c.map((n,i)=>n-a[i]);
    const nx = u[1]*v[2]-u[2]*v[1], ny = u[2]*v[0]-u[0]*v[2], nz = u[0]*v[1]-u[1]*v[0];
    const length = Math.hypot(nx,ny,nz) || 1;
    const light = .79 + .22*Math.max(-.6,(-.5*nx+.55*ny+.67*nz)/length);
    const rgb = [1,3,5].map(i=>Math.round(parseInt(colour.slice(i,i+2),16)*light));
    ctx.fillStyle = ctx.strokeStyle = 'rgb('+rgb.join(',')+')';
    ctx.beginPath();
    points.forEach(([x,y],i)=> {
      if (i===0) ctx.moveTo(w/2+x*scale,floor-y*scale);
      else ctx.lineTo(w/2+x*scale,floor-y*scale);
    });
    ctx.closePath(); ctx.fill(); ctx.lineWidth=.45; ctx.stroke();
  }
}
