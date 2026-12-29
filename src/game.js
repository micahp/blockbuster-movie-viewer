import {clone as cloneRig} from 'three/addons/utils/SkeletonUtils.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a),pi=Math.PI,{sin,cos,max,min,abs}=Math,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
let s=new T.Scene,c=new T.PerspectiveCamera(54,1,.035,45),r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
document.body.append(r.domElement);const gl=r.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info'),soft=dbg&&/swiftshader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
r.setPixelRatio(soft?.65:min(1.4,devicePixelRatio));s.background=new T.Color(0x172544);s.fog=new T.FogExp2(0x7586a6,.011)
let redraw=true,lastDraw='',lastFocus=null
function resize(){redraw=true;r.setSize(innerWidth,innerHeight);c.aspect=innerWidth/innerHeight;c.fov=c.aspect<1?69:53;c.updateProjectionMatrix()}onresize=resize;resize()
let navy=0x103886,y=0xffbd13,k=0x20202a,w=0xfff9ea,metal=0x969da8,black=0x101321
function put(p,a,x=0,h=0,z=0){p.add(a);a.position.set(x,h,z);return a}
function group(p,...a){return put(p,new T.Group,...a)}
function mesh(p,g,col,...a){return put(p,new T.Mesh(g,col.isMaterial?col:new T.MeshStandardMaterial({color:col})),...a)}
function b(p,col,x,h,z,l,u,d,rad=0){return mesh(p,rad?new RoundedBoxGeometry(l,u,d,2,rad):new T.BoxGeometry(l,u,d),col,x,h,z)}
function e(p,col,x,h,z,l,u,d){let a=mesh(p,new T.SphereGeometry(1,28,20),col,x,h,z);a.scale.set(l,u,d);return a}
function paint(fn,W=512,H=256){let a=document.createElement('canvas');a.width=W;a.height=H;fn(a.getContext('2d'),W,H);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,transparent:true})}
function face(p,m,x,h,z,l,u){return mesh(p,new T.PlaneGeometry(l,u),m,x,h,z)}
function sign(p,str,x,h,z,l,u,color='#ffcb20',bg='transparent'){return face(p,paint(a=>{a.fillStyle=bg;a.fillRect(0,0,512,256);a.fillStyle=color;a.font='italic 1000 190px Arial';a.textAlign='center';a.fillText(str,256,197,490)}),x,h,z,l,u)}
const store=group(s),lights=new T.MeshBasicMaterial({color:0xfffff6})
s.add(new T.HemisphereLight(0xfffbef,0xc8d2ff,2.08));put(s,new T.DirectionalLight(0xfff8e7,1.25),3,7,4);put(s,new T.DirectionalLight(0xe5eeff,.9),-4,5,-5)
function label(p,str,x,h,z,l,u,color='#ffca18',bg=null,italic=true){
let m=paint((a,W,H)=>{if(bg){a.fillStyle=bg;a.fillRect(0,0,W,H)}a.fillStyle=color;a.font=(italic?'italic ':'')+'1000 '+H*.76+'px Arial';a.textAlign='center';a.fillText(str,W/2,H*.77,W*.94)},1024,Math.round(1024*u/l));m.alphaTest=.4;m.transparent=false;return face(p,m,x,h,z,l,u)}
function batch(p){
 p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert(),mats=new Map()
 p.traverse(n=>{if(!n.isMesh)return;let g=n.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,n.matrixWorld));if(g.index)g=g.toNonIndexed();let key=n.material.map?n.material.uuid:n.material.type+n.material.color.getHex();if(!mats.has(key))mats.set(key,[n.material,[]]);mats.get(key)[1].push(g)})
 p.clear();for(let [m,gs] of mats.values())mesh(p,mergeGeometries(gs),m)
}
let carpet=paint((a,W,H)=>{let d=a.createImageData(W,H);for(let i=0;i<d.data.length;i+=4){let q=Math.random()*52;d.data.set([9+.49*q,34+.79*q,84+q,255],i)}a.putImageData(d,0,0)},512,512)
carpet.map.wrapS=carpet.map.wrapT=T.RepeatWrapping;carpet.map.repeat.set(14,20);carpet.transparent=false
// 70 feet of storefront by 100 feet of depth, all scene units in meters.
const W=70*.3048,D=100*.3048,X=W/2,Z=D/2
b(store,carpet,0,-.06,0,W,.12,D)
b(store,0xe1dfd7,0,4.21,0,W,.10,D)
for(let i=-17;i<=17;i++)b(store,0xb9b8b4,i*.61,4.155,0,.013,.012,D)
for(let i=-12;i<=12;i++)b(store,0xb9b8b4,0,4.155,i*1.22,W,.012,.013)
for(let i=-4;i<=4;i++)for(let j=-6;j<=6;j++){
 let x=i*2.44,z=j*2.44
 b(store,0xb8bbc2,x,4.135,z,.55,.047,1.33)
 b(store,lights,x,4.104,z,.48,.019,1.22)
 b(store,0xd9dbe3,x,4.091,z,.025,.01,1.22)
}
const bounds=[],sections=[],slots=[],labels=[],heldBag=[]
function block(x,z,w,d,obj){bounds.push({x,z,w:w/2,d:d/2,obj})}
let shade=paint(a=>{a.scale(1,.5);let g=a.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,'#050819d6');g.addColorStop(.48,'#03081b60');g.addColorStop(1,'#02041300');a.fillStyle=g;a.fillRect(0,0,512,512)})
shade.depthWrite=false
function shadow(p,x,z,w,d){return face(p,shade,x,.005,z,w,d).rotateX(-pi/2)}
function ticketSign(p,x,h,z,size){
 let a=group(p,x,h,z);a.rotation.z=.15;a.scale.setScalar(size)
 b(a,y,0,0,0,2.16,.94,.08,.045);b(a,0x103579,0,0,.04,2.09,.87,.04,.03)
 label(a,'BLOCKBUSTER',0,.10,.064,2.03,.53);label(a,'VIDEO',.39,-.24,.064,.96,.31);return a
}
for(let [x,z,angle,len,title] of [[0,-Z,0,W,'NEW RELEASES'],[-X,0,pi/2,D,'MOVIES'],[X,0,-pi/2,D,'GAMES']]){
 const p=group(store,x,0,z);p.rotation.y=angle
 b(p,0xf0e9ce,0,2.1,0,len,4.2,.14)
 b(p,navy,0,3,.09,len,1.45,.06)
 b(p,y,0,2.31,.13,len,.1,.03)
 b(p,y,0,3.71,.13,len,.045,.03)
 for(let u of [-1,1]){
 ticketSign(p,u*len*.354,3.02,.19,1.03)
 for(let j=0;j<4;j++)b(p,0x1e54a2,u*(len*.247+j*.24),3,.14,.11,1.3,.016).rotation.z=-.34
 }
 label(p,title,0,3.05,.16,title==='NEW RELEASES'?7.1:4.1,.85)
}
let glass=group(store,0,0,Z-.08);glass.rotation.y=pi
let windows=paint((a,W,H)=>{let g=a.createLinearGradient(0,0,0,H);g.addColorStop(0,'#020826');g.addColorStop(.6,'#223254');g.addColorStop(1,'#090f23');a.fillStyle=g;a.fillRect(0,0,W,H);for(let i=0;i<90;i++){let x=Math.random()*W,h=H*(.46+Math.random()*.18);a.fillStyle=i%3?'#f69f62':'#cee3ff';a.fillRect(x,h,4,2);a.globalAlpha=.14;a.fillRect(x,h+H*.18,3,Math.random()*55);a.globalAlpha=1}},2048,512)
face(glass,windows,0,2,0,W,4.1)
for(let i=-10;i<=10;i+=2)b(glass,k,i,2,.02,.075,4.1,.07)
for(let i of [.16,1.04,2.75,3.52])b(glass,k,0,i,.02,W,.085,.09)
b(glass,navy,0,3.45,.06,W,1.32,.1);ticketSign(glass,0,3.12,.16,1.1)
for(let i of [-1,1])b(glass,metal,i*.18,1.23,.12,.05,.61,.06)
// Atlas cells are inset to keep the neighboring product out of the mipmaps.
function printStock(file) {
 const map=new T.TextureLoader().load(file,()=>{redraw=true})
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.48})
}
const cartons=printStock('candy.png'),labelsPET=printStock('drinks.png')
function panel(geo,i){
 const uv=geo.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,(i%2+.012+.976*uv.getX(j))/2,1-(Math.floor(i/2)+.976-.95*uv.getY(j))/4)
 return geo
}
const inks=[0xefad05,0xb21426,0xffc925,0x005535,0xdf5315,0xdbee02,0x50156f,0xb41526]
const boxes=inks.map((col,i)=>panel(new T.PlaneGeometry(1,1),i))
// A pinched pillow pack uses a corrugated heat seal at either end.
const pouchTypes=new Set([1,2,4,5,7])
const packs=new Map()
function packet(i,side){
 const key=i*2+(side===1?1:0)
 if(packs.has(key))return packs.get(key)
 const geo=new T.PlaneGeometry(1,1,20,10)
 const pos=geo.attributes.position
 for(let j=0;j<pos.count;j++){
  const u=pos.getX(j),v=pos.getY(j),edge=Math.abs(u)*2
  const rib=Math.sin(52*v+3*u)*.012
  const width=1-.22*Math.sin(Math.PI*edge)
  const z=.48*Math.pow(Math.max(0,1-(v*2)**2),.56)*Math.max(0,1-edge**6)
  pos.setXYZ(j,u+Math.cos(30*v)*.005*edge,v*width+.012*Math.sin(u*15+i),side*z+edge**3*(rib*3+.05*Math.sin(17*u+v*4))+z*.05*Math.cos(35*u-4*v))
 }
 geo.computeVertexNormals()
 panel(geo,i);packs.set(key,geo);return geo
}
const foil=new T.MeshPhongMaterial({map:cartons.map,side:T.DoubleSide,specular:0x494949,shininess:45})
function carton(p,i,x,h,z,width,height,depth,tilt){
 const q=group(p,x,h,z)
 q.rotation.y=tilt;q.rotation.x=-.075
 if(pouchTypes.has(i)){
  q.rotation.z=tilt*.48
  const hh=height*(i===7?.82:1.08)
  q.position.y+=(hh-height)*.47
  for(const side of [1,-1]){
   mesh(q,packet(i,side),foil).scale.set(width*.94,hh,depth)
   b(q,inks[i],side*.489*width,0,0,width*.052,hh*.98,.002)
  }
  return
 }
 b(q,inks[i],0,0,0,width,height,depth)
 mesh(q,boxes[i],cartons,0,0,depth/2+.0006).scale.set(width*.997,height*.989,1)
 mesh(q,boxes[i],cartons,0,height/2+.0005,0).rotateX(-pi/2).scale.set(width*.98,depth*.95,1)
}

