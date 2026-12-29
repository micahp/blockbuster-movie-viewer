import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=id=>document.getElementById(id),V=(...a)=>new T.Vector3(...a),pi=Math.PI,{sin,cos,max,min,abs}=Math,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
let s=new T.Scene,c=new T.PerspectiveCamera(54,1,.035,45),r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
document.body.append(r.domElement);const gl=r.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info'),soft=dbg&&/swiftshader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
r.setPixelRatio(soft?.65:min(1.4,devicePixelRatio));s.background=new T.Color(0x172544);s.fog=new T.FogExp2(0x63799c,.021)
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
let carpet=paint((a,W,H)=>{let d=a.createImageData(W,H);for(let i=0;i<d.data.length;i+=4){let q=Math.random()*52;d.data.set([48+q,46+q,42+q,255],i)}a.putImageData(d,0,0)},512,512)
carpet.map.wrapS=carpet.map.wrapT=T.RepeatWrapping;carpet.map.repeat.set(10,11);carpet.transparent=false
b(store,carpet,0,-.06,0,16,.12,17)
b(store,0xd6d5c9,0,3.8,0,16,.1,17)
for(let i=-8;i<=8;i++)b(store,0xa5a6a1,i,3.745,0,.016,.012,17)
for(let i=-8;i<=8;i++)b(store,0xa5a6a1,0,3.745,i,16,.012,.016)
for(let x=-7;x<=7;x+=2.8)for(let z=-7;z<8;z+=2){b(store,0xbbbab2,x,3.732,z,.33,.04,2);for(let dx of [-.068,.068])b(store,lights,x+dx,3.69,z,.108,.047,1.97)}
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
for(let [x,z,a,width,txt] of [[0,-8.38,0,16,'NEW RELEASES'],[-7.91,0,pi/2,17,'ACTION   •   THRILLERS'],[7.91,0,-pi/2,17,'COMEDY   •   FAMILY']]){
 let p=group(store,x,0,z);p.rotation.y=a;b(p,0xe8ad35,0,1.9,0,width,3.8,.14)
ticketSign(p,0,2.93,.15,1.32)
for(let u of [-5.4,5.4]){
 b(p,black,u,2.92,.15,1.65,1.03,.16,.035)
 label(p,u<0?'COMING SOON':'NOW PLAYING',u,2.92,.235,1.52,.84,'#fece39','#103776',false)
}
}
let glass=group(store,0,0,8.38);glass.rotation.y=pi
let windows=paint((a,W,H)=>{let g=a.createLinearGradient(0,0,0,H);g.addColorStop(0,'#020826');g.addColorStop(.6,'#223254');g.addColorStop(1,'#090f23');a.fillStyle=g;a.fillRect(0,0,W,H);for(let i=0;i<90;i++){let x=Math.random()*W,h=H*(.46+Math.random()*.18);a.fillStyle=i%3?'#f69f62':'#cee3ff';a.fillRect(x,h,4,2);a.globalAlpha=.14;a.fillRect(x,h+H*.18,3,Math.random()*55);a.globalAlpha=1}},2048,512)
face(glass,windows,0,1.84,0,16,3.76)
for(let i=-8;i<=8;i+=2)b(glass,k,i,1.8,.02,.075,3.7,.07)
for(let i of [.16,1.04,2.75,3.52])b(glass,k,0,i,.02,16,.085,.09)
b(glass,navy,0,3.24,.06,16,.94,.1);ticketSign(glass,0,3.12,.16,1.1)
for(let i of [-1,1])b(glass,metal,i*.18,1.23,.12,.05,.61,.06)
const desk=group(s,4.8,0,5.54);desk.rotation.y=-pi/2
b(desk,black,0,.07,0,1.36,.14,.62);b(desk,navy,0,.53,0,1.43,.89,.704,.035);b(desk,y,0,.986,0,1.51,.075,.779,.035)
let ticket=group(desk,-.32,.56,.356);ticket.rotation.z=.18;b(ticket,y,0,0,0,.609,.268,.008);b(ticket,navy,0,0,.006,.587,.245,.009);sign(ticket,'BLOCKBUSTER',0,.035,.013,.555,.119);sign(ticket,'VIDEO',.113,-.066,.013,.24,.083)
b(desk,k,.395,.516,.355,.55,.742,.09,.02)
for(let j=0;j<5;j++){let h=.237+.14*j;b(desk,metal,.395,h-.044,.412,.53,.014,.082);for(let i=0;i<3;i++)sign(desk,['TWIX','M&M’s','Reese’s','Snickers','KitKat'][(i+j)%5],.222+.173*i,h,.427,.153,.061,'white',['#be1722','#e69a0c','#431a15','#14458c'][(j*3+i)%4])}
let beige=0xd0c4ac,pc=group(desk,-.345,1.025,-.033);pc.rotation.y=.18;b(pc,beige,0,.052,0,.49,.1,.392,.011);b(pc,beige,0,.295,0,.447,.382,.397,.027);b(pc,k,0,.308,.194,.38,.292,.034,.017);sign(pc,'BLOCKBUSTER',0,.33,.212,.271,.047,'#89ffad');sign(pc,'01  RENTAL     02  RETURN',0,.27,.212,.262,.024,'#89ffad')
for(let i=0;i<16;i++)b(pc,k,.224,.38,i*.013-.116,.002,.081,.006)
b(desk,beige,-.317,1.043,.273,.479,.037,.159,.01)
for(let i=0;i<15;i++)for(let j=0;j<5;j++)b(desk,0xb1a898,-.528+i*.03,1.067,.217+j*.027,.027,.013,.024)
b(desk,k,.137,1.05,0,.175,.052,.183,.022);b(desk,k,.137,1.171,0,.054,.224,.059,.016).rotation.x=.24;b(desk,k,.137,1.293,.044,.129,.102,.192,.037);b(desk,0xad1625,.137,1.29,.141,.094,.026,.003)
b(desk,beige,.464,1.123,0,.252,.193,.27,.022);b(desk,k,.464,1.19,.137,.195,.024,.004)
batch(desk);block(4.8,5.54,.8,1.56,desk);shadow(store,4.8,5.54,1.9,3)
let pay=group(store,4.8,2.58,5.54);pay.rotation.y=-1.1;label(pay,'CHECKOUT',0,0,0,2.15,.44,'#ffce20','#0e3883')
for(let x of [-.82,.82])b(pay,k,x,.68,0,.01,1.25,.01)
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
let atlas=document.createElement('canvas');atlas.width=2048;atlas.height=2304
let ctx=atlas.getContext('2d')
const artworkReady=(async()=>{
 let count=0
 async function load(i){
  let img=new Image();img.src="shelf"+i+".jpg";await img.decode()
  let x=i%8*256,y=Math.floor(i/8)*384
  ctx.drawImage(img,x,y,256,384);films[i].push(img.src)
  $('msg').textContent='Stocking shelves · '+(++count)+' / 24'
 }
 for(let i=0;i<24;i+=4)await Promise.all([0,1,2,3].map(j=>load(i+j)))
 tex.needsUpdate=true
})()
let tex=new T.CanvasTexture(atlas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2
let jackets=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})
function cover(i){let g=new T.PlaneGeometry(.16,.226),uv=g.attributes.uv;for(let j=0;j<4;j++)uv.setXY(j,(i%8+.01+uv.getX(j)*.98)/8,1-(Math.floor(i/8)+.99-uv.getY(j)*.98)/6);return g}
let seed=0
function bay(x,z,rot,count,title,back=false){
 let root=group(s,x,0,z);root.rotation.y=rot;let len=count*.19+.08,ht=back?2.16:1.70,geo=[],first=seed++*5
 block(x,z,rot? .83:len,rot?len:.83,root)
 shadow(store,x,z,rot?1.84:len*1.32,rot?len*1.32:1.84)
 b(root,0x202535,0,ht/2,0,len,ht,.23);b(root,0x101521,0,.083,0,len,.166,.77)
 root.userData.title=title
 for(let a of [-1,1]){
 b(root,0xc69f74,a*(len/2-.026),ht/2,0,.06,ht,.74)
 for(let j=.15;j<ht;j+=.10)b(root,0x553a2c,a*(len/2+.005),j,0,.006,.009,.74)
 }
for(let side of back?[1]:[1,-1]){
 let h=group(root);h.rotation.y=side<0?pi:0
 b(h,0x382d28,0,ht-.042,.22,len,.084,.305)
 let board=back?(x===0?'THE LAST BLOCKBUSTER':title):title
 b(h,0xf3eee3,0,ht+.082,.206,board.length>14?3.18:1.38,.178,.043)
 label(h,board,0,ht+.082,.23,board.length>14?3.13:1.32,.156,'#133e86','#fff9e8',false)
 for(let u of [-1,1])for(let i=0;i<3;i++)b(h,0x30251d,u*(len/2-.09),ht/2,.19+i*.089,.009,ht,.009)
for(let j=0;j<(back?7:6);j++){
 let level=.29+j*.238
 b(h,k,0,level-.121,.24,len,.019,.29);b(h,0x2e2220,0,level-.089,.384,len,.013,.012);b(h,0x271d19,0,level-.067,.384,len,.008,.012);for(let u=0;u<count;u++)b(h,k,(u-count/2)*.19,level-.092,.384,.007,.062,.008)
 for(let i=0;i<count;i++){
 let xx=(i-(count-1)/2)*.19,idx=(first+j*7+i+(side<0?10:0))%films.length
 if(title==='NEW RELEASES')idx=[4,9,19,21,22][(i+j*2)%5]
 const picks={'ACTION':[1,6,12,13,7,22,23],'COMEDY':[5,4,8,19,21,15],'SCI-FI':[0,9,13,16,22],'DRAMA':[3,10,11,14,15,19],'THRILLERS':[7,17,23,1,2],'FAMILY':[18,20,5,16,8,14]}
 if(picks[title])idx=picks[title][(i+j*2+(side<0?1:0))%picks[title].length]
 if(!first&&j===4&&i===Math.floor(count/2))idx=0
 let zz=.345
 b(h,0x161925,xx,level,.222,.169,.227,.107)
 {
 let p=V(xx,level,zz*side);p.x*=side;p.applyAxisAngle(V(0,1,0),rot).add(V(x,0,z))
 let normal=V(sin(rot)*side,0,cos(rot)*side)
 slots.push({row:j,col:i,p,normal,idx,root,local:V(xx*side,level,zz*side),side,rot:rot+(side<0?pi:0)})}
 }
 }
 }
 batch(root)
 let items=slots.filter(t=>t.root===root)
 for(let t of items){let a=group(root,...t.local.toArray());a.rotation.order='YXZ';a.rotation.y=t.side<0?pi:0;a.rotation.x=-.095;b(a,black,0,0,0,.169,.231,.03);mesh(a,cover(t.idx),jackets,0,0,.016);t.obj=a}
 sections.push(root)
}
bay(0,.05,0,17,'STAFF PICKS')
bay(-4.42,.05,0,17,'COMEDY');bay(4.42,.05,0,17,'ACTION')
for(let z of [-2.56,-5.17])for(let i of [-1,1])bay(i*2.47,z,0,25,z===-2.56?(i<0?'SCI-FI':'DRAMA'):(i<0?'FAMILY':'THRILLERS'))
for(let i=-1;i<2;i++)bay(i*4.61,-7.83,0,24,'NEW RELEASES',true)
for(let i of [-1,1])for(let j=-1;j<1;j++)bay(i*7.39,j*4.73,-i*pi/2,24,i<0?'ACTION':'FAMILY',true)
// Collectibles, guest book and the souvenir counter
let oak=0xb47842
let shop=group(s,4.8,0,3.52);block(4.8,3.52,.84,2.42,shop);shop.rotation.y=-pi/2
b(shop,navy,0,.5,0,2.42,.99,.74);b(shop,0xe7b96d,0,1,0,2.45,.078,.81,.015)
for(let i of [-1,1]){
 let page=group(shop,i*.116,1.06,.13);page.rotation.z=-i*.047
 b(page,0xfff9dd,0,0,0,.226,.026,.302)
 for(let j=0;j<11;j++)b(page,0x797885,0,.014,.022*j-.121,.18,.002,.002)
}
label(shop,'GUEST BOOK',0,1.125,-.14,.4,.118,'#132554','#f4ebcd',false)
for(let x of [-.8,.8])for(let j=0;j<6;j++){
 b(shop,j%2?navy:y,x,1.07+.068*j,0,.44,.07,.34,.021)
 label(shop,'BLOCKBUSTER',x,1.07+.068*j,.172,.32,.047,j%2?'#ffd533':'#103686')
}
label(shop,'BEND • OREGON',0,.57,.377,1.75,.29)
batch(shop)
let souvenirs=group(s,7.42,0,4.94);souvenirs.rotation.y=-pi/2;block(7.42,4.94,.72,4.6,souvenirs)
b(souvenirs,oak,0,1.18,0,4.6,2.36,.1)
for(let i=0;i<23;i++)b(souvenirs,0x553724,0,.1*i,.053,4.6,.008,.01)
for(let j=-2;j<=2;j++){
 let tee=group(souvenirs,j*.87,1.64,.135),col=j%2?y:navy
 b(tee,col,0,0,0,.51,.74,.068,.022)
 for(let u of [-1,1])b(tee,col,.304*u,.213,0,.17,.292,.062,.016).rotation.z=u*.47
 e(tee,k,0,.37,0,.103,.051,.036)
 ticketSign(tee,0,.12,.047,.182)
 for(let l=0;l<4;l++){b(tee,0x3a3028,0,-.6-l*.25,.06,.87,.024,.41);for(let i of [-1,0,1]){let mug=group(tee,i*.24,-.499-l*.25,.14);mesh(mug,new T.CylinderGeometry(.073,.065,.155,16),i?navy:y);ticketSign(mug,0,0,.074,.051)}}
}
label(souvenirs,'THE LAST BLOCKBUSTER',0,2.2,.069,3.14,.27,'#ffce38','#163975')
batch(souvenirs)
// Living room with glass block screens, walnut console, VHS deck and beanbags
let den=group(s,-7.26,0,5.38);den.rotation.y=pi/2;block(-7.26,5.38,.96,4.22,den)
b(den,0x263134,0,.015,1.61,4.34,.029,3.64)
b(den,oak,0,.38,.09,2.65,.74,.6,.036)
b(den,0x593c2c,0,.43,.399,1.06,.455,.012)
for(let x of [-.935,.935]){b(den,0xcf9252,x,.39,.404,.73,.62,.035,.018);e(den,k,x*.76,.46,.44,.034,.033,.033)}
b(den,k,0,.294,.43,.68,.13,.25)
b(den,black,0,.299,.562,.39,.056,.009)
b(den,black,0,1.39,0,2.03,1.22,.127,.027)
b(den,navy,0,1.39,.066,1.95,1.13,.014)
ticketSign(den,0,1.46,.088,.684);label(den,'BE KIND • REWIND',0,.963,.102,1.09,.119,'#fff1be')
for(let u of [-1,1])for(let j=0;j<10;j++)for(let i=0;i<3;i++)b(den,(j+i)%2?0xa1bbbe:0xc0cfcd,u*(1.47+i*.228),.117+j*.219,0,.221,.212,.154,.014)
batch(den)
let table=group(s,-5.65,0,5.4);block(-5.65,5.4,.77,1.44,table)
b(table,oak,0,.47,0,.77,.079,1.44,.027)
for(let i of [-1,1])for(let j of [-1,1])b(table,oak,.3*i,.228,j*.65,.068,.45,.068)
for(let i=0;i<3;i++){b(table,k,0,.53+i*.04,.32,.21,.04,.123).rotation.y=i*.19}
b(table,y,0,.556,-.26,.249,.096,.21,.033);b(table,y,0,.624,-.32,.292,.066,.068,.029)
batch(table)
for(let j of [-1,1]){
 let bean=group(s,-4.67,0,5.38+j*1.02),col=j<0?0x913053:0x183e94
 block(-4.67,5.38+j*1.02,1.04,1.12,bean)
 e(bean,col,0,.23,0,.55,.25,.56);e(bean,col,.27,.39,0,.29,.42,.5).rotation.z=-.22
 shadow(store,-4.67,5.38+j*1.02,1.62,1.72)
}

