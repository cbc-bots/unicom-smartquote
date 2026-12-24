import CityPrices from './CityPrices'
import {Proposal,Importer} from './Workflow'
import {Decision,Market,Intake} from './Decision'
import React,{useState as use} from 'react'
import {createRoot} from 'react-dom/client'
import {ChevronRight,ChevronLeft,ArrowUpRight,Sparkles,Clock3,Bell,Plus,Search,FileText,Globe2,Network,Cloud,MessageSquareText,Building2,ChartNoAxesCombined,Check,MapPin,ArrowRight,X,Send,History,BookOpen,RefreshCw,Radio,ShieldCheck,Factory,Landmark,ShoppingBag,GraduationCap,Hospital,Boxes,Phone,CheckCircle2} from 'lucide-react'
import logo from './logo.svg'
function Skyline(){return <svg className="city" viewBox="0 0 780 180" aria-hidden>
<defs>{[['L','#fbd6d7','#fffafa'],['R','#ee9fa6','#ffe2e2'],['C','#ed757d','#f7b6af']].map(([id,a,b])=><linearGradient key={id} id={id} x2=".25" y2="1"><stop stopColor={a}/><stop offset="1" stopColor={b}/></linearGradient>)}</defs>
{Array.from({length:44},(_,i)=><g key={i} transform={`translate(${68+i*15} 155)`} opacity={i<5||i>38?.25:.55}><rect y={-20-i*13%60} width="14" height="100" fill="#ffd6d9"/></g>)}
{Array.from({length:11},(_,i)=><path key={i} d={`M0 ${110+i*5}Q180 ${194-i*3} 400 ${125+i*4} T780 ${92+i*5}`} stroke="#f7a9af" strokeOpacity=".52" fill="none"/>)}
{[[90,32,54],[143,61,38],[184,42,70],[254,85,46],[302,58,33],[341,39,40],[466,55,42],[518,94,42],[564,64,51],[617,53,27],[650,35,57]].map(([x,h,w],i)=><g key={x} transform={`translate(${x} ${150-h})`} opacity=".78"><rect height={h} width={w} fill="url(#L)"/><path d={`M0 0l${w*.3} -7L${w} 0 M0 0l${w*.3} -7v${h}l${-w*.3} 7Z`} fill="url(#R)"/>{Array.from({length:Math.floor(h/5)},(_,k)=><path key={k} stroke="#fff" strokeWidth="1.6" d={`M0 ${k*5}h${w}`}/>)}</g>)}
<g transform="translate(404 11)"><path fill="url(#C)" d="M-24 14Q-51 57 -33 137H33Q51 57 24 14Z"/><path fill="url(#L)" d="M-20 14Q-42 61 -22 137H12Q18 60 9 14Z"/><ellipse cy="14" rx="24" ry="5" fill="#f49894" stroke="white"/>{Array.from({length:30},(_,i)=>{let w=26+Math.sin(i*.09)*12;return <path key={i} d={`M-${w} ${16+i*4}q${w} 12 ${2*w} 0`} stroke="white" fill="none" opacity=".9" strokeWidth="1.7"/>})}</g>
<path d="M280 151Q331 113 397 133L473 120L435 151Z" fill="#f1999d" stroke="white" strokeWidth="3"/>
{[0,1].map(i=><path key={i} d={i?'M114 118Q231 -34 405 120Q565 -7 693 133':'M196 118Q300 14 404 117Q522 -39 626 90'} stroke="#ec6876" strokeDasharray="4 4" fill="none"/>)}
{[[114,118],[238,46],[335,72],[404,117],[515,47],[626,90],[693,133]].map(([x,y])=><g transform={`translate(${x} ${y})`} key={x}><circle r="10" fill="#f14d56" opacity=".13"/><circle r="5" fill="#e72d41" stroke="white" strokeWidth="2"/></g>)}
{Array.from({length:9},(_,i)=><path key={i} d={`M0 ${128+i*5}Q200 ${85+i*7} 361 ${146+i*3}T780 ${91+i*7}`} stroke={i===4?'#f48a8e':'white'} opacity=".95" strokeWidth="2" fill="none"/>)}</svg>}
const types=['互联网专线','精品网','云联网'],states=['待报价','待确认','已报价','已签约'],orgs=[Factory,Building2,ShoppingBag,Hospital,GraduationCap,Landmark,Boxes],fmt=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:2}),cash=n=>n?'¥'+fmt(n):'待核价'
const names='中原精工制造集团 郑州云启科技有限公司 豫联商贸连锁 郑州康禾医院 河南远航教育集团 恒通金融服务中心 郑东智谷产业园 华通冷链物流 河南星海信息技术 郑州瑞达新材料 金水博雅学校 郑州百川供应链 豫商新零售集团 河南明德医疗器械 华辰建筑设计院 郑州科创电子 郑州汇诚数据中心 河南嘉禾食品集团 中原信达咨询 郑州云杉酒店管理 豫东汽车零部件厂 郑州新程智能装备 河南新景物业 郑州澄明生物科技'.split(' ')
const contact='王李陈张周刘孙吴赵宋林徐方秦贾杨于丁顾冯杜高唐袁'
const bank=names.map((name,i)=>{
let t=[0,1,2,0,0,1,0,1,0,2,0,0,2,1,0,0,1,0,0,2,1,0,2,0][i],s=[0,0,1,0,2,1,0,2,3,1,0,2,1,0,3,2,2,0,2,1,3,3,2,2][i],b=t===0?[500,100,800,200,100,300,500][i%7]:t===1?[50,20,100,10][i%4]:[8,12,16,24,30][i%5],area=['经开区','高新区','金水区','中原区','郑东新区','二七区'][i%6],who=contact[i]+['经理','主任','总','老师'][i%4],spec=t===2?b+' 个节点':b+'M',amount=t===2?(s===2?86400:0):(t===0?rates[b][0]:lan[b][0])*12
let msg=t===0?['我们在'+area+'的办公区要办一条 '+b+'M 互联网专线，先签一年。','收到，对公网 IP 和开通时间有要求吗？','需要 4 个固定 IP，最好月底能开通。',s===2?'报价单收到了，我跟财务再核一下。':s===3?'合同已签，请安排开通。':'麻烦给一份年费测算报价。']:t===1?['总部和同城机房准备做一条 '+b+'M 精品网。','主备线路是否都需要？',s===1?'还得问一下技术部，请先看单路。':'单路就行，帮忙确认故障恢复时间。',s===3?'合同已经确认。':'我们希望下周能确定。']:['我们准备将 '+b+' 家门店接入云端库存系统。','各店的带宽需求和上云区域定了吗？','门店在省内，带宽明细我整理一下。',s===2?'初步报价收到了。':'移动也在做方案，先给个接入建议吧。']
if(!i)msg[3]='电信给我们报了 13.8 万一年，你们今天能出个方案吗？'
if(i===1)msg[3]='要保证生产系统不断线，下午三点前能报个价吗？'
if(i===3)msg[3]='移动的备用线每年 6 万，能帮忙比较一下吗？'
let time=['10:26','10:12','09:48','09:21','09:05','08:50'][i]||'12/'+(22-Math.floor((i-6)/2))
return {name,i,t,s,b,who,spec,area,msg,amount,time,peer:i===0?138000:i===3?60000:0}
})
if(location.protocol.startsWith('http')&&location.hash)setInterval(()=>fetch('/alive',{method:'POST',headers:{'X-Desk':location.hash.slice(1)}}).catch(()=>{}),30000)
const tabs=['营销展台','跟进客户','竞品参考','报价记录'],colors=['#e62740','#3878e7','#16b396','#f3952e'],storage='zz-unicom-v5'
function App(){
const [rows,setRows]=use(()=>{try{return JSON.parse(localStorage.getItem(storage))||bank}catch{return bank}}),[page,P]=use(0),[idx,K]=use(0),[modal,M]=use(''),[query,Q]=use(''),[filter,F]=use(-1),[type,T]=use(-1),[price,B]=use(0),[range,R]=use(0),[focus,Z]=use(0)
const c=rows.find(x=>x.i===idx)||rows[0],server=location.protocol.startsWith('http')&&!!location.hash
function save(a){setRows(a);try{localStorage.setItem(storage,JSON.stringify(a.filter(x=>!x.real)))}catch{}}
function patch(data){save(rows.map(x=>x.i===idx?{...x,...data}:x))}
function go(n,f=-1,t=-1,q=''){P(n);F(f);T(t);Q(q);M('');scrollTo(0,0)}
function detail(x){K(x.i);B(x.quote||x.amount);go(4)}
let pool=range?rows.filter(x=>x.i<18||x.i>=24):rows,by=i=>pool.filter(x=>x.s===i)
function status(x){return <span className={'status s'+x.s}>{states[x.s]}</span>}
function list(data,home=false){return <div className="table" key={home?"recent":JSON.stringify([filter,type,query])}><div className="tr th"><span>客户名称</span><span>需求业务</span><span>跟进状态</span><span>最近沟通</span><span/></div>{data.map(x=>{const G=orgs[x.i%7];return <button key={x.i} className="tr" onClick={()=>detail(x)}><b><i className={'ico i'+x.i%5}><G size={18}/></i><span>{x.name}</span></b><span>{x.lines?.length>1?'综合组网':types[x.t]} <small>{x.spec}</small></span>{status(x)}<time>{x.time}</time><ChevronRight size={16}/></button>})}{!data.length&&<p className="empty">暂无符合条件的客户</p>}</div>}
function home(){
let due=pool.filter(x=>x.s<2),urgent=pool.filter(x=>x.peer&&x.s<2),recent=focus?due:pool
return <><div className="welcome"><Skyline/><div><h1>上午好，林晓</h1><p>今天有 <strong>{due.length}</strong> 位客户待跟进，<strong>{urgent.length}</strong> 位反馈了友商报价</p></div><div className="createActions"><button className="ghost" onClick={()=>M('导入需求')}><FileText/>导入需求</button><button className="primary" onClick={()=>M('添加客户')}><Plus/>添加客户</button></div></div>
<div className="columns"><div className="card"><div className="line"><h2>客户跟进</h2><div className="seg">{['最近沟通','待跟进'].map((s,i)=><button key={i} className={focus===i?'active':''} onClick={()=>Z(i)}>{s}</button>)}</div><button className="link" onClick={()=>go(1)}>全部客户 <ChevronRight/></button></div>{list(recent.slice(0,6),true)}</div>
<CityPrices go={go}/></div></>}
const refs=x=>x.lines?.length>1||x.lines?.[0]?.q>1?[]:samples.filter(r=>!r.op.includes('联通')&&((x.t===0&&r.kind===0&&parseInt(r.speed)===x.b)||(x.t===1&&r.kind===1&&new RegExp('(^|[^0-9])'+x.b+'M').test(r.speed))))
function ref(r,i){return <div className="ref" key={i}><div><b>{r.op}　{r.speed}</b><p>{r.name}</p><small>{r.months} 个月 · 合同总额 {cash(r.sum)}　{r.memo}</small></div><div><b>{cash(r.sum*12/r.months/r.count)}</b><small>年均 / 条</small>{/^https?:/.test(r.url)&&<a target="_blank" rel="noreferrer" href={r.url}>采购来源 ↗</a>}</div></div>}
function customers(){
let result=pool.filter(x=>(page!==3||x.s>1)&&(filter<0||filter===x.s)&&(type<0||type===x.t)&&[x.name,x.who,types[x.t],x.spec].join('').toLowerCase().includes(query.toLowerCase()))
return <div className="card"><div className="line"><h2>{tabs[page]}　<small>{result.length} 条</small></h2><label className="search"><Search/><input placeholder="搜索客户、联系人、带宽" value={query} onChange={e=>Q(e.target.value)}/></label><div className="createActions"><button className="ghost" onClick={()=>M('导入需求')}><FileText/>导入需求</button><button className="primary" onClick={()=>M('添加客户')}><Plus/>添加客户</button></div></div>
<div className="line"><div className="seg">{['全部',...states].map((s,i)=>page===3&&[1,2].includes(i)?null:<button key={s} onClick={()=>F(i-1)} className={filter===i-1?'active':''}>{s}</button>)}</div><select value={type} onChange={e=>T(+e.target.value)}><option value="-1">全部业务</option>{types.map((s,i)=><option value={i} key={i}>{s}</option>)}</select></div>
{page===1?list(result):result.length?result.map(x=><button className="quick" key={x.i} onClick={()=>detail(x)}><FileText/><div><b>{x.name}</b><p>{types[x.t]} · {x.spec}　{x.t===2?'模拟协议价':'年费测算'}</p></div>{status(x)}<b>{cash(x.quote||x.amount)}</b><ChevronRight/></button>):<p className="empty">未找到对应报价</p>}</div>}
function market(){return <Market q={query} setQ={Q}/>}
function details(){return <Decision key={c.i+'-'+price+'-'+c.peer+'-'+c.msg.length} {...{c,price,status,go,M}} arr={refs(c)}/>}
function submit(e){e.preventDefault();let v=Object.fromEntries(new FormData(e.target))
if(modal==='补充客户反馈'){patch({msg:[...c.msg,...Array(Math.max(0,4-c.msg.length)).fill(''),v.m],time:'刚刚',...(v.peer?{peer:+v.peer,provider:v.provider}:{})})}
if(modal==='调整报价')B(+v.price)
if(modal==='跟进状态')patch({s:+v.s,quote:price,...(price!==c.quote?{formal:null}:{})})

M('')}
function dialog(){
if(modal==='导入需求')return <Importer server={server} rows={rows} close={()=>M('')} add={x=>{save([x,...rows.filter(r=>r.i!==x.i)]);detail(x)}}/>
if(modal==='报价方案')return <Proposal c={c} initial={price} close={()=>M('')} save={a=>{patch(a);go(3)}}/>

if(modal==='添加客户')return <Intake startImport={()=>M('导入需求')} rows={rows} close={()=>M('')} add={x=>{save([x,...rows.filter(r=>r.i!==x.i)]);detail(x)}}/>
let hold=!price||price<c.amount&&c.t!==2
return <div className="shade" onMouseDown={e=>{if(e.target===e.currentTarget)M('')}}><form className="card modal" onSubmit={submit}><div className="line"><h2>{modal}</h2><button type="button" onClick={()=>M('')}><X/></button></div>
{modal==='补充客户反馈'&&<label>反馈内容<textarea name="m" required/></label>}
{modal==='补充客户反馈'&&c.t!==2&&<><label>反馈运营商<select name="provider" defaultValue={c.provider||(c.i===0?'电信':'移动')}><option>电信</option><option>移动</option></select></label><label>同规格友商年费（选填）<input name="peer" type="number" min="1"/></label></>}
{modal==='调整报价'&&<label>年费（元）<input name="price" type="number" defaultValue={price} min="1" required/></label>}
{modal==='跟进状态'&&<select name="s" defaultValue={c.s}>{states.map((s,i)=><option disabled={hold&&i>1} value={i} key={s}>{s}</option>)}</select>}
{modal==='价格依据'&&<><p>{c.lines?c.lines.map(l=><span key={l.site+l.b+l.zone} style={{display:'block'}}>{l.site} · {types[l.t]} {l.b}{l.t===2?' 节点':'M'} × {l.q}　{l.t===2?'待核价':cash((l.t?lan:rates)[l.b]?.[l.zone]*12*l.q)+'/年'}</span>):c.t===2?'河南云联网本地资费未收录，已有报价为演示协议价。':`《需求案例》${c.t?['本地精品网','省内跨域精品网','省际精品网'][c.zone||0]:c.zone?'郑州县区互联网专线':'郑州市区互联网专线'}月基线 ${fmt(c.amount/12)} 元 × 12 个月。`}</p>{refs(c).map(ref)}</>}
{modal==='演示数据'&&<><p>点击「导入需求」，选择微信询价或多地组网邮件。首次确认会新增示例客户，再次确认会重置该示例的报价和状态。手动录入的客户不受影响。</p><button type="button" className="ghost" onClick={()=>{if(confirm('恢复初始演示客户和报价记录？')){save(bank);go(0)}}}>恢复演示数据</button></>}
{modal==='跟进提醒'&&pool.filter(x=>x.s<2).map(x=><button className="quick" key={x.i} type="button" onClick={()=>detail(x)}>{x.name}{status(x)}</button>)}
<button className="primary" type="submit" >确定</button></form></div>}
return <><header><div className="wrap top"><button className="brand" onClick={()=>go(0)}><span className="symbol"><img src={logo}/></span><span className="brandText">中国联通<small>China unicom</small></span><b>联通智报</b></button><nav>{tabs.map((t,i)=><button className={(page===4?1:page)===i?'sel':''} key={t} onClick={()=>go(i)}>{t}</button>)}</nav><div className="tools"><button aria-label="跟进提醒" className="bell" onClick={()=>M('跟进提醒')}><Bell size={20}/>{by(0).length>0&&<i/>}</button><button className="user" onClick={()=>M('演示数据')}><i>林</i>林晓</button></div></div></header><main className={page===1?"wrap customerPage":"wrap"}>{page===0?home():page===2?market():page===4?details():customers()}<footer>郑州联通 · 政企客户部　 |　 2026 年 12 月 23 日　 ·　 模拟业务数据</footer></main>{modal&&dialog()}</>}
createRoot(document.getElementById('root')).render(<App/>)