function priceTag(price,title){
 let m=paint((a,W,H)=>{
  a.fillStyle='#f8f5e5';a.fillRect(0,0,W,H)
  a.fillStyle='#fbd332';a.fillRect(W*.57,0,W*.43,H)
  a.fillStyle='#0a1840';a.font='bold 31px Arial';a.fillText(title,9,36,275)
  for(let i=0;i<65;i++)a.fillRect(9+4*i,47,1+(i*7%3),28)
  a.font='900 68px Arial';a.fillText(price,305,68,192)
 },512,88);m.transparent=false;return m
}
function snackRack(root){
 const names=['MILK DUDS','SKITTLES','PEANUT M&M’S','JUNIOR MINTS','REESE’S PIECES','SOUR PATCH KIDS','RAISINETS','TWIZZLERS']
 const tags=names.map(n=>priceTag('$1.29',n))
 const dark=0x192338,chrome=0x9aabb9
 b(root,dark,0,.101,0,3.76,.19,.89)
 b(root,0x112447,0,.81,0,3.7,1.36,.105)
 for(let x of [-1.86,0,1.86]){
  b(root,navy,x,.80,0,.049,1.57,.906)
  for(let z of [-.46,.46])b(root,chrome,x,.81,z,.033,1.56,.028)
 }
 for(let side of [0,1]){
  const p=group(root);p.rotation.y=pi*side
  for(let j=0;j<7;j++){
   let base=.191+j*.201
   b(p,dark,0,base,.259,3.71,.022,.408)
   b(p,0x123b7c,0,base-.012,.464,3.71,.041,.012)
   b(p,chrome,0,base+.039,.466,3.7,.005,.005)
   for(let i=0;i<16;i++){
    let x=(i-7.5)*.229,id=(Math.floor(i/4)+[0,4,2,6,1,5,3][j]+side*2)%8
    let w=.199+(id%3)*.009,h=w*(.506+.013*(id%4))
    let seed=(i*89+j*37+side*17)%29
    for(let n=0;n<3;n++){
     if(n===0&&seed<3||n===1&&seed===0)continue
     carton(p,id,x,base+.017+h/2,.405-.083*n-.0011*seed,w,h,.056,(seed%9-4)*.02)
    }
    if(i%4===1)face(p,tags[id],x+.112,base-.012,.473,.222,.038)
    if(i%2===0)b(p,chrome,x-.112,base+.019,.464,.004,.053,.005)
   }
  }
  b(p,navy,0,1.592,.14,3.74,.242,.068)
  label(p,'MOVIE CANDY',0,1.6,.177,2.01,.213)
  for(let x of [-1.45,1.45])label(p,'$1.29',x,1.6,.178,.56,.167,'#fff','#b61a23')
 }
 batch(root)
}
const drinks=['COCA-COLA','PEPSI','SPRITE','DR PEPPER','MOUNTAIN DEW','FANTA','AQUAFINA','DIET COKE']
const liquids=[0x321611,0x241310,0x008143,0x3d1112,0x6aab16,0xe05c05,0x83b3cf,0x2a1612]
const caps=[0xd20c18,0x143d88,0x02825b,0x83142f,0x329225,0x154d9e,0x20479a,0xb5b9c3]
function profile(points,steps=18){
 return new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),steps)
}
const pet=profile([[0,.004],[.029,.002],[.037,.01],[.038,.026],[.033,.044],[.032,.054],[.038,.078],[.038,.152],[.036,.165],[.032,.176],[.018,.194],[.015,.204],[.015,.216]])
const straightPET=profile([[0,.002],[.031,.002],[.037,.008],[.038,.019],[.036,.031],[.038,.045],[.037,.148],[.038,.166],[.036,.179],[.026,.192],[.015,.2],[.015,.216]])
const waterPET=profile([[0,.002],[.032,.002],[.038,.012],[.038,.023],[.035,.029],[.038,.035],[.035,.041],[.038,.047],[.035,.053],[.038,.059],[.038,.152],[.035,.158],[.038,.164],[.035,.17],[.038,.176],[.032,.188],[.015,.204],[.015,.216]])
const capGeo=new T.CylinderGeometry(.016,.016,.018,16)
const ringGeo=new T.CylinderGeometry(.018,.018,.003,16)
const glossy=liquids.map(color=>new T.MeshPhongMaterial({color,shininess:55,specular:0x979dab}))
const wraps=drinks.map((_,i)=>panel(new T.CylinderGeometry(.0387,.0387,.079,18,1,true,-1.74,3.48),i))
const contact=paint((a,W,H)=>{
 const g=a.createRadialGradient(W/2,H/2,5,W/2,H/2,W*.49)
 g.addColorStop(0,'#05091dde');g.addColorStop(.62,'#03081291');g.addColorStop(1,'#00000000')
 a.fillStyle=g;a.fillRect(0,0,W,H)
},64,64)
contact.depthWrite=false
const bottleTags=drinks.map(n=>priceTag('$1.19',n))
function coolerStock(cooler,i){
 const frame=0x18212a, silver=0x87949b
 b(cooler,frame,0,1.13,-.13,1.13,2.26,.54,.022)
 b(cooler,0x081526,0,1.04,.144,1.055,1.76,.012)
 for(let x of [-.542,.542]){
  b(cooler,frame,x,1.05,.34,.057,1.77,.49)
  b(cooler,lights,x*.92,1.05,.494,.017,1.69,.029)
 }
 // Backlit fascia uses the same artwork as the drinks.
 b(cooler,frame,0,2.084,.34,1.13,.377,.51,.016)
 const hero=[0,1,2][i]
 b(cooler,[0xc21523,0x112e89,0x047745][i],0,2.087,.599,1.045,.293,.009)
 const badge=panel(new T.PlaneGeometry(.726,.292),hero),uv=badge.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setX(j,(hero%2+.49)/2+(uv.getX(j)-(hero%2+.49)/2)*.59)
 mesh(cooler,badge,labelsPET,0,2.087,.606)
 for(let x of [-.43,.43])for(let h of [2.04,2.08,2.12])b(cooler,w,x,h,.611,.12,.007,.005)
 b(cooler,frame,0,.094,.3,1.13,.188,.61)
 for(let j=0;j<6;j++)b(cooler,0x080d16,0,.04+.021*j,.609,.92,.012,.005)
 for(let row=0;row<6;row++){
  let base=.209+row*.279
  b(cooler,silver,0,base,.355,1.02,.013,.393)
  b(cooler,0x23364d,0,base-.005,.554,1.025,.032,.014)
  for(let col=0;col<10;col++){
   let id=[[7,0,3,0,7,0],[6,1,4,1,3,1],[6,5,2,4,5,2]][i][row]
   if(col>4&&row%2===0)id=[3,4,5][i]
   let x=(col-4.5)*.097
   if(col===2||col===7)face(cooler,bottleTags[id],x,base-.004,.565,.16,.028)
   for(let n=0;n<2;n++){
    let seed=(col*19+row*7+i*11)%31
    if(!n&&seed<3)continue
    const bottle=group(cooler,x,base+.007,.483-n*.111-.0005*seed)
    face(bottle,contact,0,.0009,0,.097,.097).rotation.x=-pi/2
    bottle.rotation.y=(seed%11-5)*.056
    bottle.scale.y=[1.03,.97,1.025,.99,1.01,.96,1.05,1.03][id]
    mesh(bottle,id===6?waterPET:[1,3,4].includes(id)?straightPET:pet,glossy[id])
    mesh(bottle,wraps[id],labelsPET,0,.115,0)
    mesh(bottle,capGeo,caps[id],0,.219,0)
    mesh(bottle,ringGeo,0xc6d8db,0,.206,0)
   }
  }
 }
 for(let x of [-.527,.527])b(cooler,silver,x,1.037,.594,.023,1.71,.043)
 for(let y of [.695,1.334])b(cooler,k,-.474,y,.646,.036,.04,.1)
 b(cooler,frame,-.474,1.015,.696,.038,.682,.052,.01)
 batch(cooler)
 let pane=paint((a,W,H)=>{
  a.fillStyle='rgba(167,215,255,.055)';a.fillRect(0,0,W,H)
  a.transform(1,-.32,.04,1,0,0)
  for(let j=0;j<4;j++){
   a.fillStyle='rgba(238,249,255,.13)';a.fillRect(86,112+j*270,303,14)
   a.fillStyle='rgba(255,255,255,.065)';a.fillRect(86,127+j*270,302,28)
  }
 },512,1024)
 pane.depthWrite=false;face(cooler,pane,0,1.04,.616,1.029,1.696)
}