batch(store)
for(let root of sections){
 let items=slots.filter(t=>t.root===root),cases=new T.InstancedMesh(new T.BoxGeometry(.169,.231,.03),new T.MeshStandardMaterial({color:black}),items.length),pages=[]
 items.forEach((t,i)=>{t.obj.updateMatrix();let m=t.obj.matrix.clone();cases.setMatrixAt(i,m);let g=cover(t.idx).translate(0,0,.016).applyMatrix4(m);pages.push(g);root.remove(t.obj)
 t.show=on=>{t.out=!on;cases.setMatrixAt(i,on?m:new T.Matrix4().makeScale(0,0,0));cases.instanceMatrix.needsUpdate=true;let pos=merged.attributes.position;pos.array.set(on?g.attributes.position.array:new Float32Array(12),i*12);pos.needsUpdate=true}
 })
 let merged=mergeGeometries(pages);mesh(root,merged,jackets);root.add(cases)
}
const player=group(s),floorShadow=shadow(s,0,0,1.2,.82),mark=mesh(s,new T.BoxGeometry(.188,.245,.038),new T.MeshBasicMaterial({color:0xffce1c})),carry=group(s)
mark.visible=carry.visible=false
b(carry,0x0b1424,0,0,0,.169,.231,.03,.006);let print=mesh(carry,cover(0),jackets,0,0,.016)
let sticker=face(carry,new T.MeshBasicMaterial(),0,0,-.016,.16,.226);sticker.rotation.y=pi
function loadRear(i){
 let texture=new T.TextureLoader().load(sleeves[i][1][0],()=>redraw=true);texture.colorSpace=T.SRGBColorSpace
 sticker.material.map?.dispose();sticker.material.map=texture;sticker.material.needsUpdate=true
}
let pos=player.position,heading=pi,yaw=0,pitch=.30,dist=3.55,walk=0,phase=0,motion=0,turn=0,focus=null,busy=null,held=null,peek=0,time=0,flash=0,notes='',keys={},joy={x:0,y:0},actor,bones={},rest={},world={},q0={},up=V(0,1,0),Z=V(0,0,1),clock=new T.Clock()
function reset(){leaveRack();pos.set(-.31,0,5.22);heading=pi;yaw=0;pitch=.30;dist=3.55;busy=null;motion=0;walk=0;peek=0;held=null;carry.visible=false;heldBag.length=0;for(let t of slots)if(t.out)t.show(true);$('tag').hidden=true;keys={};say('Walk forward to Staff Picks',4)}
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
 artworkReady.then(()=>{reset();clock.start();requestAnimationFrame(frame)}).catch(err=>{$('msg').textContent=String(err)})
},e=>{$('msg').textContent='Model failed to load. '+e.message})).catch(err=>$('msg').textContent=String(err))
function candidate(){
 let best=1.32,choice=null
 for(let t of slots){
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
 for(let i=1;i<=25;i++){
 let next=slots.find(a=>a.root===t.root&&a.side===t.side&&a.row===t.row+dir[1]*i&&a.col===t.col+dir[0]*i)
 if(!next)break
 if(!next.out){focus=next;break}
 }
}
function action(){
 if(busy)return
 if(held){start(held,true);return}
 if(!browsing){engage();return}
 walkingRack=true;leaveRack();start(focus);if(!busy)walkingRack=false
}
$('rackPad').onclick=ev=>{let key=ev.target.dataset.key;if(key==='exit')leaveRack();else moveRack(key)}

function bag(){if(!held||busy)return;heldBag.push(held);let name=films[held.idx][0];held=null;carry.visible=false;say(name+' in your bag  ·  '+heldBag.length+' DVD'+(heldBag.length>1?'s':''))}
function animate(dt){
 let a=busy;a.elapsed+=dt;let t=a.elapsed-a.duration
 heading+=delta(heading,a.angle)*min(1,dt*17)
 if(t<0){pos.lerp(a.goal,dt/(-t+dt));return}
 pos.copy(a.goal);heading=a.angle
 motion=smooth(t/.55)*(1-smooth((t-.69)/.62))
 if(t>=.58&&!a.touch){
 a.touch=true
 if(a.returning){held.show(true);held=null;carry.visible=false;say('Returned to shelf',1.4)}
 else{held=a.slot;held.show(false);print.geometry.dispose();print.geometry=cover(held.idx);loadRear(held.idx);carry.visible=true}
 }
 if(t>=1.63){walkingRack=false;busy=null;motion=0;if(held&&!a.returning)inspectCase()}
}
function collide(q){
 q.x=clamp(q.x,-7.34,7.34);q.z=clamp(q.z,-7.88,7.82)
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
 let d=old.distanceTo(pos);phase=(phase+d*2*pi/1.18)%(2*pi);walk=lerp(walk,min(1,d/max(dt,.001)/1.42),min(1,dt*11))
 player.rotation.y=heading;floorShadow.position.set(pos.x,.007,pos.z)
}
let lean=0
function view(dt){
 player.visible=!browsing;floorShadow.visible=!browsing
 if(browsing){
 let f=focus,n=f.normal,aim=f.p.clone();aim.y=clamp(aim.y,.57,1.41)
 let tangent=V(n.z,0,-n.x)
 if(c.aspect>1.2)aim.addScaledVector(tangent,.19)
 c.position.copy(aim).addScaledVector(n,c.aspect<1?1.02:1.32);c.lookAt(aim)
 for(let a of bounds)a.obj.visible=true
 return
 }
 let side=busy?1:0;lean=lerp(lean,focus||held?1:0,min(1,dt*5));peek=lerp(peek,side,min(1,dt*(side?5:2.4)))
 let angle=yaw+delta(yaw,heading+pi+1.26)*peek
 let target=pos.clone().addScaledVector(rotate(yaw+pi/2),lean*(1-peek)*(c.aspect<.9?.24:.43)).add(V(0,lerp(1.06+.17*lean,1.21,peek),0)).addScaledVector(rotate(heading),peek*.25)
 let radius=lerp(dist*(1-.22*lean),1.78,peek),dy=Math.tan(lerp(pitch,.22,peek))*radius
 let eye=target.clone().addScaledVector(rotate(angle),radius).addScaledVector(rotate(yaw+pi/2),lean*(1-peek)*.86)
 eye.y=clamp(target.y+dy,.42,3.49)
 let v=eye.clone().sub(target)
 let lim=1
 for(let [axis,size] of [['x',7.72],['z',8.17]]){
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
 mark.visible=!!focus&&!busy&&!held&&browsing
 if(mark.visible){mark.position.copy(focus.p).addScaledVector(focus.normal,-.006);mark.rotation.order='YXZ';mark.rotation.set(-.095,focus.rot,0)}
 let item=held||focus,kind=held?'IN HAND':browsing?focus.root.userData.title:'ON SHELF'
 $('act').hidden=!!busy||!item;$('tag').hidden=!!busy||!item||(!held&&!browsing)
 if(item&&(item!==last||mode!==kind)){
 let [title,year,genre,desc,col,url]=films[item.idx];$('name').textContent=title;$('desc').textContent=desc;$('art').src=url;$('year').textContent=year+'  ·  '+genre;$('state').textContent=kind
 $('act').textContent=held?'B   ·   Bag movie':browsing?'E   ·   Pick up':'E   ·   Browse'
 $('opts').hidden=!held;$('browse').hidden=true;last=item;mode=kind
 }
 $('msg').textContent=busy?'':flash>time&&(!item||heldBag.length)?notes:!item?'Approach a movie shelf':''
}
$('act').onclick=()=>held?bag():action();$('back').onclick=action;$('bag').onclick=bag
$('reset').onclick=()=>{yaw=heading-pi;pitch=.30;dist=3.55}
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
 if(e.repeat&&e.key.startsWith('Arrow')&&!keys[e.code])return;if(e.code==='KeyI'&&!e.repeat){inspectCase();return}
 keys[e.code]=true;if(e.repeat)return
 if(['KeyE','Space','Enter'].includes(e.code))action();if(e.code==='KeyB')bag();if(e.code==='KeyR')reset()
}
onkeyup=e=>keys[e.code]=false
onblur=()=>{keys={};joy.x=joy.y=0}
let drag=null
r.domElement.onpointerdown=e=>{r.domElement.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,d:0}}
r.domElement.onpointermove=e=>{if(!drag||browsing)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.d+=abs(dx)+abs(dy);drag.x=e.clientX;drag.y=e.clientY;yaw-=dx*.005;pitch=clamp(pitch+dy*.004,-.08,1.05)}
r.domElement.onpointerup=e=>{if(drag&&drag.d<7&&!held&&!busy&&focus){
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
function frame(){if(inspecting){if(anim)anim();requestAnimationFrame(frame);return}let dt=min(.25,clock.getDelta());time+=dt;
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
 a.textAlign='center';a.fillStyle='#14213c';a.font='italic 900 39px Arial';a.fillText('DVD',56,67);a.font='bold 35px Arial';a.fillText(films[i][1],56,1390)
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
 $('inspect').hidden=false;$('summary').hidden=true;$('movie').textContent=films[ix][0];$('overline').textContent='DVD   /   '+films[ix][1]+'   /   '+films[ix][2].toUpperCase()
 $('story').textContent=films[ix][3];$('srcF').href=sleeves[ix][0][1];$('srcB').href=sleeves[ix][1][1]
 rot=.27;tilt=-.04;panX=panY=0;mag=1;anim=null
 for(let [m,k] of [[front,0],[rear,1],[spine,2]]){
 let old=m.material.map;if(old)old.dispose()
 let tx=k===2?spineMap(ix):new T.TextureLoader().load(sleeves[ix][k][0],()=>{if(token===n)updateCase()})
 tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;m.material.map=tx;m.material.needsUpdate=true
 }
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
