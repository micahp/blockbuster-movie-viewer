const assert=require('node:assert/strict'),src=require('fs').readFileSync('src/game.js','utf8')
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const slots=[],root={},other={},$=()=>({}),document={body:{classList:{add(){},remove(){}}}}
let keys={},held=null,busy=null,joy={},drag=null,redraw=true,last=null,inspecting=false,focus=null,picked=null
for(let row=0;row<6;row++)for(let col=0;col<32;col++)for(let side of [1,-1])for(let r of [root,other])slots.push({row,col,side,root:r})
function start(t){picked=t}
eval(cut('let browsing=false','function bag()')+cut('onkeydown=e=>','onblur=')+`
function press(code){onkeydown({code,key:code,preventDefault(){}});onkeyup({code})}
for(let t of slots){
 focus=t;press('KeyE');assert(browsing)
 for(let [k,dx,dy] of [['Left',-1,0],['Right',1,0],['Down',0,-1],['Up',0,1]]){
 focus=t;press('Arrow'+k);assert.equal(focus.col,Math.max(0,Math.min(31,t.col+dx)));assert.equal(focus.row,Math.max(0,Math.min(5,t.row+dy)));assert.equal(focus.side,t.side);assert.equal(focus.root,t.root);assert(!keys['Arrow'+k])
 }
 press('Escape');assert(!browsing);press('KeyE');press('Enter');assert.equal(picked,focus);assert(!browsing)
}
focus=slots[0];slots[4].out=true;press('KeyE');press('ArrowRight');assert.equal(focus.col,2)
console.log('768 starting positions, all four directions, rack boundaries, Escape, pickup dispatch and empty slot passed')
`)
// Both sides of the snack display and all three cooler doors.
const {PI:pi,sin,cos,abs}=Math,clamp=(a,b,c)=>Math.min(c,Math.max(a,b))
const pos={x:0,z:0}
eval(cut('const fixtureViews=', 'function applyViewLink')+cut('function moveRack','function action')+ `
for (const [x,z,name] of [[-5.68,8.99,'Candy'],[-5.68,6.01,'Candy'],[-8.4,10.94,'Drinks'],[-8.4,12.08,'Drinks'],[-8.4,13.22,'Drinks']]){
 pos.x=x;pos.z=z;focus=nearbyFixture()
 assert.equal(focus.name,name)
 for(let i=0;i<12;i++){moveRack('ArrowRight');moveRack('ArrowUp')}
 assert.equal(focus.u,focus.extent)
 assert.equal(focus.h,name==='Candy'?1.36:1.88)
 for(let i=0;i<12;i++){moveRack('ArrowLeft');moveRack('ArrowDown')}
 assert.equal(focus.u,-focus.extent);assert.equal(focus.h,.43)
}
pos.x=0;pos.z=11.84;assert.equal(nearbyFixture(),null)
console.log('Both candy faces, three cooler doors and pan limits passed')
`)