const desk=group(s,4.9,0,8.74);desk.rotation.y=-pi/2
b(desk,black,0,.07,0,1.36,.14,.62);b(desk,navy,0,.53,0,1.43,.89,.704,.035);b(desk,y,0,.986,0,1.51,.075,.779,.035)
let ticket=group(desk,-.32,.56,.356);ticket.rotation.z=.18;b(ticket,y,0,0,0,.609,.268,.008);b(ticket,navy,0,0,.006,.587,.245,.009);sign(ticket,'BLOCKBUSTER',0,.035,.013,.555,.119);sign(ticket,'VIDEO',.113,-.066,.013,.24,.083)
b(desk,k,.395,.516,.355,.55,.742,.09,.02)
for(let j=0;j<5;j++){
 let h=.237+.14*j;b(desk,metal,.395,h-.044,.412,.53,.014,.082)
 for(let i=0;i<3;i++)carton(desk,(i+3*j)%8,.222+.173*i,h,.438,.158,.083,.04,0)
}
let beige=0xd0c4ac,pc=group(desk,-.345,1.025,-.033);pc.rotation.y=.18;b(pc,beige,0,.052,0,.49,.1,.392,.011);b(pc,beige,0,.295,0,.447,.382,.397,.027);b(pc,k,0,.308,.194,.38,.292,.034,.017);sign(pc,'BLOCKBUSTER',0,.33,.212,.271,.047,'#89ffad');sign(pc,'01  RENTAL     02  RETURN',0,.27,.212,.262,.024,'#89ffad')
for(let i=0;i<16;i++)b(pc,k,.224,.38,i*.013-.116,.002,.081,.006)
b(desk,beige,-.317,1.043,.273,.479,.037,.159,.01)
for(let i=0;i<15;i++)for(let j=0;j<5;j++)b(desk,0xb1a898,-.528+i*.03,1.067,.217+j*.027,.027,.013,.024)
b(desk,k,.137,1.05,0,.175,.052,.183,.022);b(desk,k,.137,1.171,0,.054,.224,.059,.016).rotation.x=.24;b(desk,k,.137,1.293,.044,.129,.102,.192,.037);b(desk,0xad1625,.137,1.29,.141,.094,.026,.003)
b(desk,beige,.464,1.123,0,.252,.193,.27,.022);b(desk,k,.464,1.19,.137,.195,.024,.004)
batch(desk)
for(let i=-1;i<=1;i++){
 let station=i===0?desk:desk.clone();if(i)s.add(station)
 station.position.z+=1.51*i;block(4.9,station.position.z,.80,1.51,station)
 shadow(store,4.9,station.position.z,1.91,2.8)
}
const films=[
['The Matrix',1999,'Sci-Fi','A programmer follows a stranger into a second reality.','#087044'],
['The Italian Job',2003,'Action','A crew plans a gold heist on the streets of Los Angeles.','#d64b22'],
['Ocean’s Eleven',2001,'Crime','Eleven thieves. Three casinos. One night in Vegas.','#b32532'],
['The Truman Show',1998,'Drama','A man starts to notice the seams in his perfect world.','#2385c4'],
['Mean Girls',2004,'Comedy','A new student navigates the rules of high school popularity.','#d94695'],
['Elf',2003,'Comedy','A visitor from the North Pole looks for his father in New York.','#279959'],
['Twister',1996,'Action','Storm chasers race across Oklahoma to study tornadoes.','#926e47'],
['The Bourne Identity',2002,'Thriller','A man pulled from the ocean must uncover his identity.','#215887'],
['School of Rock',2003,'Comedy','A substitute teacher turns his classroom into a rock band.','#c12a24'],
['I, Robot',2004,'Sci-Fi','A detective investigates a death in a city served by robots.','#6d9caa'],
['Apollo 13',1995,'Drama','Three astronauts fight to get home after a spacecraft failure.','#2d357e'],
['Any Given Sunday',1999,'Drama','A veteran coach struggles to hold a pro football team together.','#ce8032'],
['The Fast and the Furious',2001,'Action','An undercover officer enters the LA street racing scene.','#e14c18'],
['Independence Day',1996,'Sci-Fi','Pilots and scientists face a worldwide invasion.','#537f90'],
['Remember the Titans',2000,'Drama','Two football squads learn to play as one.','#906129'],
['You’ve Got Mail',1998,'Romance','Business rivals unknowingly become online pen pals.','#ad474e'],
['Back to the Future',1985,'Sci-Fi','A teenager takes an unexpected trip to 1955.','#2258c7'],
['The Sixth Sense',1999,'Thriller','A boy confides an unsettling secret to a psychologist.','#973322'],
['Space Jam',1996,'Family','A basketball game puts an entire world on the line.','#65459d'],
['The Terminal',2004,'Comedy','A traveler unexpectedly makes his home in an airport.','#4981b2'],
['Cool Runnings',1993,'Family','A group of Jamaican athletes takes on Olympic bobsledding.','#20866a'],
['Dodgeball',2004,'Comedy','A small gym enters a tournament to save itself.','#de4424'],
['The Day After Tomorrow',2004,'Action','A scientist sets out to reach his son during an extreme storm.','#578eb9'],
['Training Day',2001,'Crime','A rookie spends a dangerous day with a veteran officer.','#926941']]

