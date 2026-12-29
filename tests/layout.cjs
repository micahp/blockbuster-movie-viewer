// Exercise the floor plan and collision math without a WebGL context.
const assert=require('node:assert/strict')
const src=require('node:fs').readFileSync('src/game.js','utf8')
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const {abs,max,min,PI:pi}=Math,clamp=(x,a,b)=>max(a,min(b,x))
const snackRack=()=>{}, coolerStock=()=>{},dummy=()=>({rotation:{},position:{},scale:{set(){}},clone(){return dummy()}})
const group=dummy,store={},s={add(){}},shadow=dummy,b=dummy,e=dummy,sign=dummy,label=dummy,ticketSign=dummy,face=dummy,mesh=dummy,batch=dummy,cover=dummy,glass={},desk=dummy(),T={CylinderGeometry:class{}},k=1,y=1,metal=1,navy=1,black=1,w=1,lights=1
const poster=dummy,posterMaterial={},tv=dummy,jackets={},racks=[]
function bay(x,z,rot,count,title,back=false){
 const len=count*.19+.08
 block(x,z,rot?.83:len,rot?len:.83,{})
 racks.push({x,z,rot,title,back})
}
let block
eval(cut('const W=70','b(store,carpet')+cut('const bounds=', 'let shade=').replace('function block','block=function')+cut('for(let i=-1;i<=1;i++){\n let station','const films=')+cut('// The middle aisle','batch(store)')+cut('function collide','function go(')+src.match(/for\(let \[x,z,yaw0,size,tint\] of .*?\{/)[0]+'block(x,z,.49,.41,{})}'+`
assert(Math.abs(W*D/.3048**2-7000)<.001)
assert.equal(racks.length,26)
const accessible=new Set(),queue=[[0,118]]
for(let j=0;j<queue.length;j++){
 let [a,b]=queue[j],key=a+','+b;if(accessible.has(key))continue
 let q={x:a/10,z:b/10};collide(q)
 if(q.x!==a/10||q.z!==b/10||bounds.some(o=>abs(q.x-o.x)<=o.w&&abs(q.z-o.z)<=o.d))continue
 accessible.add(key)
 queue.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])
}
let sides=0
for(let {x,z,rot,title,back} of racks)for(let side of back?[1]:[1,-1]){
 let key=Math.round((x+(rot?Math.sign(rot)*side:0))*10)+','+Math.round((z+(rot?0:side))*10)
 assert(accessible.has(key),title+' inaccessible at '+key);sides++
}
console.log('7000 sq ft, all '+sides+' rack faces reachable from entrance on a 10 cm grid')
`)
