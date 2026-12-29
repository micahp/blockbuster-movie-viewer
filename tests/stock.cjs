const assert=require('node:assert/strict')
const fs=require('node:fs'),src=fs.readFileSync('src/game.js','utf8')
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const slots=[],pi=Math.PI,sleeves=[]
function bay(x,z,rot,count,title,back=false){
 const root={id:slots.length,userData:{title}}
 for(let side of back?[1]:[1,-1])for(let row=0;row<(count===10?4:back?7:5);row++)
 for(let col=0;col<count;col++)slots.push({root,side,row,col})
}
eval(fs.readFileSync('src/stock.js','utf8')+cut('const films=','const posterSheet')+cut('games.forEach','function rentalBack')+cut('function stockShelves','const screens=')+cut('// The middle aisle','function banner(')+`
stockShelves(slots,films)
assert.equal(slots.length,6250)
assert.equal(new Set(slots.map(t=>t.idx)).size,films.length)
assert.equal(new Set(films.map(([name,y])=>name.toLowerCase()+y)).size,films.length)
for(let title of new Set(slots.map(t=>t.root.userData.title))){
 const group=slots.filter(t=>t.root.userData.title===title)
 const ids=new Set(group.map(t=>t.idx))
 console.log(title,group.length,ids.size)
 for(let i of ids){
  assert(films[i][1]<=2004)
  assert.equal(isGame(i),['PLAYSTATION 2','XBOX','GAMECUBE'].includes(title))
  if(i>=24)assert(fs.existsSync('dist/library/'+(i<36?'g'+(i-24):'s'+Math.floor((i-36)/64))+'.webp'))
 }
}
`)