const games=[
 ['Madden NFL 2005',2004,'Football','Call the plays and take a team through a full season.'],
 ['Burnout 3: Takedown',2004,'Racing','Race through traffic and earn boost for risky driving.'],
 ['Gran Turismo 3',2001,'Racing','Win licenses and work your way up through the race classes.'],
 ['NBA Live 2005',2004,'Basketball','Play a full season or compete in the dunk contest.'],
 ['Halo 2',2004,'Action','Team up for a campaign or try split-screen multiplayer.'],
 ['Project Gotham Racing 2',2003,'Racing','Gain points for clean passes and controlled slides.'],
 ['ESPN NFL 2K5',2004,'Football','Play a quick matchup or run your own franchise.'],
 ['Fable',2004,'RPG','Your choices shape the reputation of an aspiring hero.'],
 ['Mario Kart: Double Dash!!',2003,'Racing','Pair two drivers on one kart for split-screen races.'],
 ['Super Smash Bros. Melee',2001,'Fighting','Battle up to three friends in arena matches.'],
 ['Metroid Prime',2002,'Adventure','Explore isolated ruins and recover lost upgrades.'],
 ['Animal Crossing',2002,'Life sim','Move into a village that changes with the seasons.']
]
const isGame=i=>i>=24&&i<36
const posterSheet=document.createElement('canvas')
posterSheet.width=2048;posterSheet.height=1920
const posterMaterial=new T.MeshBasicMaterial({map:new T.CanvasTexture(posterSheet)})
posterMaterial.map.colorSpace=T.SRGBColorSpace;posterMaterial.map.anisotropy=4
function poster(i){
 const g=new T.PlaneGeometry(.16,.226),uv=g.attributes.uv
 for(let j=0;j<4;j++)uv.setXY(j,(i%8+.01+uv.getX(j)*.98)/8,1-(Math.floor(i/8)+.99-uv.getY(j)*.98)/5)
 return g
}
games.forEach(([title,year,type,desc],i)=>{
 const sys=['PlayStation 2','Xbox','GameCube'][i>>2]
 films.push([title,year,sys+' · '+type,desc,'','library/g'+i+'.webp'])
 sleeves.push([['library/g'+i+'.webp',gameSources[i]],['','']])
})
for(const [title,year,genres,runtime,id] of library){
 films.push([title,year,genres.slice(0,2).join(' · '),runtime+' min  /  '+genres.join(' · '),'',''])
 sleeves.push([['','https://www.themoviedb.org/movie/'+id],['','']])
}
function rentalBack(i){
 const [name,year,genre,info]=films[i]
 const page=document.createElement('canvas');page.width=600;page.height=840
 const a=page.getContext('2d')
 a.fillStyle='#edead9';a.fillRect(0,0,600,840)
 a.fillStyle='#072f75';a.fillRect(0,0,600,120)
 a.font='italic 900 57px Arial';a.fillStyle='#ffcb19';a.fillText('BLOCKBUSTER',36,81,510)
 a.fillStyle='#10274f';a.font='bold 20px monospace';a.fillText('RENTAL COPY     HOUSTON, TX     '+(isGame(i)?'GAME':'DVD'),38,175)
 a.fillRect(38,201,514,3)
 function lines(txt,h,size){
  let line='';a.font='bold '+size+'px Arial'
  for(let w of txt.split(' ')){if(line&&a.measureText(line+' '+w).width>513){a.fillText(line,38,h,513);h+=size*1.12;line=''}line+=line?' '+w:w}
  a.fillText(line,38,h,513)
 }
 lines(name,270,name.length>45?33:43)
 lines(year+'     '+genre,444,24);lines(info,512,23)
 a.fillRect(38,633,514,3)
 for(let j=0;j<109;j++)a.fillRect(43+j*4.6,677,1+(j*17+i)%4,62)
 a.font='bold 19px monospace';a.fillText('BBV  04  '+String(100000+i)+'     RETURN IN CASE',44,779)
 return page.toDataURL()
}
function backImage(i){return sleeves[i][1][0]||rentalBack(i)}
// Build one uniform atlas for the shelves. Keep full-size poster pages out of the startup path.
const cols=64,rows=Math.ceil(films.length/cols)
const atlas=document.createElement('canvas');atlas.width=64*cols;atlas.height=88*rows
const ctx=atlas.getContext('2d')
const tex=new T.CanvasTexture(atlas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
const jackets=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})
function cover(i){
 let g=new T.PlaneGeometry(.16,.226),uv=g.attributes.uv
 for(let j=0;j<4;j++)uv.setXY(j,(i%cols+.022+uv.getX(j)*.956)/cols,1-(Math.floor(i/cols)+.98-uv.getY(j)*.96)/rows)
 return g
}
const imageFile=async src=>{const a=new Image();a.src=src;await a.decode();return a}
const artworkReady=(async()=>{
 const tasks=[]
 for(let i=0;i<36;i++)tasks.push(async()=>{
  let img=await imageFile(i<24?'shelf'+i+'.jpg':sleeves[i][0][0])
  posterSheet.getContext('2d').drawImage(img,i%8*256,Math.floor(i/8)*384,256,384)
  ctx.drawImage(img,64*i,0,64,88);films[i][5]=img.src
 })
 for(let start=0;start<library.length;start+=64)tasks.push(async()=>{
  let img=await imageFile('library/t'+(start/64)+'.webp')
  for(let n=0;n<64&&start+n<library.length;n++){
   let i=start+n+36;ctx.drawImage(img,n%8*64,Math.floor(n/8)*88,64,88,i%cols*64,Math.floor(i/cols)*88,64,88)
  }
 })
 let left=tasks.length
 await Promise.all(Array.from({length:6},async()=>{while(tasks.length){await tasks.shift()();$('msg').textContent='Stocking shelves '+Math.floor(100*(1-tasks.length/left))+'%'}}))
 tex.needsUpdate=true;posterMaterial.map.needsUpdate=true
})()
const book=new Map()
async function jacket(i){
 if(i<36)return sleeves[i][0][0]
 const page=Math.floor((i-36)/64),n=(i-36)%64
 if(!book.has(page)){
  if(book.size>=3)book.delete(book.keys().next().value)
  book.set(page,imageFile('library/s'+page+'.webp'))
 }
 const cv=document.createElement('canvas');cv.width=216;cv.height=304
 cv.getContext('2d').drawImage(await book.get(page),n%8*216,Math.floor(n/8)*304,216,304,0,0,216,304)
 return cv.toDataURL('image/jpeg',.93)
}
function thumbnail(i){
 if(i<36)return films[i][5]
 const cv=document.createElement('canvas');cv.width=64;cv.height=88
 cv.getContext('2d').drawImage(atlas,i%64*64,Math.floor(i/64)*88,64,88,0,0,64,88)
 return cv.toDataURL()
}
// A display run is contiguous. Sections share a single alphabetical sequence across bays.
function stockShelves(items,films){
 const areas=new Map(),distribute=(array,values)=>array.forEach((t,j)=>t.idx=values[Math.floor(j*values.length/array.length)])
 for(const t of items){
  let name=t.root.userData.title
  if(!areas.has(name))areas.set(name,[])
  areas.get(name).push(t)
 }
 const isGame=i=>i>=24&&i<36
 const movies=films.map((_,i)=>i).filter(i=>!isGame(i))
 const sortName=i=>films[i][0].replace(/^(the|a|an) /i,'')
 const alpha=(a,b)=>sortName(a).localeCompare(sortName(b),'en')||films[a][1]-films[b][1]
 for(let list of areas.values())list.sort((a,b)=>a.root.id-b.root.id||b.side-a.side||b.row-a.row||a.col-b.col)
 for(let [sys,base] of [['PLAYSTATION 2',24],['XBOX',28],['GAMECUBE',32]]){
  const list=areas.get(sys)
  for(let t of list)t.idx=base+(t.row<2?2:0)+(t.col>=5?1:0)
 }
 const staff=areas.get('STAFF PICKS')
 // Keep the memorable first pickup in the middle of the top row.
 const choices=[5,18,14,10,8,6,23,1,0,16,15,20,11,3,12,17,2]
 for(const [j,t] of staff.entries())t.idx=j<17?choices[j]:movies[(j*97+29)%movies.length]
 const hits=movies.filter(i=>films[i][1]===2004).sort(alpha)
 const releases=areas.get('NEW RELEASES')
 const feature=['The Bourne Supremacy','Spider-Man 2','I, Robot','Shrek 2','Harry Potter and the Prisoner of Azkaban','Dodgeball','The Terminal']
 const wall=hits.flatMap(i=>Array(feature.includes(films[i][0])?4:1).fill(i))
 distribute(releases,wall)
 const mapping={'ACTION':['Action','War','Western'],'FAMILY':['Family','Animation'],'THRILLERS':['Thriller','Crime','Mystery'],'COMEDY':['Comedy','Romance'],'DRAMA':['Drama','Music','History'],'SCI-FI':['Sci-Fi','Science Fiction','Fantasy'],'ADVENTURE':['Adventure'],'HORROR':['Horror'],'FAVORITES':[]}
 const bins=Object.fromEntries(Object.keys(mapping).map(name=>[name,[]]))
 const pool=movies.filter(i=>films[i][1]<2004).map(i=>{
  const genres=films[i][2].split(' · ')
  let options=Object.keys(mapping).filter(k=>mapping[k].some(g=>genres.includes(g)))
  if(options.includes('FAMILY'))options=['FAMILY']
  else if(options.includes('HORROR'))options=['HORROR']
  return {i,options}
 }).sort((a,b)=>a.options.length-b.options.length)
 for(let {i,options} of pool){
  const valid=options.filter(k=>bins[k].length<areas.get(k).length)
  const score=k=>bins[k].length/areas.get(k).length
  const name=valid.sort((a,b)=>score(a)-score(b))[0]||'FAVORITES'
  bins[name].push(i)
 }
 for(let [name,ids] of Object.entries(bins)){
  let places=areas.get(name)
  if(name==='FAVORITES')for(let i of movies.slice(0,220))if(!ids.includes(i)&&ids.length<places.length*.65)ids.push(i)
  if(!ids.length||ids.length>places.length)throw Error('Invalid shelf allocation in '+name)
  distribute(places,ids.sort(alpha))
 }
 if(new Set(items.map(t=>t.idx)).size!==films.length)throw Error('Catalog has unreachable titles')
}
const screens=[]
function tv(p){
 const map=paint(()=>{},512,384).map
 face(p,new T.MeshBasicMaterial({map}),0,0,.452,.975,.721)
 screens.push(map)
}
let prevSpot=-1
function updateSpots(){
 const tick=Math.floor(performance.now()/7000)
 if(tick===prevSpot)return
 prevSpot=tick;redraw=true
 const spots=[[28,'GAME','PASS'],[9,'NOW','RENTING'],[5,'MOVIE','PASS'],[24,'GAME','PASS'],[19,'NOW','RENTING'],[21,'MOVIE','PASS']]
 screens.forEach((map,j)=>{
  const [i,top,btm]=spots[(tick+j)%spots.length],a=map.image.getContext('2d')
  a.fillStyle='#003592';a.fillRect(0,0,512,384)
  a.fillStyle='#ffcb19';a.fillRect(0,306,512,78)
  a.save();a.translate(15,58);a.rotate(-.09);a.fillRect(-5,-5,210,291)
  a.drawImage(posterSheet,i%8*256,Math.floor(i/8)*384,256,384,0,0,200,281);a.restore()
  a.font='italic 900 83px Arial';a.fillStyle='#fff';a.fillText(top,245,147,248)
  a.fillStyle='#ffcb19';a.fillText(btm,245,225,248)
  a.fillStyle='#003592';a.font='italic 900 39px Arial';a.fillText('BLOCKBUSTER',248,358,246)
  map.needsUpdate=true
 })
}

