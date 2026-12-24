import {unzipSync,zipSync,strFromU8,strToU8} from 'fflate'
import * as XLSX from 'xlsx'
const money=v=>(v/100).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})
const parse=s=>new DOMParser().parseFromString(strFromU8(s),'application/xml')
const xml=d=>strToU8(new XMLSerializer().serializeToString(d))
const tags=(n,t)=>[...n.getElementsByTagName(t)]
const fill=(n,k,a)=>tags(n,k).forEach((v,i)=>{if(a[i]!=null)v.textContent=String(a[i])})
const round=(v,t)=>Math.round(v*100/(100+t))
export function calculate(lines,months){
 const rows=lines.map(l=>{
 let fee=Math.round(Math.round(l.unit*100)*months/12),total=fee*l.q,net=round(total,l.tax)
 return {...l,fee,total,net,netUnit:round(fee,l.tax)}
 })
 let sum=k=>rows.reduce((s,x)=>s+x[k],0)
 return {rows,months,total:sum('total'),net:sum('net'),vat:sum('total')-sum('net'),count:sum('q')}
}
export function produce(format,c,params,report){
 const {rows,months,total,net,vat,count}=report,{date,days,issuer,owner,description,number}=params
 const title=c.name+'网络综合通信方案报价书',subtitle=`${number}　|　${date}　|　服务期 ${months} 个月`
 const terms=[`报价自 ${date} 起 ${days} 个自然日内有效。`,`本次报价按 ${months} 个月服务期计算，起租日期按双方签署的验收文件确定。`,'本报价不含一次性施工、安装调测及客户侧设备费用。如需发生，双方另行确认。','开通时间以现场勘查和资源核查结果为准。服务等级及故障响应时限以双方合同为准。']
 const head=['序号','报价内容','接入范围','数量','含税单价','含税小计','不含税单价','不含税小计','税率']
 const values=rows.map((r,i)=>[i+1,r.label,r.site,r.q,r.fee,r.total,r.netUnit,r.net,r.tax+'%'])
 const cells=values.map(row=>row.map((n,i)=>i>=4&&i<=7?money(n):String(n)))
 let bytes
 if(format==='xlsx'){
 let book=XLSX.utils.book_new(),ws=XLSX.utils.aoa_to_sheet([[title],[subtitle],['人民币元，单价及小计均按整个服务期计算'],head,...values.map(row=>row.map((n,i)=>i>=4&&i<=7?n/100:n)),['合计','','',count,'',total/100,'',net/100],['税额',vat/100],[issuer,owner]])
 ws['!cols']=[10,30,38,9,18,18,18,18,12].map(wch=>({wch}))
 for(let i=5;i<=rows.length+5;i++)for(let k of ['E','F','G','H'])if(ws[k+i]?.t==='n')ws[k+i].z='#,##0.00'
 ws['!merges']=[0,1,2].map(r=>({s:{r,c:0},e:{r,c:8}}))
 XLSX.utils.book_append_sheet(book,ws,'报价明细');bytes=XLSX.write(book,{type:'array',bookType:'xlsx'})
 }else{
 const files=unzipSync(Uint8Array.from(atob(officeTemplates[format]),c=>c.charCodeAt(0)))
 if(format==='docx'){
 let path='word/document.xml',doc=parse(files[path]),body=tags(doc,'w:body')[0],children=[...body.children]
 children.slice(17,-1).forEach(n=>n.remove())
 let line=children[4]
 fill(children[0],'w:t',[title]);fill(children[1],'w:t',[subtitle]);fill(children[3],'w:t',[description])
 children.slice(4,7).forEach(n=>n.remove())
 rows.forEach((r,i)=>{let n=line.cloneNode(true);fill(n,'w:t',[`${i+1}. ${r.site}，配置 ${r.label} × ${r.q}，服务期含税费用 ${money(r.total)} 元。`]);body.insertBefore(n,children[7])})
 fill(children[8],'w:t',[`币种为人民币，金额单位为元。单价按 ${months} 个月服务期计算。`])
 const table=children[9],tr=tags(table,'w:tr'),end=tr.at(-1)
 fill(tr[0],'w:t',['序号','报价内容','接入范围','数量','（项）','含税单价','（元）','含税小计','（元）','不含税单价','（元）','不含税小计','（元）','税率'])
 tr.slice(1,-1).forEach(n=>n.remove())
 cells.forEach(row=>{let n=tr[1].cloneNode(true);fill(n,'w:t',row);table.insertBefore(n,end)})
 fill(end,'w:t',['合计','共 '+count+' 项','—',count,'—',money(total),'—',money(net),'税额 '+money(vat)])
 fill(children[10],'w:t',['不含税小计由各行含税小计除以（1＋对应税率）后保留两位小数。税额合计 '+money(vat)+' 元。'])
 fill(children[11],'w:t',['三、商务条款与交付安排'])
 terms.forEach((t,i)=>fill(children[12+i],'w:t',[(i+1)+'. '+t]))
 fill(children[16],'w:t',[issuer+'　　客户经理　'+owner+'　　'+date])
 const ns=body.namespaceURI,attr=(node,key,v)=>node.setAttributeNS(ns,'w:'+key,String(v))
 attr(tags(doc,'w:pgSz')[0],'w',11906);attr(tags(doc,'w:pgSz')[0],'h',16838)
 for(let side of ['top','bottom','left','right'])attr(tags(doc,'w:pgMar')[0],side,1040)
 for(let s of tags(doc,'w:spacing'))if(s.getAttribute('w:line')==='300')attr(s,'line',272)
 const widths=[590,1250,1510,630,1170,1270,1170,1270,946]
 tags(table,'w:gridCol').forEach((n,i)=>attr(n,'w',widths[i]))
 for(let row of tags(table,'w:tr'))tags(row,'w:tcW').forEach((n,i)=>attr(n,'w',widths[i]))
 files[path]=xml(doc)
 }else{
 let set=(i,a)=>{let path='ppt/slides/slide'+i+'.xml',d=parse(files[path]);fill(d,'a:t',a);files[path]=xml(d)}
 const services=[...new Set(rows.map(r=>r.label.split(' ')[0]))].join(' · ')
 set(1,[issuer,'政企网络综合','解决方案',c.name,services,subtitle,'客户经理　'+owner])
 set(2,['01  需求理解与组网建议',c.name+'的网络服务配置','接入范围',rows[0].site,rows.length>1?'另含 '+(rows.length-1)+' 组配置':'单组业务配置','具体范围见报价明细',count+' 项服务','网络产品',rows[0].label,rows.length>1?'按各点需求分别配置':'按约定规格开通','现场核实接入条件',months+' 个月','服务费用','报价包含服务期内月租','施工与设备另行确认','金额按人民币计算',money(total)+' 元'])
 set(4,['03  交付与服务安排','双方按确认的配置清单安排开通与验收','接入核查','核实开通地址、机房进线及客户设备接口。','方案确认','逐项核对服务规格、数量、服务期限和费用。','开通验收','资源确认后约定实施窗口，完成联调与验收。','服务支持','明确故障申告渠道，按合同约定的服务等级响应。'])
 set(5,['04  商务说明与实施流程',...terms.slice(0,3).map(t=>'• '+t)])
 let slide='ppt/slides/slide3.xml',source=files[slide],pres=parse(files['ppt/presentation.xml']),rels=parse(files['ppt/_rels/presentation.xml.rels']),ct=parse(files['[Content_Types].xml'])
 let ids=tags(pres,'p:sldId'),pages=Math.ceil(rows.length/3)
 for(let p=0;p<pages;p++){
 let d=parse(source),tr=tags(d,'a:tr'),part=cells.slice(p*3,p*3+3)
 fill(d,'a:t',[pages===1?'02  报价明细':'02  报价明细  '+(p+1)+' / '+pages,`服务期 ${months} 个月，金额单位为人民币元。单价为服务期含税价。`])
 tr.slice(1,4).forEach((n,i)=>{let a=part[i];if(a)fill(n,'a:t',[a[1],a[2],a[3],a[4],a[5],a[7],a[8]]);else n.remove()})
 fill(tr[4],'a:t',['整单合计','税额 '+money(vat),count,'—',money(total),money(net),'—'])
 if(!p)files[slide]=xml(d)
 else{
 let n=5+p,rid='rIdPrice'+n,target='slides/slide'+n+'.xml'
 files['ppt/'+target]=xml(d);files['ppt/slides/_rels/slide'+n+'.xml.rels']=files['ppt/slides/_rels/slide3.xml.rels']
 let id=ids[2].cloneNode(true);id.setAttribute('id',String(5000+n));id.setAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','r:id',rid);ids[3].parentNode.insertBefore(id,ids[3])
 let rel=tags(rels,'Relationship').find(x=>x.getAttribute('Target')==='slides/slide3.xml').cloneNode(true);rel.setAttribute('Id',rid);rel.setAttribute('Target',target);rels.documentElement.append(rel)
 let ov=tags(ct,'Override').find(x=>x.getAttribute('PartName')==='/'+slide).cloneNode(true);ov.setAttribute('PartName','/ppt/'+target);ct.documentElement.append(ov)
 }}
 files['ppt/presentation.xml']=xml(pres);files['ppt/_rels/presentation.xml.rels']=xml(rels);files['[Content_Types].xml']=xml(ct)
 }
 const core=parse(files['docProps/core.xml']);fill(core,'dc:creator',[issuer]);fill(core,'dc:title',[title]);fill(core,'cp:lastModifiedBy',[owner]);files['docProps/core.xml']=xml(core)
 bytes=zipSync(files)
 }
 const a=document.createElement('a');a.download=(c.name+'_'+number+'_'+({docx:'网络综合通信方案报价书',pptx:'网络方案汇报',xlsx:'报价明细'})[format]).replace(/[\\/:*?"<>|]/g,'_')+'.'+format
 a.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}

