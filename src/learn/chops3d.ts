
import * as THREE from "three";
import { glowTex, rng } from "./common";

function rockTex(base: string, light: string, seed: number, bands = 10) {
  const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d')!;const R=rng(seed);
  x.fillStyle=base;x.fillRect(0,0,512,512);
  for(let i=0;i<bands;i++){const y=R()*512,h=4+R()*30;x.fillStyle=i%2?'rgba(0,0,0,.18)':'rgba(255,255,255,.05)';x.fillRect(0,y,512,h);}
  for(let i=0;i<14000;i++){x.fillStyle=R()<.55?'rgba(0,0,0,.3)':light;x.globalAlpha=.05+R()*.12;const s=.8+R()*1.8;x.fillRect(R()*512,R()*512,s,s);}
  x.globalAlpha=1;
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
export const G = { top: 0, capT: -9.2, payT: -10.6, payB: -14.2, bot: -19.5, W: 9, Dp: 6 };
export const WX = -1.2;
export const WZ = G.Dp; // well axis on the front cut face
export const R_HOLE = 0.62;
export const R_CO = 0.48;
export const R_CI = 0.42;

export function buildWorld(scene: THREE.Scene) {
  const world=new THREE.Group();scene.add(world);
  const layers: [number, number, string, string, number][] = [
    [0,-.6,'#2c3328','#8a9a78',3],
    [-.6,-3.4,'#4a4036','#c0ab90',12],
    [-3.4,-6.2,'#3a3c42','#a0a8b4',14],
    [-6.2,G.capT,'#463d34','#b8a48a',12],
    [G.capT,G.payT,'#2a2d33','#9098a6',8],
    [G.payT,G.payB,'#3b2614','#e0a060',10],
    [G.payB,G.bot,'#30333a','#9aa2ae',14],
  ];
  const rock=new THREE.Group();world.add(rock);
  layers.forEach(([a,b,col,lt,n],i)=>{
    const t=rockTex(col,lt,i*17+3,n);t.repeat.set(.09,.18);t.anisotropy=4;
    const m=new THREE.MeshStandardMaterial({map:t,roughness:.92,metalness:0,envMapIntensity:.25,emissive:0xffffff,emissiveMap:t,emissiveIntensity:i===5?.45:.18});
    // footprint in x, -z ; notch at the well
    const s=new THREE.Shape();
    s.moveTo(-G.W,-G.Dp);
    s.lineTo(WX-R_HOLE,-G.Dp);
    s.absarc(WX,-G.Dp,R_HOLE,Math.PI,0,true);
    s.lineTo(G.W,-G.Dp);s.lineTo(G.W,G.Dp);s.lineTo(-G.W,G.Dp);s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:a-b,bevelEnabled:false,curveSegments:24});
    g.rotateX(-Math.PI/2);
    const mesh=new THREE.Mesh(g,m);mesh.position.y=b;rock.add(mesh);
  });
  // edge lines
  const edges=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(G.W*2,-G.bot,G.Dp*2)),new THREE.LineBasicMaterial({color:0x8fa6c8,transparent:true,opacity:.18}));
  edges.position.y=G.bot/2;world.add(edges);

  // pay glow
  const glow=glowTex();
  const pg=new THREE.Mesh(new THREE.PlaneGeometry(G.W*2.2,6),new THREE.MeshBasicMaterial({map:glow,color:0xff8a3a,transparent:true,opacity:.12,depthWrite:false,blending:THREE.AdditiveBlending}));
  pg.position.set(WX,(G.payT+G.payB)/2,G.Dp+.02);world.add(pg);

  // surface equipment
  const surf=new THREE.Group();world.add(surf);
  const steel=new THREE.MeshStandardMaterial({color:0x9aa3ad,metalness:.8,roughness:.35});
  const dark=new THREE.MeshStandardMaterial({color:0x1c1d20,metalness:.4,roughness:.5});
  const head=new THREE.Mesh(new THREE.CylinderGeometry(.55,.7,1.1,24),steel);head.position.set(WX,.55,WZ-.7);surf.add(head);
  const drive=new THREE.Mesh(new THREE.BoxGeometry(1.3,.8,1.1),new THREE.MeshStandardMaterial({color:0xc77a3a,metalness:.5,roughness:.4}));drive.position.set(WX,1.5,WZ-.7);surf.add(drive);
  const tank=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,3.6,32),dark);tank.position.set(WX+5.2,1.8,WZ-3);surf.add(tank);
  const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,4.6,8),steel);pipe.rotation.z=Math.PI/2;pipe.position.set(WX+2.6,.7,WZ-1.6);pipe.rotation.y=.45;surf.add(pipe);
  // a few low trees
  const R=rng(9);const tm=new THREE.MeshStandardMaterial({color:0x1e2a22,roughness:1});
  for(let i=0;i<26;i++){const x=-8.5+R()*17,z=-5.6+R()*7;if(Math.abs(x-WX)<2.5&&z>1||Math.abs(x-WX-5.2)<2.2&&z>0)continue;const h=.8+R()*1.1;const tr=new THREE.Mesh(new THREE.ConeGeometry(.32*h,h,7),tm);tr.position.set(x,h/2,z);surf.add(tr);}

  // ---- wellbore (half cut) ----
  const well=new THREE.Group();well.position.set(WX,0,WZ);world.add(well);
  const WB=-18.2;
  // half cylinder behind the cut plane
  const half = (r: number, y0: number, y1: number, mat: THREE.Material, seg = 40) => {const g=new THREE.CylinderGeometry(r,r,y0-y1,seg,1,true,Math.PI/2,Math.PI);const m=new THREE.Mesh(g,mat);m.position.y=(y0+y1)/2;return m;};
  const wall = (r0: number, r1: number, y0: number, y1: number, mat: THREE.Material) => {const g=new THREE.Group();for(const s of [-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(r1-r0,y0-y1),mat);p.position.set(s*(r0+r1)/2,(y0+y1)/2,.005);g.add(p);}return g;};
  const cementM=new THREE.MeshStandardMaterial({color:0x77736c,roughness:.95,side:THREE.DoubleSide});
  const caseM=new THREE.MeshStandardMaterial({color:0xc9d0d8,metalness:.85,roughness:.28,side:THREE.DoubleSide});
  const caseIn=new THREE.MeshStandardMaterial({color:0x3e4650,metalness:.6,roughness:.45,side:THREE.DoubleSide});
  // backing so rock doesn't show through the bore
  
  const bore=new THREE.Group();well.add(bore);
  // draw the interior in front of the cut face by shifting the half-shells forward
  bore.position.z=0;
  bore.add(half(R_HOLE-.005,0,WB,cementM));
  bore.add(half(R_CI,0,WB,caseIn));
  bore.add(wall(R_CO,R_HOLE,0,WB,cementM));
  bore.add(wall(R_CI,R_CO,0,WB,caseM));
  // surface casing
  const sc=new THREE.Group();well.add(sc);sc.position.z=0;
  sc.add(wall(R_HOLE+.02,R_HOLE+.1,0,-3.2,caseM));
  sc.add(wall(R_HOLE+.1,R_HOLE+.22,0,-3.2,cementM));
  const plug=new THREE.Mesh(new THREE.PlaneGeometry(R_CO*2,.3),cementM);plug.position.set(0,WB+.15,.01);bore.add(plug);

  const underMat=(rock.children[6] as THREE.Mesh).material;
  const fillN=new THREE.Mesh(new THREE.CylinderGeometry(R_HOLE,R_HOLE,WB-G.bot,24,1,false,Math.PI/2,Math.PI),underMat);fillN.position.set(0,(WB+G.bot)/2,0);well.add(fillN);
  const fillF=new THREE.Mesh(new THREE.PlaneGeometry(R_HOLE*2,WB-G.bot),underMat);fillF.position.set(0,(WB+G.bot)/2,0);well.add(fillF);
  // perforations
  const perf=new THREE.Group();bore.add(perf);
  const perfM=new THREE.MeshStandardMaterial({color:0x1a0e06,emissive:0xff7a20,emissiveIntensity:.35,roughness:.6});
  const rimM=new THREE.MeshBasicMaterial({color:0xffb066});
  const P0=G.payT-.5,P1=G.payB+.5;
  for(let i=0;i<22;i++){const y=P0-(P0-P1)*i/21;const a=Math.PI/2+((i*.382)%1)*Math.PI;
    const d=new THREE.Mesh(new THREE.CircleGeometry(.07,16),perfM);const rr=new THREE.Mesh(new THREE.RingGeometry(.06,.078,20),rimM);rr.position.z=.002;d.add(rr);
    d.position.set(Math.sin(a)*(R_CI-.01),y,Math.cos(a)*(R_CI-.01));d.lookAt(0,y,0);perf.add(d);
    if(i%3==0)for(const s of [-1,1]){const b=new THREE.Mesh(new THREE.PlaneGeometry(R_HOLE-R_CI+.02,.06),new THREE.MeshBasicMaterial({color:0x120a05}));b.position.set(s*(R_CI+R_HOLE)/2,y,.012);perf.add(b);}
  }

  // completion: tubing, rods, pump, tailpipe
  const comp=new THREE.Group();bore.add(comp);
  const RT=.24, RTI=.2;
  const tubM=new THREE.MeshStandardMaterial({color:0x8fa0b4,metalness:.8,roughness:.3,side:THREE.DoubleSide});
  const tubIn=new THREE.MeshStandardMaterial({color:0x4a2c14,emissive:0x2a1406,roughness:.6,side:THREE.DoubleSide});
  const pumpT=G.payB+1.6, pumpB=G.payB-.9;
  comp.add(half(RTI,0,pumpT,tubIn,24));comp.add(wall(RTI,RT,0,pumpT,tubM));
  const rod=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,-pumpT,10),new THREE.MeshStandardMaterial({color:0xd08a4a,metalness:.8,roughness:.3}));rod.position.y=pumpT/2;comp.add(rod);
  const statM=new THREE.MeshStandardMaterial({color:0x5d6b7c,metalness:.8,roughness:.3,side:THREE.DoubleSide});
  comp.add(half(.25,pumpT,pumpB,new THREE.MeshStandardMaterial({color:0x24262b,roughness:.8,side:THREE.DoubleSide}),24));
  comp.add(wall(.19,.25,pumpT,pumpB,new THREE.MeshStandardMaterial({color:0x15161a,roughness:.9})));
  comp.add(wall(.24,.3,pumpT,pumpB,statM));
  const helix=[];const turns=7;for(let i=0;i<=200;i++){const t=i/200;const a=t*turns*Math.PI*2;helix.push(new THREE.Vector3(Math.cos(a)*.09,pumpT-(pumpT-pumpB)*t,Math.sin(a)*.09));}
  const rotor=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix),200,.075,10),new THREE.MeshStandardMaterial({color:0xe8edf2,metalness:1,roughness:.18}));
  comp.add(rotor);
  const tpT=pumpB,tpB=pumpB-.45;
  comp.add(half(.2,tpT,tpB,tubIn,20));comp.add(wall(.18,.22,tpT,tpB,tubM));
  for(let i=0;i<3;i++){const s=new THREE.Mesh(new THREE.PlaneGeometry(.035,.28),new THREE.MeshBasicMaterial({color:0xffb066}));const a=Math.PI*.75+i*.5*Math.PI/2;s.position.set(Math.sin(a)*.19,(tpT+tpB)/2,Math.cos(a)*.19);s.lookAt(0,(tpT+tpB)/2,0);comp.add(s);}
  // sump sand
  const sump=new THREE.Group();bore.add(sump);
  const sandM=new THREE.MeshStandardMaterial({color:0xc9a36e,roughness:.8});
  const sg=new THREE.IcosahedronGeometry(.045,0);
  const sumpN=500;const sumpI=new THREE.InstancedMesh(sg,sandM,sumpN);const m4=new THREE.Matrix4();
  for(let i=0;i<sumpN;i++){const a=Math.PI/2+R()*Math.PI,r=Math.sqrt(R())*(R_CI-.05);m4.makeTranslation(Math.sin(a)*r,WB+.3+R()*(tpB-.3-WB-.3),Math.cos(a)*r);sumpI.setMatrixAt(i,m4);}
  sump.add(sumpI);

  // wormholes on the cut face
  const worms=new THREE.Group();world.add(worms);
  const paths: { curve: THREE.CatmullRomCurve3; depth: number }[] = [];
  const wormM=new THREE.MeshStandardMaterial({color:0x2a160b,emissive:0xa04a14,emissiveIntensity:.6,roughness:.5,metalness:.1});
  const wormMeshes: { mesh: THREE.Mesh; depth: number; count: number }[] = [];
  function branch(p: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number) {
    const pts=[p.clone()];let cur=p.clone();const d=dir.clone();const n=12;
    for(let i=0;i<n;i++){d.y+=(R()-.5)*.45;d.y*=.8;d.normalize();cur=cur.clone().addScaledVector(d,len/n);cur.y=Math.min(G.payT-.3,Math.max(G.payB+.3,cur.y));cur.x=Math.max(-G.W+.4,Math.min(G.W-.4,cur.x));pts.push(cur);}
    const curve=new THREE.CatmullRomCurve3(pts);
    const geo=new THREE.TubeGeometry(curve,60,rad,8);
    const pa=geo.attributes.position;
    for(let i=0;i<=60;i++){const c=curve.getPointAt(i/60);const k=1-.6*i/60;for(let j=0;j<=8;j++){const v=i*9+j;pa.setXYZ(v,c.x+(pa.getX(v)-c.x)*k,c.y+(pa.getY(v)-c.y)*k,G.Dp+(pa.getZ(v)-c.z)*k*.4);}}
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,wormM);mesh.position.z=.01;worms.add(mesh);
    wormMeshes.push({mesh,depth,count:geo.index!.count});paths.push({curve,depth});
    if(depth<2){const k=depth==0?3:1;for(let j=0;j<k;j++){const t=.35+j*.2+R()*.08;const q=curve.getPoint(Math.min(.9,t));const tg=curve.getTangent(Math.min(.9,t));const nd=new THREE.Vector3(tg.x,tg.y+((j+depth)%2?.6:-.6),0).normalize();branch(q,nd,len*.45,rad*.65,depth+1);}}
  }
  for(const s of [-1,1])for(let i=0;i<3;i++){const y=G.payT-.9-i*1.0;branch(new THREE.Vector3(WX+s*R_HOLE,y,G.Dp),new THREE.Vector3(s,(1-i)*.3,0),s<0?5.6:7.2,.1,0);}
  // loosened halo
  const halo=new THREE.Mesh(new THREE.PlaneGeometry(5,3.6),new THREE.MeshBasicMaterial({map:glow,color:0xffa050,transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending}));
  halo.position.set(WX,(G.payT+G.payB)/2,G.Dp+.015);worms.add(halo);

  // flowing sand grains along wormholes
  const FN=300;const flow=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.04,0),new THREE.MeshBasicMaterial({color:0xffcf8a}),FN);
  const fseed=Array.from({length:FN},()=>({p:Math.floor(R()*paths.length),o:R(),s:.05+R()*.06}));
  world.add(flow);

  // slurry rising in tubing
  const SN=420;const slurry=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.035,0),new THREE.MeshStandardMaterial({color:0xe0b070,emissive:0x8a4a18,emissiveIntensity:.8}),SN);
  const sseed=Array.from({length:SN},()=>({o:R(),a:Math.PI/2+R()*Math.PI,r:.08+R()*.1}));
  bore.add(slurry);
  // gas in annulus
  const GN=220;const gas=new THREE.InstancedMesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshStandardMaterial({color:0x9cc8f0,emissive:0x3a78b8,emissiveIntensity:1,transparent:true,opacity:.85}),GN);
  const gseed=Array.from({length:GN},()=>({o:R(),a:Math.PI/2+R()*Math.PI,r:.3+R()*.08}));
  bore.add(gas);

  // foamy oil close-up cluster: a magnified sphere of grains and bubbles
  const foam=new THREE.Group();world.add(foam);
  foam.position.set(WX+3.6,(G.payT+G.payB)/2,G.Dp+2.4);
  const lens=new THREE.Mesh(new THREE.SphereGeometry(1.7,48,32),new THREE.MeshStandardMaterial({color:0x3a200e,emissive:0x241105,roughness:.6,side:THREE.BackSide}));
  foam.add(lens);
  const glass=new THREE.Mesh(new THREE.SphereGeometry(1.71,48,32),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.05,transparent:true,opacity:.08,clearcoat:1,depthWrite:false}));foam.add(glass);
  const ringM=new THREE.Mesh(new THREE.TorusGeometry(1.72,.018,8,96),new THREE.MeshBasicMaterial({color:0xf0a35a,transparent:true,opacity:.8}));foam.add(ringM);
  const grainM=new THREE.MeshStandardMaterial({color:0xa88a62,roughness:.75,flatShading:true});
  for(let i=0;i<26;i++){const v=new THREE.Vector3(R()*2-1,R()*2-1,R()*2-1);if(v.length()>1)v.normalize();v.multiplyScalar(1.3);const g=new THREE.Mesh(new THREE.IcosahedronGeometry(.1+R()*.08,1),grainM);g.position.copy(v);g.scale.set(1,.8+R()*.3,.9);g.rotation.set(R()*3,R()*3,R()*3);foam.add(g);}
  const bubM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec3 n;varying vec3 v;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',fragmentShader:'varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.2);float s=pow(max(dot(normalize(n),normalize(vec3(-.4,.6,.7))),0.),40.);gl_FragColor=vec4(vec3(.55,.78,1.)*(f*1.3+.06)+s,1.);}'});
  const bubs: THREE.Mesh[] = [];
  for(let i=0;i<110;i++){const v=new THREE.Vector3(R()*2-1,R()*2-1,R()*2-1);if(v.length()>1)v.normalize();v.multiplyScalar(1.5);const b=new THREE.Mesh(new THREE.SphereGeometry(.05+R()*.06,16,12),bubM);b.position.copy(v);b.userData.o=v.clone();b.userData.ph=R()*6;foam.add(b);bubs.push(b);}
  // drill progress mask: we animate the well by scaling y from top
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshBasicMaterial({map:glow,color:0x35507a,transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending}));fl.rotation.x=-Math.PI/2;fl.position.y=G.bot-.2;world.add(fl);
  return {wormM,drive,tank,pipe,world,well,bore,perf,comp,rotor,worms,wormMeshes,flow,fseed,paths,slurry,sseed,gas,gseed,foam,bubs,ringM,sump,surf,pumpT,pumpB,tpT,tpB,P0,P1,WB,halo,pg,m4};
}