function bay(x,z,rot,count,title,back=false){
 let root=group(s,x,0,z);root.rotation.y=rot;let len=count*.19+.08,ht=back?2.16:1.455
 block(x,z,rot? .83:len,rot?len:.83,root)
 shadow(store,x,z,rot?1.84:len*1.32,rot?len*1.32:1.84)
 b(root,0x202535,0,ht/2,0,len,ht,.23);b(root,0x101521,0,.083,0,len,.166,.77)
 root.userData.title=title
 for(let a of [-1,1]){
 b(root,0x174997,a*(len/2-.026),ht/2,0,.06,ht,.74)
 for(let j=.15;j<ht;j+=.10)b(root,0x123169,a*(len/2+.005),j,0,.006,.009,.74)
 }
for(let side of back?[1]:[1,-1]){
 let h=group(root);h.rotation.y=side<0?pi:0
 b(h,navy,0,ht-.042,.22,len,.084,.305)
 let board=title
 b(h,y,0,ht+.082,.206,board.length>14?3.18:1.38,.178,.043)
 label(h,board,0,ht+.082,.23,board.length>14?3.13:1.32,.156,'#073889','#ffce25',false)
 for(let u of [-1,1])for(let i=0;i<3;i++)b(h,0x30251d,u*(len/2-.09),ht/2,.19+i*.089,.009,ht,.009)
if(count===10){
  b(h,navy,0,1.72,.26,1.88,.55,.067)
  label(h,'GAME PASS',0,1.81,.3,1.63,.255)
  label(h,'ASK AT CHECKOUT',0,1.589,.3,1.31,.096,'#fff','#073889')
 }
 for(let j=0;j<(count===10?4:back?7:5);j++){
 let level=.29+j*.238+(count===10?.238:0)
 b(h,k,0,level-.121,.24,len,.019,.29);b(h,0x2e2220,0,level-.089,.384,len,.013,.012);b(h,0x271d19,0,level-.067,.384,len,.008,.012);for(let u=0;u<count;u+=3)b(h,k,(u-count/2)*.19,level-.092,.384,.007,.062,.008)
 for(let i=0;i<count;i++){
 let xx=(i-(count-1)/2)*.19,idx=0
let zz=.345
 
 {
 let p=V(xx,level,zz*side);p.x*=side;p.applyAxisAngle(V(0,1,0),rot).add(V(x,0,z))
 let normal=V(sin(rot)*side,0,cos(rot)*side)
 slots.push({row:j,col:i,p,normal,idx,root,local:V(xx*side,level,zz*side),side,rot:rot+(side<0?pi:0)})}
 }
 }
 }
 batch(root)

 sections.push(root)
}
// The middle aisle runs from the front doors to New Releases.
bay(0,4.32,0,17,'STAFF PICKS')
for(let [x,front,rear] of [[-7.35,'FAMILY','HORROR'],[-4.52,'COMEDY','DRAMA'],[-1.72,'FAVORITES','COMEDY'],[1.72,'ACTION','THRILLERS'],[4.52,'SCI-FI','ACTION'],[7.35,'ADVENTURE','SCI-FI']]){
 bay(x,-.36,pi/2,31,front);bay(x,-9.02,pi/2,31,rear)
}
for(let i=-1;i<=1;i++)bay(6.24*i,-14.69,0,32,'NEW RELEASES',true)
for(let j=0;j<4;j++){
 bay(-10.09,-10.94+6.2*j,pi/2,32,['DRAMA','FAMILY','COMEDY','FAVORITES'][j],true)
 if(j<3)bay(10.09,-10.94+6.2*j,-pi/2,32,['ACTION','THRILLERS','DRAMA'][j],true)
}
;['PLAYSTATION 2','XBOX','GAMECUBE'].forEach((name,i)=>bay(10.09,5.6+i*2.05,-pi/2,10,name,true))
function banner(x,z,txt,width,angle=0,blue=false,h=3.07){
 let p=group(store,x,h,z);p.rotation.y=angle
 for(let a of [-1,1])b(p,metal,a*width*.39,(4.1-h)/2,0,.012,4.1-h,.012)
 b(p,blue?y:navy,0,0,0,width,.59,.055)
 for(let side of [0,pi]){
 let q=group(p);q.rotation.y=side
 label(q,txt,0,.015,.034,width-.1,.494,blue?'#ffcd22':'#0c358b',blue?'#0e3988':'#ffce24')
 }
}
banner(4.88,8.65,'CHECKOUT',3.3,-1.11,true)
banner(-5.62,7.55,'MOVIE SNACKS',3.67,.47)
banner(-6.37,2.66,'COMEDY & FAMILY',4.22)
banner(6.51,2.66,'GAME ZONE',3.63,0,true)
banner(-5.42,-5.99,'DRAMA',2.38)
banner(5.42,-5.99,'ACTION',2.38)
ticketSign(store,0,3.03,3.99,1.14)
for(let x of [-.71,.71])b(store,metal,x,3.61,3.99,.013,1.07,.013)
// Endcaps with the movie posters and the weekend offer.
function endcap(x,z,idx,angle=0){
 let post=group(store,x,.81,z);post.rotation.y=angle
 b(post,navy,0,0,0,.775,1.37,.042)
 b(post,y,0,.047,.03,.715,1.01,.015)
 mesh(post,poster(idx),posterMaterial,0,.046,.049).scale.set(4.25,4.28,1)
 label(post,idx>=24?'RENT A GAME':'RENT IT TONIGHT',0,-.559,.046,.71,.136)
}
for(let [i,x] of [-7.35,-4.52,-1.72,1.72,4.52,7.35].entries()){
 endcap(x,2.645,[18,4,5,1,9,24][i])
 endcap(x,-6.015,[20,11,8,7,12,0][i])
}
for(let x of [-7,-4,4,7]){
 let frame=group(glass,x,1.92,.08)
 b(frame,k,0,0,0,1.13,1.58,.052)
 mesh(frame,poster(x===-7?19:x<0?21:x===4?22:4),posterMaterial,0,0,.036).scale.set(6.6,6.6,1)
}
label(glass,'THANK YOU, HOUSTON',0,2.57,.13,3.6,.35,'#fff','#103781')
b(store,0x0c214a,0,.009,13.51,3.67,.016,2.23)
label(store,'BLOCKBUSTER',0,.021,13.5,2.98,.48).rotation.x=-pi/2
// Cash wrap, video return box and queue posts.
let wrap=group(s,6.26,0,11.33)
b(wrap,navy,0,.48,0,3.48,.96,.65);b(wrap,y,0,.99,0,3.52,.077,.7)
label(wrap,'QUICK RETURN',-.8,.54,.34,1.49,.23)
b(wrap,k,-.8,.77,.353,.67,.1,.026)
ticketSign(wrap,.88,.5,.37,.59)
batch(wrap);block(6.26,11.33,3.55,.74,wrap)
for(let z of [7.13,8.74,10.25]){
 let a=group(store,4.86,2.16,z);a.rotation.y=-pi/2
 b(a,metal,0,-.56,0,.036,1.16,.036)
 label(a,'0'+(z<8?1:z<9?2:3),0,0,.025,.34,.295,'#063282','#ffca1b')
}
for(let x of [-2.86,2.86]){
 let p=group(s,x,0,12.96);block(x,12.96,.27,.74,p)
 b(p,metal,0,.08,0,.24,.16,.72,.05)
 for(let dz of [-.28,.28])b(p,0xd7d6cc,0,.76,dz,.077,1.46,.095,.027)
 b(p,0xd7d6cc,0,1.46,0,.081,.096,.63,.026);b(p,navy,0,.85,0,.06,.75,.53)
}
// Packaged candy and popcorn.
let treats=group(s,-5.68,0,7.42);block(-5.68,7.42,3.82,.95,treats)
snackRack(treats);shadow(store,-5.68,7.42,5.2,2.43)
for(let i=0;i<3;i++){
 const cooler=group(s,-9.92,0,10.94+i*1.14);cooler.rotation.y=pi/2
 block(-9.83,cooler.position.z,1.21,1.14,cooler)
 coolerStock(cooler,i)
 shadow(store,-9.57,cooler.position.z,1.96,1.69)
}
// Overhead CRTs, framed by the ceiling mounts.
for(let [x,z,idx] of [[-2.83,4.19,5],[2.83,4.19,9],[-3.3,-6.51,21],[3.3,-6.51,4]]){
 let p=group(store,x,2.58,z)
 b(p,k,0,.94,0,.075,1.38,.075);p.rotation.y=-Math.sign(x)*.29
 b(p,black,0,0,0,1.1,.86,.83,.062)
 b(p,navy,0,0,.421,.996,.733,.039,.018)
 tv(p)
 for(let j=0;j<14;j++)b(p,0x0a2044,0,j*.05-.333,.459,.966,.004,.003)
}

