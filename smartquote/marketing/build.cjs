const fs=require('fs'), read=x=>fs.readFileSync(x,'utf8')
let js=require('esbuild').buildSync({entryPoints:['App.jsx'],bundle:true,minify:true,write:false,loader:{'.svg':'dataurl','.txt':'text','.eml':'text'},define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].text
const office={docx:'郑州某公司网络综合方案报价.docx',pptx:'郑州某公司方案汇报.pptx'}
for(let key in office)office[key]=fs.readFileSync('../../应对产出/'+office[key]).toString('base64')
let html='<!doctype html><html lang="zh-CN"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>联通智报 · 郑州政企营销工作台</title><style>'+read('style.css')+'</style><div id="root"></div><script>var tariffs='+JSON.stringify(require('./tariffs.json'))+';var officeTemplates='+JSON.stringify(office)+';'+read('market.js')+';samples=samples.filter(r=>!r.op.includes("三门峡")&&!r.name.includes("三门峡"));'+js.replace(/<\/script/gi,'<\\/script')+'</script></html>'
fs.writeFileSync('../../联通智报.html',html)