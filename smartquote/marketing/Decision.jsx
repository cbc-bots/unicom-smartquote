import React,{useState as use} from 'react'
import {ChevronLeft,ChevronRight,ChevronDown,Building2,FileText,Sparkles,Plus,Check,Search,ArrowUpRight,SlidersHorizontal,X,RefreshCw,UsersRound,MessageSquareText,PenLine,Calculator,ChartNoAxesCombined,ShieldCheck} from 'lucide-react'
const fmt=v=>v.toLocaleString('zh-CN',{maximumFractionDigits:2}),cash=v=>v?'¥'+fmt(v):'待核价',year=r=>r.sum*12/r.months/r.count
const types=['互联网专线','精品网','云联网']
const op=r=>['联通','移动','电信','广电'].find(k=>r.op.includes(k)),service=r=>r.service|| (r.kind?(r.speed.includes('裸光纤')?'裸光纤':'数据专线'):'互联网专线')
function speed(r){return [...new Set(r.speed.match(/\d+M/g)||['不适用'])]}
function metric(r){return r.count>1?(speed(r).length>1?'混合均价':'批量均价'):r.kind?'其他产品':(r.speed==='200M'&&op(r)==='移动'||parseInt(r.speed)>=2000)?'含附加条件':'同档参考'}
const vals=r=>[service(r),op(r),speed(r),r.category?'无固定期限':r.months+' 个月',r.category?'定价条目':r.count>1?'批量采购':'单条 / 单项']
const groups=['业务类型','运营商','带宽规格','合同期限','采购规模']
function Source({r}){return /^https?:/.test(r.url)?<a href={r.url} rel="noopener noreferrer" target="_blank">采购来源<ArrowUpRight size={14}/></a>:null}
function CompareRow({r,monthly,base}){
const fee=year(r)/(monthly?12:1)
return <details className="sample"><summary><div><b>{r.op}</b><small>{metric(r)}</small></div><div><b>{r.name}</b><small>{r.speed}　·　{r.months} 个月　·　{r.count} 条 / 项</small></div><div><strong>{cash(fee)}</strong><small>{base&&metric(r)==='同档参考'?year(r)===base?'与基线持平':(year(r)>base?'高于':'低于')+'基线 '+fmt(Math.abs(year(r)-base)/(monthly?12:1))+' 元':(monthly?'月':'年')+'均 / 条'}</small></div><ChevronDown size={16}/></summary>
<div className="source"><b>合同折算</b>　{cash(r.sum)} ÷ {r.months} 个月 ÷ {r.count} 条 / 项{!monthly&&' × 12'} ≈ {cash(fee)}<p>{r.memo}</p><Source r={r}/></div></details>}
const all=[...samples,...tariffs]
const category=r=>r.category||'采购项目'
const cost=(r,month)=>!r.category?year(r)/(month?12:1):month?r.fee:r.annual??r.fee*12
function Tariff({r,month}){
 const value=cost(r,month),period=month?'月':'年',scope=r.category==='公开目录'||r.category==='平台套餐'?'全国参考':'郑州'
 return <details className="sample tariff"><summary><div><b>{r.op}</b><small>{scope}</small></div><div><b>{r.name}</b><small><span className="rateType">{r.category}</span>{r.service}　·　{r.speed}</small></div>
 <div><strong>¥{fmt(value)}{r.max?'–'+fmt(r.max*(month?1:12)):''}{r.from?' 起':''}</strong><small>{r.unit?'每'+r.unit+' / ':''}{month?'月费':r.annual?'包年促销':'年费折算'}</small></div><ChevronDown size={16}/></summary>
 <div className="source"><b>计费口径</b>　月费 ¥{fmt(r.fee)}{r.max?'–'+fmt(r.max):''}{r.from?' 起':''}　{r.annual?'包年促销价':'按 12 个月折算'} ¥{fmt(cost(r,false))}{r.max?'–'+fmt(r.max*12):''}{r.from?' 起':''}<p>{r.memo}</p><small>{r.source}　</small>{/^https?:/.test(r.url)&&<a href={r.url} target="_blank" rel="noreferrer">原始来源 ↗</a>}</div></details>
}
export function Market({q,setQ}){
const [kind,K]=use('全部'),[limit,show]=use(30)
const cats=['全部',...new Set(all.map(category))]

const [choices,C]=use({}),[min,L]=use(''),[max,H]=use(''),[order,O]=use(0),[month,U]=use(false)
let price=r=>cost(r,month)
const hits=all.filter(r=>Object.entries(choices).every(([k,a])=>!a.length||a.some(v=>[vals(r)[k]].flat().includes(v)))&&(!min||(r.max?r.max*(month?1:12):price(r))>=+min)&&(!max||price(r)<=+max)&&q.trim().toLowerCase().split(/\s+/).every(s=>{
 if(/^\d+[mg]$/i.test(s))return speed(r).includes(parseInt(s)*(s.endsWith('g')?1000:1)+'M')
 if(['联通','移动','电信','广电'].includes(s))return op(r)===s
 return [r.op,r.name,r.memo,r.speed,service(r),category(r),r.fee].join(' ').toLowerCase().includes(s)
}))
let results=hits.filter(r=>kind==='全部'||category(r)===kind)
if(order)results.sort((a,b)=>order===3?(b.months||0)-(a.months||0):(price(a)-price(b))*(order===1?1:-1))
function toggle(i,v){let arr=choices[i]||[];C({...choices,[i]:!v?[]:arr.includes(v)?arr.filter(x=>x!==v):arr.concat(v)})}
function reset(){K('全部');show(30);C({});L('');H('');setQ('');O(0)}
return <><div className="card filters"><div className="line"><h2>竞品参考</h2><small>{samples.length} 条郑州采购记录 · {tariffs.length} 条定价参考</small><label className="search"><Search/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="搜索项目、运营商或关键词，可用空格组合"/>{q&&<button onClick={()=>setQ('')}><X/></button>}</label></div>
<div className="categoryBar">{cats.map(k=><button key={k} className={kind===k?'chosen':''} onClick={()=>{K(k);show(30)}}>{k} <b>{k==='全部'?hits.length:hits.filter(x=>category(x)===k).length}</b></button>)}</div>
{groups.map((name,i)=>{let options=[...new Set(all.flatMap(r=>vals(r)[i]))];if([2,3].includes(i))options.sort((a,b)=>(parseInt(a)||99999)-(parseInt(b)||99999))
return <div className="facet" key={name}><b>{name}</b><button className={!choices[i]?.length?'chosen':''} onClick={()=>toggle(i)}>不限</button><div>{options.map(v=><label key={v}><input type="checkbox" checked={!!choices[i]?.includes(v)} onChange={()=>toggle(i,v)}/>{v}</label>)}</div></div>})}
<div className="facet"><b>参考{month?'月':'年'}费</b><button onClick={()=>{L('');H('')}} className={!min&&!max?'chosen':''}>不限</button><div>{(month?[[0,5000],[5000,10000],[10000,20000],[20000,'']]:[[0,50000],[50000,100000],[100000,200000],[200000,'']]).map(([a,b])=><button key={a} className={min===String(a)&&max===String(b)?'chosen':''} onClick={()=>{L(String(a));H(String(b))}}>{fmt(a)}{b?' – '+fmt(b):' 以上'}</button>)}<label className="bounds"><input type="number" min="0" placeholder="最低" value={min} onChange={e=>L(e.target.value)}/>至<input type="number" min="0" placeholder="最高" value={max} onChange={e=>H(e.target.value)}/>元</label></div></div>
<div className="applied"><small>已选条件</small>{kind!=='全部'&&<button onClick={()=>K('全部')}>{kind}<X/></button>}{Object.entries(choices).map(([k,a])=>a.map(v=><button key={v} onClick={()=>toggle(k,v)}>{v}<X size={13}/></button>))}{q&&<button onClick={()=>setQ('')}>{q}<X/></button>}{(min||max)&&<button onClick={()=>{L('');H('')}}>{min||0} – {max||'不限'} 元<X/></button>}<button className="clear" onClick={reset}><RefreshCw/>清空条件</button></div></div>
<div className="card result"><div className="line"><h2>匹配结果 <strong>{results.length}</strong></h2><Period monthly={month} change={v=>{if(v!==month){U(v);L('');H('')}}}/><select value={order} onChange={e=>O(+e.target.value)}>{['默认排序','价格从低到高','价格从高到低','合同期从长到短'].map((v,i)=><option value={i} key={v}>{v}</option>)}</select></div>
{results.slice(0,limit).map(r=>r.category?<Tariff key={'t'+tariffs.indexOf(r)} r={r} month={month}/>:<CompareRow key={samples.indexOf(r)} r={r} monthly={month}/>)}{limit<results.length&&<button className="ghost morePrices" onClick={()=>show(limit+30)}>继续显示 · 还有 {results.length-limit} 条</button>}{!results.length&&<p className="empty">{min&&max&&+min>+max?'最低金额不能高于最高金额':'未找到符合全部条件的项目'}　<button onClick={reset}>重置筛选</button></p>}</div></>}
function Period({monthly,change}){return <div className="seg">{['年费','月费'].map((v,i)=><button key={v} className={!!i===monthly?'active':''} onClick={()=>change(!!i)}>{v}</button>)}</div>}
export function Decision({c,price,status,go,M,arr}){
const [monthly,U]=use(false),[extra,E]=use(''),[loading,W]=use(false)
const multi=c.lines?.length>1||c.lines?.[0]?.q>1,base=multi?c.amount:c.t===2?0:c.amount,fee=n=>cash(n/(monthly?12:1)),peer=c.peer,rival=c.provider||(c.i===0?'电信':'移动'),direct=arr.filter(r=>metric(r)==='同档参考'),prices=direct.map(year),low=Math.min(...prices),high=Math.max(...prices),unit=monthly?'月':'年',delta=price-peer,under=base&&price<base
const diff=(a,b)=>a===b?'持平':(a>b?'高':'低')+' '+fmt(Math.abs(a-b)/(monthly?12:1))+' 元'
let bars=[...(price&&price!==base?[['当前试算',price,'#853d89']]:[]),['联通基线',base,'#eb4554'],[rival+'反馈价',peer,'#f6a446'],...arr.filter(r=>!r.kind).map(r=>[op(r)+' · '+r.months+'个月',year(r),'#517fdc'])].filter(v=>v[1])
let request=[c.msg[0],c.msg[2],...(c.msg[3]&&/今天|下午|周|月|报价|开通|带宽/.test(c.msg[3])?[c.msg[3]]:[]),...c.msg.slice(4)].filter(Boolean).join(' ')
let zone=c.t===1?['本地','省内跨域','省际'][c.zone||0]:c.zone?'县区':'市区';let annual=base?fmt(base/12)+' 元/月 × 12 个月':'本地资费待核实'
let insights=[
['竞争判断',peer?`${rival}反馈价比当前方案${diff(peer,price)}。`+(peer<low&&direct.length?`该反馈价比同档历史最低价还低 ${fmt((low-peer)/(monthly?12:1))} 元，需核实是否捆绑其他服务。`:'先取得书面报价，核实服务边界。'):direct.length?`同档友商有 ${direct.length} 笔历史项目，最低${unit}费为 ${fee(low)}，与当前报价相比${diff(low,price)}。`:arr.length?'现有案例包含其他服务、批量采购或不同产品，只能作为谈判背景。':'缺少同条件的友商成交记录，暂不估算市场区间。'],
['报价策略',multi?'请在正式报价文件中逐项核实接入范围、数量和单价。各线路分别比价，避免将单条价格用于整单。':!base?'收齐节点数、云资源区域和各点带宽后，申请河南本地核价。':under?`当前试算低于基线 ${fee(base-price)}，须完成非标审批。`:`建议首报 ${fee(base)}/${unit}。`+(peer&&peer<base?`若按反馈价跟进，需申请 ${((base-peer)/base*100).toFixed(1)}% 的基线下浮。`:'优先确认服务条件，再决定议价空间。')],
['下一步',c.t===2?'向客户索取门店清单与云节点位置，分开核算接入和云端费用。':c.t===1?'确认两端地址、保护等级和物理路由。双路由或跨区域需重新核价。':c.b===200?'移动项目含云安装，且合同期三年。请对方提供一年期纯线路价格。':'逐项确认上下行带宽、固定 IP、一次性施工费及故障响应承诺。']]
async function ai(){W(true);try{let a=await fetch('/analysis',{method:'POST',headers:{'X-Desk':location.hash.slice(1)},body:JSON.stringify({需求原文:request,资费测算:annual+' 当前年费 '+price+' 反馈年费 '+(peer||'未提供'),市场记录:arr.map(r=>r.name+'年均'+year(r)).join('；')})});E((await a.json()).text||'本地模型暂不可用，请检查连接。')}catch{E('未连接本地模型。')}finally{W(false)}}
return <><div className="line breadcrumb"><button onClick={()=>go(1)}><ChevronLeft/>跟进客户</button> / 报价分析</div>
<div className="card profile summary"><div className="line"><i className="ico i0"><Building2/></i><div><h2>{c.name} {status(c)}</h2><p>{c.who}　 |　郑州{c.area}　 |　{multi?'综合配置':types[c.t]} · {c.spec}</p></div><button className="link" onClick={()=>M('跟进状态')}>更新状态 <ChevronDown/></button><button className="ghost" onClick={()=>M('补充客户反馈')}><Plus/>补充反馈</button></div><div className="needline"><b>客户诉求</b>{request}</div></div>
<div className="dual"><div className="card estimate"><div className="line"><h2><Calculator/> 报价测算</h2><button className="link" onClick={()=>M('价格依据')}>资费依据 <ChevronRight/></button></div>
<div className="headline"><div><small>{price!==(c.quote||c.amount)?'调整后试算':c.s>1?'当前报价':'建议首报价'}</small><h1>{cash(price)} <small>元 / 年</small></h1></div><span className={'status '+(!base||under?'s0':'s3')}>{!base?'待核价':under?'低于基线 · 需审批':price===base?'符合销售基线':'高于销售基线'}</span></div>
<div className="gridcost">{[['产品配置',multi?c.spec:(c.t===2?'':zone)+types[c.t]+' · '+c.spec],['计费依据',annual],['折合月费',cash(price/12)],['年费与基线差额',base?(price>base?'+':'')+fmt(price-base)+' 元':'—']].map(([a,b])=><div key={a}><small>{a}</small><b>{b}</b></div>)}</div>
{under?<p className="notice">低于销售基线 {fmt(base-price)} 元 / 年，需审批。</p>:<small>{!base?'河南云联网报价需产品主审确认。':'按已确认的线路数量测算，施工费与额外服务另行核定。'}</small>}
<div className="quote"><button className="ghost" onClick={()=>M(multi?'报价方案':'调整报价')}><SlidersHorizontal/>{multi?'逐项调价':'调整报价'}</button><button className="primary" onClick={()=>M('报价方案')}><FileText/>正式报价文件</button></div></div>
<div className="card rivals"><div className="line"><h2><ChartNoAxesCombined/> 友商比价</h2><Period monthly={monthly} change={U}/></div><div className="pairprice"><div><small>客户反馈{peer?rival:''}{unit}费 · 待核实</small><b>{peer?fee(peer):'未提供'}</b></div><div><small>同档历史{unit}费{direct.length>1?'区间':''}</small><b>{direct.length?fee(low)+(high!==low?' – '+fee(high):''):'暂无可比样本'}</b></div></div>
<div className="plot">{bars.map(([s,n,color],i)=><div key={i}><small>{s}</small><div><i style={{background:color,width:n/Math.max(...bars.map(z=>z[1]))*100+'%'}}/></div><b>{fee(n)}</b></div>)}</div>
<p className="caption">{peer?`当前报价比反馈价${diff(price,peer)} / ${unit}。`:''}{direct.length?'历史成交仅作参考，需核对合同期限。':arr.length?'附加服务或产品不同，不纳入区间。':'暂无同档友商成交记录。'}</p></div></div>
<div className="card thinking"><div className="line"><h2><Sparkles/> AI 解读与行动建议</h2><small>{'规则演示'} · 按{unit}费分析</small>{location.protocol.startsWith('http')&&location.hash&&<button onClick={ai} disabled={loading}>{loading?'分析中…':'本地模型解读'}</button>}</div><div>{insights.map(([title,text])=><div key={title}><b>{title}</b><p>{text}</p></div>)}</div>{extra&&<p>{extra}</p>}</div>
<div className="card result"><div className="line"><h2>友商项目明细　<small>{arr.length} 笔</small></h2><button className="link" onClick={()=>go(2,-1,-1,multi||c.t===2?'':c.spec)}>查看更多样本 <ChevronRight/></button></div>{arr.map(r=><CompareRow key={samples.indexOf(r)} r={r} monthly={monthly} base={base}/>)}{!arr.length&&<p>暂无相应记录，可在竞品库扩大搜索条件。</p>}</div></>}