batch(store)
stockShelves(slots,films)
for(let root of sections){
 let items=slots.filter(t=>t.root===root),cases=new T.InstancedMesh(new T.BoxGeometry(.169,.231,.03),new T.MeshBasicMaterial({color:black}),items.length),pages=[]
 const gameRack=isGame(items[0].idx)
 items.forEach((t,i)=>{let m=new T.Matrix4().makeRotationFromEuler(new T.Euler(-.095,t.side<0?pi:0,0,'YXZ')).setPosition(t.local);cases.setMatrixAt(i,m);let g=(gameRack?poster:cover)(t.idx).translate(0,0,.016).applyMatrix4(m);pages.push(g);
 t.show=on=>{t.out=!on;cases.setMatrixAt(i,on?m:new T.Matrix4().makeScale(0,0,0));cases.instanceMatrix.needsUpdate=true;let pos=merged.attributes.position;pos.array.set(on?g.attributes.position.array:new Float32Array(12),i*12);pos.needsUpdate=true}
 })
 let merged=mergeGeometries(pages);mesh(root,merged,gameRack?posterMaterial:jackets);root.add(cases)
}
const player=group(s),floorShadow=shadow(s,0,0,1.2,.82),mark=mesh(s,new T.BoxGeometry(.188,.245,.038),new T.MeshBasicMaterial({color:0xffce1c})),carry=group(s)
mark.visible=carry.visible=false
b(carry,0x0b1424,0,0,0,.169,.231,.03,.006);let print=mesh(carry,cover(0),jackets,0,0,.016)
let sticker=face(carry,new T.MeshBasicMaterial(),0,0,-.016,.16,.226);sticker.rotation.y=pi
function loadRear(i){
 let texture=new T.TextureLoader().load(backImage(i),()=>redraw=true);texture.colorSpace=T.SRGBColorSpace
 sticker.material.map?.dispose();sticker.material.map=texture;sticker.material.needsUpdate=true
}
let pos=player.position,heading=pi,yaw=0,pitch=.22,dist=3.16,walk=0,phase=0,motion=0,turn=0,focus=null,busy=null,held=null,peek=0,time=0,flash=0,notes='',keys={},joy={x:0,y:0},actor,bones={},rest={},world={},q0={},up=V(0,1,0),clock=new T.Clock()
function reset(){leaveRack();pos.set(-.31,0,11.84);heading=pi;yaw=0;pitch=.22;dist=3.16;busy=null;motion=0;walk=0;peek=0;held=null;carry.visible=false;heldBag.length=0;for(let t of slots)if(t.out)t.show(true);$('tag').hidden=true;keys={};say('',0)}
function say(str,d=2.6){notes=str;flash=time+d}
function rotate(y){return V(sin(y),0,cos(y))}
function delta(a,b){return Math.atan2(sin(b-a),cos(b-a))}
function solve(n,to){
 let bone=bones[n],par=bone.parent.getWorldQuaternion(new T.Quaternion()),goal=to.clone().normalize().applyQuaternion(player.quaternion)
 let q=new T.Quaternion().setFromUnitVectors(world[n],goal.clone().applyQuaternion(player.quaternion.clone().invert()))
 bone.quaternion.copy(par.invert().multiply(player.quaternion).multiply(q).multiply(q0[n]));bone.updateWorldMatrix(true,false)
}
function ik(a,b,start,end,pole){
 let lengthA=rest[a].len,lengthB=rest[b].len,v=end.clone().sub(start),len=clamp(v.length(),.035,lengthA+lengthB-.00001);v.normalize()
 let along=(lengthA*lengthA-lengthB*lengthB+len*len)/(2*len),perp=pole.clone().addScaledVector(v,-pole.dot(v)).normalize()
 let joint=v.clone().multiplyScalar(along).addScaledVector(perp,Math.sqrt(max(0,lengthA*lengthA-along*along)))
 solve(a,joint);solve(b,v.multiplyScalar(len).sub(joint))
}
function local(n){return player.worldToLocal(bones[n].getWorldPosition(V()))}
function pose(){
 let bob=walk*(.038+.027*cos(2*phase)),hips=bones.hips
 hips.position.copy(rest.hips.pos);hips.position.y-=bob+motion*max(0,.93-(busy?.slot.p.y??1))*.94;hips.position.x+=.019*sin(phase)*walk
 bones.spine.quaternion.copy(rest.spine.q).premultiply(new T.Quaternion().setFromAxisAngle(up,-.085*cos(phase)*walk))
 bones.head.quaternion.copy(rest.head.q).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),motion*.20+(held?.10:0)))
 player.updateMatrixWorld(true)
 for(let [suffix,side] of [['R',-1],['L',1]]){
 let a=phase+(side===1?pi:0),t=(a/(2*pi))%1
 let step=t<.5?.295-1.18*t:lerp(-.295,.295,smooth((t-.5)*2)),lift=t<.5?0:.102*sin((t-.5)*2*pi)
 let foot=V(side*(.178-.046*walk),.113+lift*walk,-.038+step*walk)
 ik('leg'+suffix,'shin'+suffix,local('leg'+suffix),foot,V(.15*side,0,1))
 solve('foot'+suffix,world['foot'+suffix].clone().applyAxisAngle(V(1,0,0),lift*walk*2.1))
 let wrist=V(.367*side,.917-bob+.053*walk,.067-.225*cos(a)*walk)
 if(side===-1){
 let cr=V(-.398,1.12,.285)
 if(held||busy?.returning)wrist.copy(cr)
 if(busy){let target=player.worldToLocal(busy.slot.p.clone());target.z-=.050;target.y+=.115
 wrist.lerp(target,motion);wrist.z-=.081*sin(pi*motion)}
 }
 ik('arm'+suffix,'forearm'+suffix,local('arm'+suffix),wrist,V(side*.78,-.55,-1))
 solve('hand'+suffix,V(.04*side,-1,.18+motion*.3))
 }
 if(held){
 let p=local('handR').add(V(.019,-.117,.049))
 carry.position.copy(player.localToWorld(p));carry.rotation.order='YXZ';carry.rotation.set(-.11,heading+pi+.49*(1-motion),-.12*(1-motion))
 }
}
fetch('shopper.glb').then(r=>r.arrayBuffer()).then(buf=>new GLTFLoader().parse(buf,'',g=>{
 actor=g.scene;player.add(actor);actor.updateMatrixWorld(true)
 actor.traverse(m=>{if(m.isBone){bones[m.name]=m;rest[m.name]={pos:m.position.clone(),q:m.quaternion.clone()};q0[m.name]=m.getWorldQuaternion(new T.Quaternion())
 let d=m.children.find(a=>a.isBone);if(d){let v=d.getWorldPosition(V()).sub(m.getWorldPosition(V()));rest[m.name].len=v.length();world[m.name]=v.normalize()}
 else world[m.name]=V(0,1,0).applyQuaternion(q0[m.name])}})
  // Pose a few other customers and a cashier using the existing shopper skeleton.
 for(let [x,z,yaw0,size,tint] of [[5.88,8.68,-pi/2,.99,0x3379ce],[-5.98,-4.65,-pi/2,.94,0x924137],[5.98,-4.65,-pi/2,1.02,0x555a4b],[-8.94,5.67,-pi/2,.96,0x6d455f]]){
 let person=cloneRig(actor);s.add(person);person.position.set(x,0,z);person.scale.setScalar(size);person.rotation.y=yaw0
 person.traverse(o=>{
 if(o.isMesh&&/shell|sleeve|collar|Crown|visor/i.test(o.name))o.material=new T.MeshStandardMaterial({color:tint})
 if(o.name==='head')o.rotation.x+=.16
 if(o.name==='forearmR'||o.name==='forearmL')o.rotation.x-=.18
 })
 shadow(store,x,z,1.16,.92);block(x,z,.49,.41,person)
 }

 artworkReady.then(()=>{reset();applyViewLink();clock.start();requestAnimationFrame(frame)}).catch(err=>{$('msg').textContent=String(err)})
},e=>{$('msg').textContent='Model failed to load. '+e.message})).catch(err=>$('msg').textContent=String(err))
// These views use the existing scene and leave the shopper by the fixture on exit.
const fixtureViews={
 candy:{name:'Candy',x:-5.68,z:7.9,rot:0,extent:1.31,h:1.01},
 reverse:{name:'Candy',x:-5.68,z:6.94,rot:pi,extent:1.31,h:1.01},
 drinks:{name:'Drinks',x:-9.3,z:12.08,rot:pi/2,extent:1.14,h:1.23}
}
function nearbyFixture(){
 if(held||busy)return null
 for(let f of Object.values(fixtureViews)){
  let dx=pos.x-f.x,dz=pos.z-f.z,d=dx*sin(f.rot)+dz*cos(f.rot),u=dx*cos(f.rot)-dz*sin(f.rot)
  if(d>.25&&d<1.65&&abs(u)<f.extent+.58)return {...f,u:clamp(u,-f.extent,f.extent),fixture:true}
 }
 return null
}
function applyViewLink(){
 if(location.hash==='#games'&&!held&&!busy&&!inspecting){
  leaveRack();pos.set(8.9,0,7.65);heading=pi/2;yaw=-pi/2
  focus=slots.find(t=>t.root.userData.title==='XBOX'&&t.row===3&&t.col===4)
  document.body.classList.add('walking');engage();return
 }
 const f=fixtureViews[location.hash.slice(1)]
 if(!f||busy||held||inspecting)return
 document.body.classList.add('walking')
 leaveRack()
 yaw=f.rot;heading=yaw+pi;pos.set(f.x+sin(yaw)*1.33,0,f.z+cos(yaw)*1.33)
 focus={...f,fixture:true,u:0}
 engage()
}
addEventListener('hashchange',applyViewLink)
function candidate(){
 let nearby=nearbyFixture();if(nearby)return focus?.fixture&&focus.rot===nearby.rot&&abs(focus.u-nearby.u)<.03?focus:nearby
 let best=1.32,choice=null
 for(let t of slots){
 if(abs(t.p.x-pos.x)>1.6||abs(t.p.z-pos.z)>1.6)continue
 if(t.out||!t.root.visible)continue
 let x=pos.x-t.p.x,z=pos.z-t.p.z,d=x*t.normal.x+z*t.normal.z,dx=x*t.normal.z-z*t.normal.x
 if(d<.21||d>1.23||abs(dx)>.91)continue
 if(spot(t).distanceTo(pos)>1.5)continue;let score=d*.33+abs(dx+.30)+abs(t.p.y-1.242)*.47+.13*(1+cos(heading-t.rot))
 if(score<best){choice=t;best=score}
 }
 return choice
}
function spot(t){return V(t.p.x,0,t.p.z).addScaledVector(t.normal,t.p.y<1.1?.456:.532).addScaledVector(V(t.normal.z,0,-t.normal.x),-.298)}
function start(t,returning=false){
 if(!t||busy)return
 let goal=spot(t);if(!walkingRack&&(goal.distanceTo(pos)>1.58||pos.clone().sub(t.p).dot(t.normal)<.24)){say('Walk closer to the movie to put it back');return}
 busy={slot:t,returning,elapsed:0,goal,angle:t.rot+pi,duration:max(.24,pos.distanceTo(goal)/1.6),touch:false};focus=t;mark.visible=false
}
let browsing=false,walkingRack=false
function leaveRack(){redraw=true;browsing=false;keys={};joy={x:0,y:0};document.body.classList.remove('rack');$('rackPad').hidden=true;last=null}
function engage(){
 if(!focus||busy||held)return
 redraw=true;browsing=true;keys={};joy={x:0,y:0};drag=null;document.body.classList.add('rack');$('rackPad').hidden=false
}
function moveRack(code){
 let dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,-1],ArrowUp:[0,1]}[code]
 if(!dir)return
 let t=focus
 if(t.fixture){
  t.u=clamp(t.u+dir[0]*.39,-t.extent,t.extent)
  t.h=clamp(t.h+dir[1]*.25,.43,t.name==='Candy'?1.36:1.88)
  redraw=true;return
 }
 for(let i=1;i<=48;i++){
 let next=slots.find(a=>a.root===t.root&&a.side===t.side&&a.row===t.row+dir[1]*i&&a.col===t.col+dir[0]*i)
 if(!next)break
 if(!next.out){focus=next;break}
 }
}
function action(){
 if(busy)return
 if(held){start(held,true);return}
 if(!browsing){engage();return}
 if(focus.fixture){leaveRack();return}
 walkingRack=true;leaveRack();start(focus);if(!busy)walkingRack=false
}
$('rackPad').onclick=ev=>{let key=ev.target.dataset.key;if(key==='exit')leaveRack();else moveRack(key)}

