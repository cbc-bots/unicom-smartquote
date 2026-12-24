import chatFile from '../../现场演示/01-微信询价.txt'
import emailFile from '../../现场演示/02-多地组网.eml'
import React,{useState as use} from 'react'
import {Mic,MessagesSquare,Mail,FileText,UploadCloud,X,Plus,Trash2,ChevronRight,Download,FileSpreadsheet,Presentation,CheckCircle2} from 'lucide-react'
import PostalMime from 'postal-mime'
import {read} from '../data'
import {produce,calculate} from './Office'
const types=['互联网专线','精品网','云联网'],zones=[['郑州市区','郑州县区'],['本地','省内跨域','省际'],['项目核价']]
const price=l=>l.t===2?0:((l.t?lan:rates)[l.b]?.[l.zone]||0)*12
const label=l=>types[l.t]+' '+l.b+(l.t===2?' 节点':'M')
const yuan=n=>'¥'+n.toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})
const number=s=>Number(s)||('零一二三四五六七八九十'.indexOf(s.replace('两','二'))>0?'零一二三四五六七八九十'.indexOf(s.replace('两','二')):1)
function extract(raw){
 const text=raw.normalize('NFKC').replace(/[ \t]/g,'').split(/\n报价[:：]/)[0].replace(/五百兆/g,'500M').replace(/二百兆|两百兆/g,'200M').replace(/一百兆|百兆/g,'100M').replace(/千兆/g,'1000M').replace(/二十兆/g,'20M')
 const lines=[]
 const area=text.match(/(经开区|中原区|高新区|二七区|金水区|郑东新区|管城[区]?|惠济区|市区|县区)/)?.[1]||'市区'
 let recent=''
 for(let segment of text.split(/[；;。！\n,]/)){
  const cloud=segment.match(/(\d+)(?:个|家)?(?:云节点|节点|门店|分店)/)
  if(cloud&&/云联网|上云|云端/.test(text)){lines.push({t:2,zone:0,site:'云联网',b:+cloud[1],q:1});continue}
  const matches=[...segment.matchAll(/(\d+(?:\.\d+)?)\s*(M|兆|G)(?:bps)?(?![Bb])/ig)]
  if(!matches.length){if(/精品网|分公司|组网|互联网|同城|异地|总部|分支/.test(segment))recent=segment;continue}
  for(let [i,m] of matches.entries()){
   let context=segment.slice(i?matches[i-1].index+matches[i-1][0].length:0,m.index)
   let after=segment.slice(m.index+m[0].length,matches[i+1]?.index)
   let part=context+after
   if(!/精品网|互联|同城|异地|分公司|公网|上网/.test(part))part=recent+part
   let cities=[...new Set(part.match(/许昌|漯河|新乡|安阳|洛阳|开封|商丘|信阳|南阳|濮阳|焦作|驻马店|平顶山|鹤壁|周口|三门峡|济源/g)||[])]
   let t=/互联网|上网|公网/.test(part)?0:/精品网|异地|组网|分公司|同城|机房互联|内网|分支|跨域|省际/.test(part)||cities.length?1:0
   let zone=t?(/省际|跨省/.test(part)?2:/异地|跨域|省内|跨市/.test(part)||cities.length?1:0):area==='县区'?1:0
   let q=number((part.match(/([一二两三四五六七八九十]|\d+)(?:条|路|家分公司|个分支)/)||after.match(/[×x*](\d+)/))?.[1]||'1')
   if(cities.length>1)q*=cities.length
   let site=t?(cities.length?'郑州至'+cities.join('、'):zone?zones[1][zone]:'郑州同城'):'郑州'+area
   lines.push({t,zone,site,b:Math.round(+m[1]*(m[2].toUpperCase()==='G'?1000:1)),q})
   recent=''
  }
 }
 let merged=[]
 for(let l of lines){let old=merged.find(r=>r.t===l.t&&r.b===l.b&&r.zone===l.zone)
 if(old){old.q+=l.q;if(!old.site.includes(l.site))old.site+='、'+l.site.replace('郑州至','')}else merged.push(l)}
 let duration=text.match(/(\d{1,2}|一|二|三|两)(?:个)?(年|月)(?:期|合同|服务|[。；,\n]|$)/)
 return {name:text.match(/(?:客户名称|公司名称|单位名称|客户|企业)[:：]([^,。;\n]{2,36})/)?.[1]||text.match(/[\u4e00-\u9fa5]{2,18}(?:有限公司|某公司|集团)/)?.[0]||'',who:text.match(/(?:联系人|对接人):([^,。;\n]{2,10})/)?.[1]||text.match(/[王李陈张周刘孙吴赵宋林徐方秦贾杨于丁顾冯杜高唐袁许韩](?:经理|主任|总|老师)/)?.[0]||'',months:duration?number(duration[1])*(duration[2]==='年'?12:1):12,area,lines:merged}
}
async function recognize(file,server){
 if(file.size>60000000)throw Error('文件需小于 60 MB')
 if(/\.eml$/i.test(file.name)){
 let email=await PostalMime.parse(await file.arrayBuffer())
 let text=email.text||String(email.html||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ')
 return [email.subject,text,...await Promise.all(email.attachments.filter(a=>/\.(xlsx|docx|txt)$/i.test(a.filename)).map(a=>read(new File([a.content],a.filename))))].join('\n')
 }
 let audio=/^audio/.test(file.type)||/\.(wav|mp3|m4a|ogg|aac|webm)$/i.test(file.name),img=/^image/.test(file.type)
 if(!audio&&!img)return read(file)
 if(!server)throw Error('自动转写录音或识别截图需要本地客户端。请运行 WeComDesk/Start.cmd，或在下方粘贴文字。')
 let body=file
 if(audio){
 let ctx=new AudioContext()
 try{
 let data=await ctx.decodeAudioData(await file.arrayBuffer())
 if(data.duration>1800)throw Error('录音超过 30 分钟，请分段导入。')
 let offline=new OfflineAudioContext(1,Math.ceil(data.duration*16000),16000),node=offline.createBufferSource()
 node.buffer=data;node.connect(offline.destination);node.start()
 body=Int16Array.from((await offline.startRendering()).getChannelData(0),v=>Math.round(Math.max(-1,Math.min(1,v))*32767)).buffer
 }finally{await ctx.close()}
 }
 let res=await fetch(audio?'/asr':'/ocr',{method:'POST',headers:{'X-Desk':location.hash.slice(1)},body})
 if(!res.ok)throw Error('本地识别服务不可用，请重新启动客户端。')
 let a=await res.json();if(!a.text)throw Error(a.error||'未识别到内容，请换一个文件或粘贴文字。')
 return a.text
}
const names=['来电录音','微信记录','需求邮件','询价文件']
function LineEditor({lines,update}){
function patch(i,a){update(lines.map((l,j)=>i===j?{...l,...a}:l))}
return <div className="editor">{lines.map((l,i)=><div className="edrow" key={i}><label>产品<select value={l.t} onChange={e=>patch(i,{t:+e.target.value,zone:0})}>{types.map((s,k)=><option value={k} key={k}>{s}</option>)}</select></label><label>接入范围<input value={l.site} onChange={e=>patch(i,{site:e.target.value})}/></label><label>计价区域<select value={l.zone} onChange={e=>patch(i,{zone:+e.target.value})}>{zones[l.t].map((s,k)=><option key={k} value={k}>{s}</option>)}</select></label><label>{l.t===2?'节点数':'带宽 M'}<input type="number" min={1} value={l.b||''} onChange={e=>patch(i,{b:+e.target.value})}/></label><label>数量<input type="number" min={1} value={l.q||''} onChange={e=>patch(i,{q:+e.target.value})}/></label><div><small>年费基线</small><b>{price(l)?yuan(price(l)*l.q):'待核价'}</b></div><button title="删除该项" onClick={()=>update(lines.filter((_,j)=>i!==j))}><Trash2/></button></div>)}<button className="ghost" onClick={()=>update([...lines,{site:'郑州市区',t:0,b:0,zone:0,q:1}])}><Plus/>增加产品</button></div>}
export function Importer({server,close,add,rows}){
const [mode,T]=use(1),[text,S]=use(''),[err,E]=use(''),[busy,W]=use(false),[review,R]=use(null),[file,F]=use(''),[audio,A]=use('')
const [demo,D]=use(null)
const examples=[
 {id:'chat500',mode:1,file:'01-微信询价.txt',source:chatFile,title:'微信询价',desc:'500M 专线 · 对比电信报价',icon:MessagesSquare},
 {id:'mail7',mode:2,file:'02-多地组网.eml',source:emailFile,title:'组网邮件',desc:'总部与六处分支 · 合并报价',icon:Mail}
]
const previous=demo&&rows.find(r=>r.demoId===demo.id)
function change(a){R({...review,...a})}
async function play(x){
 if(text.trim()&&!demo&&!window.confirm('使用演示案例替换当前输入？'))return
 W(true);E('')
 try{
 let raw=await recognize(new File([x.source],x.file,{type:x.mode===2?'message/rfc822':'text/plain'}),server)
 if(audio)URL.revokeObjectURL(audio)
 A('');S(raw);T(x.mode);F(x.file);D(x);R(extract(raw))
 }catch(e){E(e.message)}finally{W(false)}
}
async function load(files){
 if(!files.length)return
 D(null)
 W(true);E('')
 try{let result=[]
 for(let f of files){F(f.name);if(f.type.startsWith('audio/')){if(audio)URL.revokeObjectURL(audio);A(URL.createObjectURL(f))}
 result.push(await recognize(f,server))}
 S(v=>[v,...result].filter(Boolean).join('\n'))
 }catch(e){E(e.message)}finally{W(false)}
}
async function modelRead(){
 W(true);E('')
 try{
 const r=await fetch('/extract',{method:'POST',headers:{'X-Desk':location.hash.slice(1)},body:JSON.stringify({source:text.slice(0,10000)})})
 const result=await r.json()
 if(result.error)throw Error(result.error)
 let x=JSON.parse(result.text)
 if(!Array.isArray(x.lines)||!x.lines.length||x.lines.some(l=>!zones[l.t]?.[l.zone]))throw Error('模型未返回有效产品，建议按规则提取。')
 R({name:String(x.name||''),who:String(x.who||''),area:String(x.area||''),months:+x.months||12,model:result.model,lines:x.lines.map(l=>({site:String(l.site||''),t:+l.t,zone:+l.zone,b:+l.b||0,q:+l.q||1}))})
 }catch(e){E(e.message+' 可继续使用规则提取。')}finally{W(false)}
}
function confirm(){
 let {lines,name,who,area,months}=review
 if(!name.trim()||!who.trim()||!area.trim()||!Number.isInteger(months)||months<1||months>120||!lines.length||lines.some(l=>!l.site.trim()||!Number.isInteger(l.q)||l.q<1||!Number.isInteger(l.b)||l.b<1))return E('请补全客户、服务期（1 至 120 个月）和各项的接入范围、规格与数量。')
 let pending=lines.some(l=>!price(l)),amount=pending?0:lines.reduce((s,l)=>s+price(l)*l.q,0),l=lines[0]
 const bid=text.match(/(移动|电信|广电)\s*(?:报了|报价为?|给出)\s*[:：]?\s*([\d.]+)\s*(万?)元(?:一年|每年|\/年)/)
 const info=text.match(/上下行对称[^。\n]*/)?.[0]
 add({i:previous?.i??(1+Math.max(...rows.map(r=>r.i))),demoId:demo?.id,peer:bid?Math.round(+bid[2]*(bid[3]?10000:1)):0,provider:bid?.[1],name,who,area,months,b:l.b,t:l.t,zone:l.zone,amount,s:pending?1:0,time:'刚刚',lines,origin:names[mode],spec:lines.length===1?label(l).split(' ')[1]+' × '+l.q:lines.length+' 项配置',msg:[lines.map(r=>r.site+' '+label(r)+' × '+r.q).join('，')+'，服务期 '+months+' 个月。'+(info?info+'。':'')]})
}
return <div className="shade"><div className="card modal flow"><div className="line"><h2>{review?'核对客户需求与产品组合':'导入客户需求'}</h2><button onClick={close}><X/></button></div>
{!review?<><div className="presetBar"><b>演示导入</b>{examples.map(x=><button type="button" disabled={busy} key={x.id} onClick={()=>play(x)}><i className={'ico i'+(x.mode===1?2:1)}><x.icon/></i><span><b>{x.title}</b><small>{x.desc}</small></span><ChevronRight/></button>)}</div><div className="channels">{names.map((n,i)=>{let Icon=[Mic,MessagesSquare,Mail,FileText][i];return <button disabled={busy} className={mode===i?'pick':''} key={n} onClick={()=>{T(i);E('');if(i!==mode)D(null)}}><Icon/>{n}</button>})}</div>
<label className="drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(!busy)load(e.dataTransfer.files)}}><input hidden disabled={busy} multiple type="file" accept={['audio/*,.wav,.mp3,.m4a','.txt,.csv,.png,.jpg,.jpeg,.docx','.eml,.txt,.docx','.docx,.xlsx,.txt,.csv'][mode]} onChange={e=>{load(e.target.files);e.target.value=''}}/><UploadCloud/><b>{busy?'正在本地识别…':file||'选择文件或拖放到这里'}</b><small>{['MP3、WAV、M4A，单段不超过 30 分钟','粘贴聊天文字、截图，或上传 TXT、PNG、JPG','EML 邮件及其中的 Word、Excel 和文本附件','DOCX、XLSX、TXT、CSV'][mode]}</small></label>
{audio&&<audio controls src={audio}/>}
{!server&&mode<2&&<small>独立版可粘贴文字。录音转写和截图识别请运行 WeComDesk/Start.cmd。</small>}
<label>需求原文 · 可编辑<textarea value={text} placeholder="例如：客户：中原科技有限公司，联系人：王经理。郑州总部 100M 互联网专线 1 条，同城 20M 精品网 2 条，异地 20M 精品网 4 条，合同 12 个月。" onPaste={e=>{if(e.clipboardData.files.length){e.preventDefault();load(e.clipboardData.files)}}} onChange={e=>{S(e.target.value);D(null)}}/></label>
{server&&<button className="ghost" disabled={busy||!text.trim()} onClick={modelRead}>本地 AI 提取（需 Ollama）</button>}<button className="primary" disabled={busy||!text.trim()} onClick={()=>{E('');R(extract(text))}}>提取需求并匹配产品<ChevronRight/></button></>:<>
<div className="fields">{[['客户名称','name'],['联系人','who'],['开通区域','area'],['合同期（月）','months']].map(([n,k])=><label key={k}>{n}<input type={k==='months'?'number':'text'} value={review[k]} onChange={e=>change({[k]:k==='months'?+e.target.value:e.target.value})}/></label>)}</div><details open={!!demo} className="demoSource"><summary>{demo?'演示原文 · '+demo.file:'查看导入原文'}</summary><p style={{whiteSpace:'pre-wrap'}}>{text}</p></details>
<small>{review.model||'本地规则'}预匹配，请核对城市、带宽和数量。未命中基线的产品需另行核价。</small>
 {previous&&<small>已导入过本案例。再次确认会重置该示例的报价和状态，不重复添加客户。</small>}
<LineEditor lines={review.lines} update={lines=>change({lines})}/><div className="line"><button onClick={()=>{E('');R(null)}}>返回修改原文</button><button className="primary" onClick={confirm}>{previous?'重新演示并分析':'确认入库并分析'}</button></div></>}
{err&&<strong>{err}</strong>}</div></div>}

export function Proposal({c,initial,close,save}){
 const now=new Date(),date=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
 const raw=c.lines||[{t:c.t,b:c.b,q:1,zone:c.zone||0,site:'郑州'+c.area}]
 let base=raw.map(l=>({...l,label:label(l),tax:9,unit:price(l)}))
 let restored=c.formal?.lines
 const [lines,L]=use(()=>base.map((l,i)=>({...l,...restored?.[i],...((base.length===1&&initial&&initial!==c.quote||!c.lines&&!restored)?{unit:initial/l.q}:{})})))
 const [months,H]=use(c.months||12),[params,P]=use({number:'ZZ-'+date.replaceAll('-','')+'-'+String(c.i+1).padStart(3,'0'),issuer:'中国联通',owner:'林晓',date,days:30,description:'根据贵方的网络服务需求，我方提出以下'+[...new Set(base.map(l=>types[l.t]))].join('、')+'配置方案，供双方确认接入范围、交付条件和服务费用。',...c.formal?.params}),[err,E]=use(''),[ok,O]=use(false)
 function patch(i,a){L(lines.map((l,j)=>j===i?{...l,...a}:l));O(false)}
 const report=calculate(lines,months),invalid=lines.find(r=>!Number.isFinite(r.unit)||!r.unit||r.unit<0||Math.abs(Math.round(r.unit*100)-r.unit*100)>0.00001||r.tax<0||r.tax>100||r.tax===''||!r.site.trim()),under=lines.some(l=>l.unit<price(l)),blocked=invalid||under||!Object.values(params).every(v=>String(v).trim())||params.days<1||!Number.isInteger(+params.days)||months<1||months>120||!Number.isInteger(months)
 function exportFile(k){try{produce(k,c,params,report);E('')}catch(e){E('导出失败，请检查内容。'+e.message)}}
 return <div className="shade"><div className="card modal flow proposal"><div className="line"><h2>正式报价文件</h2><button onClick={close}><X/></button></div>
 <div><h3>{c.name} · 网络综合通信方案</h3><small>客户版　|　导出正文与报价明细，不包含竞品价格、内部基线及审批分析。</small></div>
 <div className="fields">{[['文件编号','number'],['报价单位','issuer'],['客户经理','owner'],['出具日期','date'],['有效期（天）','days']].map(([n,k])=><label key={k}>{n}<input type={k==='days'?'number':k==='date'?'date':'text'} value={params[k]} onChange={e=>{P({...params,[k]:e.target.value});O(false)}}/></label>)}<label>合同期（月）<input type="number" value={months||''} onChange={e=>{H(+e.target.value);O(false)}}/></label></div>
 <label>方案正文<textarea value={params.description} onChange={e=>{P({...params,description:e.target.value});O(false)}}/></label>
 <div className="quotegrid"><div><b>产品与数量</b><b>接入范围</b><b>含税年单价</b><b>税率 %</b><b>服务期含税小计</b></div>{report.rows.map((r,i)=><div key={i}><span>{r.label} × {r.q}</span><input aria-label="范围" value={r.site} onChange={e=>patch(i,{site:e.target.value})}/><input aria-label="年单价" type="number" step=".01" min="0" value={r.unit||''} onChange={e=>patch(i,{unit:+e.target.value})}/><input aria-label="税率" type="number" step=".1" value={r.tax} onChange={e=>patch(i,{tax:e.target.value===''?'':+e.target.value})}/><b>{yuan(r.total/100)}</b></div>)}</div>
 <div className="totals"><span>不含税 {yuan(report.net/100)}</span><span>税额 {yuan(report.vat/100)}</span><b>含税合计　{yuan(report.total/100)}</b></div>
 <small>按每项含税小计分别倒算税额，默认税率和有效期沿用工作区模板。一次性施工与设备费用另计。</small>
 {blocked?<div className="notice">{invalid?'请核实接入范围、税率及单价。缺少基线的产品须填写已核定的年单价。':under?'有产品单价低于销售基线，审批前不可导出正式文件。':'请补全文件信息并核对服务期。'}</div>:<label className="confirm"><input type="checkbox" checked={ok} onChange={e=>O(e.target.checked)}/>已核对可售产品、授权价格、税率和商务条款</label>}
 <div className="downloads">{['docx','pptx','xlsx'].map((k,i)=>{let Icon=[FileText,Presentation,FileSpreadsheet][i];return <button key={k} disabled={!!blocked||!ok} className="ghost" onClick={()=>exportFile(k)}><Icon/>{['Word 报价书','PPT 方案汇报','Excel 明细表'][i]}<Download/></button>})}</div>
 <button className="primary" disabled={!!blocked||!ok} onClick={()=>save({s:c.s===3?3:2,quote:lines.reduce((s,l)=>s+Math.round(l.unit*100)*l.q,0)/100,months,formal:{params,lines}})}>保存至报价记录</button>{err&&<strong>{err}</strong>}</div></div>
}