export function Intake({rows,close,add,startImport}){
let [mode,S]=use(0),[error,E]=use(''),[t,T]=use(0),[area,A]=use(0)
function submit(e){e.preventDefault();let v=Object.fromEntries(new FormData(e.target));
let b=+v.b,amount=t===2?0:(t===0?rates:lan)[b]?.[area]*12
if(t!==2&&!amount)return E('未收录该规格，请选择已收录的带宽。')
add({name:v.name.trim(),who:v.who.trim(),area:v.area.trim(),zone:area,i:Math.max(...rows.map(x=>x.i))+1,b,t,s:t===2?1:0,amount,msg:[v.m.trim()],spec:t===2?b+' 个节点':b+'M',time:'刚刚'})}
return <div className="shade"><form className="card modal intake" onSubmit={submit}><div className="line"><h2>{mode?'手动录入':'添加客户'}</h2><button type="button" onClick={close}><X/></button></div>
{mode===0&&<><p>选择客户来源，确认业务需求后加入跟进列表。</p>
<button className="choice" type="button" onClick={startImport}><i className="ico i2"><FileText/></i><div><h3>导入客户需求</h3><small>含两个演示案例，也可上传录音、微信记录、邮件或询价文件</small></div><ChevronRight/></button>
<button className="choice" type="button" onClick={()=>S(3)}><i className="ico i0"><PenLine/></i><div><h3>手动录入</h3><small>填写客户信息、业务规格与诉求</small></div><ChevronRight/></button>
</>}
{mode===3&&<><div className="fields"><label>客户名称<input name="name" required pattern=".*\S.*"/></label><label>联系人<input name="who" required pattern=".*\S.*"/></label><label>郑州开通区域<input name="area" required defaultValue={'市区'}/></label><label>业务类型<select value={t} onChange={e=>{T(+e.target.value);A(0)}}>{types.map((s,i)=><option key={i} value={i}>{s}</option>)}</select></label>
<label key={t}>{t===2?'云联网节点数':'带宽规格'}{t===2?<input type="number" min="1" name="b" required defaultValue={''}/>:<select name="b" required defaultValue={''}><option value="">请选择带宽</option>{Object.keys(t?lan:rates).map(b=><option value={b} key={b}>{b}M</option>)}</select>}</label>{t!==2&&<label>计费区域<select value={area} onChange={e=>A(+e.target.value)}>{(t?['本地','省内跨域','省际']:['郑州市区','郑州县区']).map((s,i)=><option value={i} key={s}>{s}</option>)}</select></label>}</div>
<label>客户诉求<textarea name="m" required/></label><small>录入后保存在当前浏览器。请确认产品与计费区域。</small><button className="primary">入库并查看报价</button></>}
{error&&<strong>{error}</strong>}{mode>0&&<button type="button" onClick={()=>{E('');S(0)}}><ChevronLeft/>返回</button>}</form></div>}