function bag(){if(!held||busy)return;heldBag.push(held);let name=films[held.idx][0];held=null;carry.visible=false;say(name+' in your bag  ·  '+heldBag.length+' item'+(heldBag.length>1?'s':''))}
function animate(dt){
 let a=busy;a.elapsed+=dt;let t=a.elapsed-a.duration
 heading+=delta(heading,a.angle)*min(1,dt*17)
 if(t<0){pos.lerp(a.goal,dt/(-t+dt));return}
 pos.copy(a.goal);heading=a.angle
 motion=smooth(t/.55)*(1-smooth((t-.69)/.62))
 if(t>=.58&&!a.touch){
 a.touch=true
 if(a.returning){held.show(true);held=null;carry.visible=false;say('Returned to shelf',1.4)}
 else{held=a.slot;held.show(false);print.geometry.dispose();print.geometry=(held.idx<36?poster:cover)(held.idx);print.material=held.idx<36?posterMaterial:jackets;loadRear(held.idx);carry.visible=true}
 }
 if(t>=1.63){walkingRack=false;busy=null;motion=0;if(held&&!a.returning)inspectCase()}
}
function collide(q){
 q.x=clamp(q.x,-X+.48,X-.48);q.z=clamp(q.z,-Z+.48,Z-.56)
 for(let a of bounds){
 let dx=q.x-clamp(q.x,a.x-a.w,a.x+a.w),dz=q.z-clamp(q.z,a.z-a.d,a.z+a.d),d=Math.hypot(dx,dz)
 if(d<.37&&d>.0001){q.x+=dx*(.37-d)/d;q.z+=dz*(.37-d)/d}
 }
}
function go(dt){
 let old=pos.clone()
 if(busy)animate(dt)
 else if(browsing){heading=focus.rot+pi}
 else{
 let z=+(keys.KeyW||keys.ArrowUp||false)-+(keys.KeyS||keys.ArrowDown||false)-joy.y
 let x=+(keys.KeyD||keys.ArrowRight||false)-+(keys.KeyA||keys.ArrowLeft||false)+joy.x
 if(keys.KeyQ)yaw-=dt*2;if(keys.KeyF)yaw+=dt*2
 if(x||z){let v=V(x,0,-z).applyAxisAngle(up,yaw).clampLength(0,1)
 heading+=delta(heading,Math.atan2(v.x,v.z))*min(1,dt*13)
 pos.addScaledVector(v,dt*1.63);collide(pos)}
 }
 let d=old.distanceTo(pos);if(d>.001)document.body.classList.add('walking');phase=(phase+d*2*pi/1.18)%(2*pi);walk=lerp(walk,min(1,d/max(dt,.001)/1.42),min(1,dt*11))
 player.rotation.y=heading;floorShadow.position.set(pos.x,.007,pos.z)
}
let lean=0
function view(dt){
 player.visible=!browsing;floorShadow.visible=!browsing
 if(browsing){
 if(focus.fixture){
  let f=focus,n=rotate(f.rot),aim=V(f.x,f.h,f.z).addScaledVector(rotate(f.rot+pi/2),f.u)
  c.position.copy(aim).addScaledVector(n,c.aspect<1?.85:1.04);c.position.y+=.08;c.lookAt(aim)
  for(let a of bounds)a.obj.visible=!a.obj.userData.title
  return
 }
 let f=focus,n=f.normal,aim=f.p.clone();aim.y=clamp(aim.y,.49,1.59)
 let tangent=V(n.z,0,-n.x)
 if(c.aspect>1.2)aim.addScaledVector(tangent,.19)
 c.position.copy(aim).addScaledVector(n,c.aspect<1?1.02:1.32);c.lookAt(aim)
 for(let a of bounds)a.obj.visible=a.obj===f.root||!a.obj.userData.title
 return
 }
 let side=busy?1:0;lean=lerp(lean,(focus&&!focus.fixture)||held?1:0,min(1,dt*5));peek=lerp(peek,side,min(1,dt*(side?5:2.4)))
 let angle=yaw+delta(yaw,heading+pi+1.26)*peek
 let target=pos.clone().addScaledVector(rotate(yaw+pi/2),lean*(1-peek)*(c.aspect<.9?.24:.43)).add(V(0,lerp(1.06+.17*lean,1.21,peek),0)).addScaledVector(rotate(heading),peek*.25)
 let radius=lerp(dist*(1-.22*lean),1.78,peek),dy=Math.tan(lerp(pitch,.22,peek))*radius
 let eye=target.clone().addScaledVector(rotate(angle),radius).addScaledVector(rotate(yaw+pi/2),lean*(1-peek)*.86)
 eye.y=clamp(target.y+dy,.42,3.49)
 let v=eye.clone().sub(target)
 let lim=1
 for(let [axis,size] of [['x',X-.24],['z',Z-.27]]){
 if(abs(v[axis])>.0001)lim=min(lim,(Math.sign(v[axis])*size-target[axis])/v[axis])}
 eye.copy(target).addScaledVector(v,lim)
 if(eye.distanceTo(target)<1.65)eye.y=max(eye.y,3.05)
 c.position.copy(eye);c.lookAt(target)
 let ray=new T.Ray(eye,target.clone().sub(eye).normalize())
 for(let a of bounds){let hit=ray.intersectBox(new T.Box3(V(a.x-a.w-.12,0,a.z-a.d-.12),V(a.x+a.w+.12,1.73,a.z+a.d+.12)),V())
 a.obj.visible=!hit||hit.distanceTo(eye)>=eye.distanceTo(target)-.02}
}
let last=null,mode=''
function ui(){
 if(inspecting)return;if(!busy&&!held&&!browsing)focus=candidate()
 const fixture=focus?.fixture&&!held&&!busy

 if(fixture){
  mark.visible=false;$('tag').hidden=true;$('act').hidden=browsing
  $('act').textContent='E   '+focus.name
  $('msg').textContent='';last=null;return
 }
 mark.visible=!!focus&&!busy&&!held&&browsing
 if(mark.visible){mark.position.copy(focus.p).addScaledVector(focus.normal,-.006);mark.rotation.order='YXZ';mark.rotation.set(-.095,focus.rot,0)}
 let item=held||focus,kind=held?'IN HAND':browsing?focus.root.userData.title:'ON SHELF'
 $('act').hidden=!!busy||!item;$('tag').hidden=!!busy||!item||(!held&&!browsing)
 if(item&&(item!==last||mode!==kind)){
 let [title,year,genre,desc,col,url]=films[item.idx];$('name').textContent=title;$('desc').textContent=desc;$('art').src=thumbnail(item.idx);if(item.idx>=36)jacket(item.idx).then(src=>{if(last===item)$('art').src=src}).catch(()=>{});$('year').textContent=year+'  ·  '+genre;$('state').textContent=kind
 $('act').textContent=held?'B   ·   Bag item':browsing?'E   ·   Pick up':'E   ·   Browse'
 $('opts').hidden=!held;$('browse').hidden=true;last=item;mode=kind
 }
 $('msg').textContent=busy?'':flash>time&&(!item||heldBag.length)?notes:''
}
$('act').onclick=()=>held?bag():action();$('back').onclick=action;$('bag').onclick=bag
$('controls').onclick=()=>document.body.classList.toggle('showKeys')
$('reset').onclick=()=>{yaw=heading-pi;pitch=.22;dist=3.16}
onkeydown=e=>{
 if(e.key.startsWith('Arrow')||e.code==='Space'||e.code==='Enter')e.preventDefault()
 if(inspecting){caseKey(e);return}
 if(browsing){
 e.preventDefault()
 if(e.code==='Escape')leaveRack()
 else if(['KeyE','Enter','Space'].includes(e.code)&&!e.repeat)action()
 else moveRack(e.code)
 return
 }
 if(e.repeat&&e.key.startsWith('Arrow')&&!keys[e.code])return;if(e.code==='KeyH'&&!e.repeat){document.body.classList.toggle('showKeys');return}
 if(e.code==='KeyI'&&!e.repeat){inspectCase();return}
 keys[e.code]=true;if(e.repeat)return
 if(['KeyE','Space','Enter'].includes(e.code))action();if(e.code==='KeyB')bag();if(e.code==='KeyR')reset()
}
onkeyup=e=>keys[e.code]=false
onblur=()=>{keys={};joy.x=joy.y=0}
let drag=null
r.domElement.onpointerdown=e=>{r.domElement.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,d:0}}
r.domElement.onpointermove=e=>{if(!drag||browsing)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.d+=abs(dx)+abs(dy);drag.x=e.clientX;drag.y=e.clientY;yaw-=dx*.005;pitch=clamp(pitch+dy*.004,-.08,1.05)}
r.domElement.onpointerup=e=>{if(drag&&drag.d<7&&!held&&!busy&&focus&&!focus.fixture){
let ray=new T.Raycaster;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},c)
let best=.22,choice=null
for(let t of slots){if(t.root!==focus.root||t.side!==focus.side||t.out||(!browsing&&spot(t).distanceTo(pos)>1.55))continue
let d=ray.ray.distanceToPoint(t.p);if(d<best){choice=t;best=d}}
if(choice){focus=choice;if(!browsing)engage()}
}drag=null}
r.domElement.onpointercancel=()=>drag=null
r.domElement.onwheel=e=>dist=clamp(dist+e.deltaY*.003,1.66,5)
function joystick(e){let a=$('stick').getBoundingClientRect(),x=e.clientX-a.x-a.width/2,y=e.clientY-a.y-a.height/2,d=max(41,Math.hypot(x,y));joy={x:x/d,y:y/d};$('dot').style.transform='translate('+joy.x*37+'px,'+joy.y*37+'px)'}
$('stick').onpointerdown=e=>{$('stick').setPointerCapture(e.pointerId);joystick(e)}
$('stick').onpointermove=e=>{if($('stick').hasPointerCapture(e.pointerId))joystick(e)}
$('stick').onlostpointercapture=()=>{joy={x:0,y:0};$('dot').style.transform=''}
function frame(){if(inspecting){if(anim)anim();requestAnimationFrame(frame);return}let dt=min(.25,clock.getDelta());time+=dt;if(!browsing)updateSpots();
 if(browsing&&!redraw&&lastFocus===focus){requestAnimationFrame(frame);return}
 let n=max(1,Math.ceil(dt/.022));for(let i=0;i<n;i++)go(dt/n);view(dt);ui()
 let stamp=[pos.x,pos.z,heading,walk,lean,peek,yaw,pitch,dist,held?.idx,browsing].map(n=>typeof n==='number'?n.toFixed(4):n).join('/')
 if(redraw||busy||lastFocus!==focus||stamp!==lastDraw){
 if(!browsing)pose()
 r.render(s,c);lastDraw=stamp;lastFocus=focus;redraw=false
 }
 requestAnimationFrame(frame)}
