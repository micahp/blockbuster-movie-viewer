const {readFileSync}=require('node:fs')
require('esbuild').buildSync({
 stdin:{contents:['src/catalog.js','src/stock.js','src/game.js'].map(p=>readFileSync(p,'utf8')).join('\n'),resolveDir:process.cwd(),sourcefile:'src/houston.js'},
 bundle:true,outfile:'dist/game.js'
})
