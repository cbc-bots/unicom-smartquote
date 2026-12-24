import React,{useState} from 'react'
import {ChevronRight,Info} from 'lucide-react'

const operators=['联通','移动','电信']
const speeds=[200,500,800]
const actual=(i,b)=>samples.filter(x=>!x.kind&&x.op.includes(operators[i])&&x.speed===b+'M')
const annual=x=>x.sum*12/x.months/x.count
function lookup(i,b){
 if(!i)return {fees:[rates[b][0]*12],kind:'基线',note:'郑州市区销售基线，月租 '+rates[b][0].toLocaleString('zh-CN')+' 元 × 12。',refs:actual(i,b)}
 const refs=actual(i,b)
 if(refs.length)return {fees:refs.map(annual).sort((a,b)=>a-b),kind:'成交',refs,note:{
 200:'郑州市疾控中心，三年 18 万元，含云安装和备用线服务。',
 500:'河南机电职业学院一年 14.9 万元，经开区三年 45 万元。',
 800:'郑州经开区 B 包，上下行对称，三年 79.2 万元。'
 }[b]}
 if(i===1){
 const anchors=[...actual(i,200),...actual(i,800)]
 const [a,z]=anchors.map(annual)
 return {kind:'估算',fees:[a+(z-a)*(b-200)/600],refs:anchors,note:'按移动 200M 与 800M 年费取中点，(6 + 26.4) ÷ 2 = 16.2 万元。200M 含云安装。'}
 }
 const anchors=actual(2,500)
 return {kind:'估算',fees:anchors.map(r=>annual(r)*b/500).sort((x,y)=>x-y),refs:anchors,note:'按电信两笔 500M 年费 14.9–15 万元 × '+b+' ÷ 500 折算，未考虑带宽阶梯折扣。'}
}
export default function CityPrices({go}){
 const [[i,b],select]=useState([2,500]),[monthly,change]=useState(false)
 const chosen=lookup(i,b)
 const number=n=>(n/(monthly?12:10000)).toLocaleString('zh-CN',{maximumFractionDigits:monthly?0:2})
 const show=row=>row.fees.map(number).join('–')
 return <section className="card priceBoard">
 <div className="line"><h2>郑州市场比价</h2><div className="seg">{['年费','月费'].map((s,k)=><button className={monthly===!!k?'active':''} key={k} onClick={()=>change(!!k)}>{s}</button>)}</div><button className="link" onClick={()=>go(2,-1,-1,'互联网专线')}>查看依据<ChevronRight/></button></div>
 <div className="priceContext">互联网专线 <small>{monthly?'元 / 月 · 四舍五入至元':'万元 / 年'}</small></div>
 <table><thead><tr><th>带宽</th>{operators.map((name,k)=><th key={name}><button onClick={()=>go(2,-1,-1,name+' 互联网专线')}><i/>{name}</button></th>)}</tr></thead>
 <tbody>{speeds.map(speed=><tr key={speed}><th><button onClick={()=>go(2,-1,-1,'互联网专线 '+speed+'M')}>{speed}M</button></th>{operators.map((name,k)=>{
 const r=lookup(k,speed)
 return <td key={name}><button aria-label={name+speed+'M '+r.kind+' '+show(r)} aria-pressed={i===k&&b===speed} onClick={()=>select([k,speed])}><b>{monthly&&r.fees.length>1?<>{number(r.fees[0])}–<wbr/>{number(r.fees[1])}</>:show(r)}</b><small className={'origin'+r.kind}>{r.kind}{r.kind==='成交'?' · '+r.refs.length+' 笔':''}</small></button></td>
 })}</tr>)}</tbody></table>
 <div className="evidence"><b><Info size={15}/> {operators[i]} {b}M · {chosen.kind==='估算'?'估算依据，非实际报价':chosen.kind==='基线'?'联通内部资费':'历史成交依据'}</b><p>{chosen.note}</p>
 {chosen.refs.length>0&&<div>{chosen.refs.map(r=><a key={r.name} href={r.url} rel="noreferrer" target="_blank">{r.name.includes('学院')?'河南机电职业学院':r.name.includes('疾控')?'市疾控中心':'郑州经开区'} ↗</a>)}</div>}</div>
 <button className="fiber" onClick={()=>go(2,-1,-1,'裸光纤')}><b>裸光纤</b>{[1,2].map(k=><span key={k}>{operators[k]} {samples.find(r=>r.op.includes(operators[k])&&r.speed.includes('裸光纤')).sum} 元/月</span>)}<ChevronRight/></button>
 </section>
}