$('browse').onclick=engage
let inspecting=false,rot=0,tilt=0,mag=1,panX=0,panY=0,anim=null,ix=-1,inspectionRenderer,token=0
const caseScene=new T.Scene,eye=new T.PerspectiveCamera(31,1,.01,60),dvd=group(caseScene),stage=$('stage')
eye.position.z=4.18
caseScene.add(new T.HemisphereLight(0xfffafa,0xa7bfe3,1.5));put(caseScene,new T.DirectionalLight(0xffffff,2.15),4,6,3)
b(dvd,0x191f27,0,0,0,1.435,2.02,.161,.025)
for(let k of [-1,1])b(dvd,0x333a43,.716,0,k*.052,.011,1.99,.049,.004)
b(dvd,0x090b0d,.72,0,0,.012,1.92,.038)
let front=face(dvd,new T.MeshBasicMaterial(),0,0,.0815,1.408,1.972)
let rear=face(dvd,new T.MeshBasicMaterial(),0,0,-.0815,1.408,1.972);rear.rotation.y=pi
let spine=face(dvd,new T.MeshBasicMaterial(),-.718,0,0,.151,1.968);spine.rotation.y=-pi/2
function spineMap(i){
 let cv=document.createElement('canvas');cv.width=112;cv.height=1440;let a=cv.getContext('2d')
 a.fillStyle='#0a1e43';a.fillRect(0,0,112,1440);a.fillStyle='#ffc938';a.fillRect(0,0,112,110);a.fillRect(0,1310,112,130)
 a.textAlign='center';a.fillStyle='#14213c';a.font='italic 900 39px Arial';a.fillText(isGame(i)?'GAME':'DVD',56,67);a.font='bold 35px Arial';a.fillText(films[i][1],56,1390)
 a.translate(56,710);a.rotate(pi/2);a.fillStyle='white';a.font='italic 900 68px Arial';a.fillText(films[i][0].toUpperCase(),0,24,1115)
 let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;return tx
}
function updateCase(){
 if(!inspecting||!inspectionRenderer)return
 let W=stage.clientWidth,H=stage.clientHeight;if(!W||!H)return
 if(inspectionRenderer.domElement.clientWidth!==W||inspectionRenderer.domElement.clientHeight!==H)inspectionRenderer.setSize(W,H)
 let fit=min(1,W/H*1.38)
 eye.aspect=W/H;eye.zoom=fit*mag;eye.updateProjectionMatrix()
 let scale=H*eye.zoom/(2*eye.position.z*Math.tan(eye.fov*pi/360))
 let mx=max(0,scale*.77-W/2+22),my=max(0,scale*1.04-H/2+22)
 panX=clamp(panX,-mx,mx);panY=clamp(panY,-my,my)
 eye.setViewOffset(W,H,-panX,-panY,W,H)
 dvd.rotation.set(tilt,rot,0,'XYZ');inspectionRenderer.render(caseScene,eye)
 $('meter').textContent=Math.round(100*mag)+'%'
 $('hint').textContent=mag>1.01?'Drag to pan · Tap the percentage to fit · Esc to close':'Drag to turn · Zoom to read · Esc to close'
 for(let [id,a] of [['frontBtn',0],['spineBtn',pi/2],['rearBtn',pi]])$(id).classList.toggle('active',abs(delta(rot,a))<.11)
}
function inspectCase(){
 if(!held||busy)return
 if(inspecting){closeCase();return}
 if(!inspectionRenderer){inspectionRenderer=new T.WebGLRenderer({alpha:true,antialias:true});inspectionRenderer.setPixelRatio(min(2,devicePixelRatio));stage.prepend(inspectionRenderer.domElement)}
 keys={};joy={x:0,y:0};drag=null;inspecting=true;ix=held.idx;let n=++token
 $('inspect').hidden=false;$('summary').hidden=true;$('movie').textContent=films[ix][0];$('overline').textContent=(isGame(ix)?'GAME':'DVD')+'   /   '+films[ix][1]+'   /   '+films[ix][2].toUpperCase()
 $('story').textContent=films[ix][3]+(ix>=24?' • Recreated rental back.':'')
 $('srcF').href=sleeves[ix][0][1];$('srcF').textContent=ix>=36?'Film details':'Front'
 $('srcB').hidden=ix>=24;$('srcB').href=sleeves[ix][1][1]
 $('srcB').previousSibling.textContent=ix>=24?'':' · '
 rot=.27;tilt=-.04;panX=panY=0;mag=1;anim=null
 for(let [m,k] of [[front,0],[rear,1],[spine,2]]){
 let old=m.material.map;if(old)old.dispose()
 let tx=k===2?spineMap(ix):new T.TextureLoader().load(k===1?backImage(ix):ix<36?sleeves[ix][0][0]:thumbnail(ix),()=>{if(token===n)updateCase()})
 tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;m.material.map=tx;m.material.needsUpdate=true
 }
 if(ix>=36)jacket(ix).then(url=>{
  if(token!==n)return
  let hi=new T.TextureLoader().load(url,()=>{
   if(token!==n){hi.dispose();return}
   hi.colorSpace=T.SRGBColorSpace;hi.anisotropy=4;front.material.map.dispose();front.material.map=hi;updateCase()
  })
 }).catch(()=>{})
 updateCase()
}
function closeCase(){redraw=true;inspecting=false;anim=null;$('inspect').hidden=true;points.clear();keys={};clock.getDelta();$('done').blur()}
function flip(angle){
 let start=rot,d=delta(start,angle),a=tilt,stamp=performance.now();mag=1;panX=panY=0
 anim=()=>{let f=clamp((performance.now()-stamp)/365,0,1);rot=start+d*smooth(f);tilt=a*(1-smooth(f));if(f>=1)anim=null;updateCase()}
}
function zoomBy(q,x=0,y0=0){anim=null;let m=clamp(mag*q,1,6);panX=x+(panX-x)*m/mag;panY=y0+(panY-y0)*m/mag;mag=m;if(m===1)panX=panY=0;updateCase()}
$('done').onclick=closeCase;$('look').onclick=inspectCase;$('art').onclick=()=>{if(held)inspectCase()}
$('frontBtn').onclick=()=>flip(0);$('spineBtn').onclick=()=>flip(pi/2);$('rearBtn').onclick=()=>flip(pi)
$('minus').onclick=()=>zoomBy(1/1.45);$('plus').onclick=()=>zoomBy(1.45);$('meter').onclick=()=>zoomBy(1/mag);$('read').onclick=()=>{$('summary').hidden=!$('summary').hidden}
let points=new Map()
const gap=()=>{let [a,b]=[...points.values()];return max(1,Math.hypot(a.x-b.x,a.y-b.y))}
stage.onpointerdown=e=>{if(e.target!==inspectionRenderer.domElement)return;anim=null;stage.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY})}
stage.onpointermove=e=>{
 let old=points.get(e.pointerId);if(!old)return
 let pair=points.size===2,initial=pair?gap():1,dx=e.clientX-old.x,dy=e.clientY-old.y
 points.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pair){zoomBy(gap()/initial);return}
 if(mag>1.01){panX+=dx;panY+=dy}else{rot+=dx*2*pi/min(stage.clientWidth,740);tilt=clamp(tilt+dy*.007,-1.3,1.3)}
 updateCase()
}
stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=e=>points.delete(e.pointerId)
stage.addEventListener('wheel',e=>{if(e.target!==inspectionRenderer.domElement)return;e.preventDefault();let a=stage.getBoundingClientRect();zoomBy(Math.exp(-e.deltaY*.0019),e.clientX-a.left-a.width/2,e.clientY-a.top-a.height/2)},{passive:false})
new ResizeObserver(()=>updateCase()).observe(stage)
function caseKey(e){if(e.repeat)return
 if(['Escape','KeyI','Space','KeyE'].includes(e.code))closeCase()
 if(e.code==='ArrowRight'||e.code==='ArrowLeft')flip(Math.round(rot/(pi/2))*(pi/2)+(e.code==='ArrowRight'?pi/2:-pi/2))
 if(e.code==='KeyF')flip(cos(rot)<0?0:pi)
 if(e.code==='Equal')zoomBy(1.4);if(e.code==='Minus')zoomBy(1/1.4)
}
