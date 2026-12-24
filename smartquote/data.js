import * as XLSX from "xlsx";
import { unzipSync, strFromU8 } from "fflate";
export const types = [
  "互联网专线",
  "同城互联",
  "异地互联",
  "纯宽带",
  "融合宽带",
];
export const bases = {
  10: 300,
  20: 600,
  30: 900,
  50: 1500,
  100: 3000,
  200: 6000,
  300: 9000,
  500: 12500,
  800: 18500,
  1000: 22500,
};
export const name = (l) =>
  types[l.t] +
  (l.t === 1 || l.t === 2 ? (l.product ? "·" + l.product : "") : "") +
  " " +
  l.b +
  "M";
export const rate = (t, b) =>
  t === 0
    ? b === 100
      ? 2500
      : (bases[b] ?? "")
    : b === 20
      ? t === 1
        ? 675
        : 1650
      : "";
export const line = (site, t, b, q = 1) => ({ site, t, b, q, v: rate(t, b) });
export const demo = {
  title: "郑州某公司网络综合方案",
  hq: "郑州总部",
  months: 12,
  budget: 150000,
  discount: 100,
  tax: 9,
  fee: 0,
  lines: [
    line("互联网", 0, 100),
    line("郑州分公司", 1, 20, 2),
    ...["许昌", "漯河", "新乡", "安阳"].map((s) => line(s + "分公司", 2, 20)),
  ],
  source: "需求案例(1).xlsx · 预算为演示假设",
};
export const sample =
  "郑州总部需要一条 100M 互联网专线，郑州分公司接两条 20M 同城线路，许昌、漯河、新乡、安阳分公司各一条 20M 异地专线。合同一年，预算15万元。";
const telecom = "https://zz.58.com/xitong/55540469153066x.shtml",
  mobile = "http://www.hi.10086.cn/groupservice/hlwzx/hlwzx.jsp",
  jk =
    "https://zhengzhou.zfcg.henan.gov.cn/zhengzhou/content?channelCode=H610102&infoId=1916962";
export const records = [
  [
    1,
    0,
    100,
    4800,
    "精品互联网专线",
    "渠道报价",
    "郑州 · 2026.12",
    "固定 IP，渠道报价约 4,800～8,000 元/月，展示下限，接入条件待核。",
    telecom,
  ],
  [
    0,
    0,
    200,
    5000,
    "市疾控中心互联网专线",
    "历史中标",
    "郑州 · 2026.12",
    "包 2，含云安装服务，办公与备用线路，18 万元 / 36 个月。",
    "http://www.hnzbcg.cn/zhaobiao/903103.html",
  ],
  [
    0,
    0,
    100,
    18900,
    "互联网专线标准资费",
    "公开资费",
    "外省 · 目录价",
    "海南移动公开页，仅供了解产品结构，非郑州成交价。",
    mobile,
  ],
  [
    1,
    0,
    500,
    12500,
    "经开区互联网专线",
    "历史中标",
    "郑州 · 2026–28",
    "45 万元 / 36 个月。",
    jk,
  ],
  [
    1,
    0,
    500,
    149000 / 12,
    "机电职业学院专线",
    "历史中标",
    "郑州 · 2025.07",
    "单条 500M，14.9 万元 / 年。",
    "http://www.hnzbcg.cn/zhaobiao/133662.html",
  ],
  [
    0,
    0,
    800,
    22000,
    "经开区互联网专线",
    "历史中标",
    "郑州 · 2026–28",
    "79.2 万元 / 36 个月。",
    jk,
  ],
  [
    0,
    1,
    100,
    730,
    "航空港政务数据专线",
    "历史中标",
    "郑州 · 2026.08",
    "38 条政务内网数据专线，998,640 元 / 36 个月，路由范围需核实。",
    "http://www.zzhkgggzy.cn:18082/jyxx/001002/001002003/20260817/8d24106d-b56d-4409-bd54-256ca47c9e48.html",
  ],
  [
    1,
    1,
    20,
    1050,
    "天翼云 SD-WAN",
    "组网套餐",
    "全国 · 2026.04",
    "经济网关 150 元 + 20M 骨干带宽 900 元，按站点测算，未含本地接入。",
    "https://www.ctyun.cn/document/10390094/10028778",
  ],
  [
    0,
    1,
    0,
    1200,
    "多分支 VPN · S100",
    "组网套餐",
    "移动云商城",
    "整包含 10 台路由器接入，非单线资费。S500 含 30 台，1,400 元/月。",
    "https://saas.ecloud.10086.cn/ec/store/product/details?code=9207348",
  ],
  ...[
    [20, 1600],
    [50, 4800],
    [30, 2100],
  ].map(([b, v]) => [
    1,
    0,
    b,
    v,
    "精品互联网专线",
    "渠道报价",
    "郑州 · 2026.12",
    "对称带宽，固定 IP，代理渠道参考。",
    telecom,
  ]),
  ...[
    [20, 800],
    [50, 1600],
    [10, 640],
  ].map(([b, v]) => [
    1,
    0,
    b,
    v,
    "商务专线",
    "渠道报价",
    "郑州 · 2026.12",
    "对称带宽，动态 IP。",
    telecom,
  ]),
  ...[
    [200, 37450],
    [500, 91000],
    [1000, 175000],
  ].map(([b, v]) => [
    0,
    0,
    b,
    v,
    "互联网专线标准资费",
    "公开资费",
    "外省 · 目录价",
    "海南移动公开页，非郑州成交价。",
    mobile,
  ]),
].map(([op, t, b, v, title, kind, where, note, url]) => ({
  op,
  t,
  b,
  v,
  title,
  kind,
  where,
  note,
  url,
}));
export function matching(lines, extra = []) {
  return [...extra, ...records]
    .map((r) => {
      const l = lines
        .filter((x) => (r.custom ? x.t === r.t : !!x.t === !!r.t))
        .sort((a, b) => Math.abs(a.b - r.b) - Math.abs(b.b - r.b))[0];
      if (!l) return null;
      const same = r.b === +l.b,
        hist = r.kind === "历史中标",
        pkg = r.kind === "组网套餐";
      if (!same && !pkg && (!hist || r.b > l.b * 2 || l.b > r.b * 2))
        return null;
      return {
        ...r,
        l,
        match: pkg
          ? "替代套餐"
          : same
            ? r.t && !r.custom
              ? "同带宽"
              : "同规格"
            : "相近案例",
        order:
          same && !pkg
            ? r.where.includes("外省")
              ? 2
              : 0
            : pkg
              ? 3
              : 4 + Math.abs(l.b - r.b) / 100,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.order - b.order);
}
export const money = (n) =>
  Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
export const sum = (a, fn) => a.reduce((s, x) => s + fn(x), 0);
export function calculate(p) {
  const groups = [];
  for (const l of p.lines) {
    let g = groups.find((g) => name(l) === name(g) && l.v === g.v);
    if (g) {
      g.q += l.q;
      g.site += "、" + l.site;
    } else groups.push({ ...l });
  }
  groups.forEach((l) => {
    l.amount =
      Math.round(
        (Math.round(l.v * 100) *
          l.q *
          p.months *
          Math.round(p.discount * 100)) /
          10000,
      ) / 100;
  });
  const ex = (v) =>
    Math.round(
      (Math.round(v * 100) * 10000) / (10000 + Math.round(p.tax * 100)),
    );
  const total =
      Math.round((sum(groups, (l) => l.amount) + Number(p.fee)) * 100) / 100,
    net = (sum(groups, (l) => ex(l.amount)) + ex(p.fee)) / 100;
  return {
    groups,
    total,
    net,
    vat: Math.round((total - net) * 100) / 100,
    pending: p.lines.some((l) => l.v === ""),
    qty: sum(groups, (l) => l.q),
  };
}
const cities =
  "郑州|许昌|漯河|新乡|安阳|洛阳|开封|焦作|商丘|南阳|濮阳|信阳|三门峡|驻马店|济源|周口|平顶山|鹤壁|北京|上海|武汉|西安|广州|深圳|杭州|成都|南京|济南|重庆|天津|苏州";
const num = (s) =>
  Number(s) || "零一二三四五六七八九十".indexOf(s.replace("两", "二"));
export function parse(source) {
  const text = source
    .normalize("NFKC")
    .replace(/[ \t]+/g, "")
    .split(/报价[:：]\n/)[0];
  const home =
    text.match(
      new RegExp("(" + cities + ")(?:市|某公司)?(?:总部|总公司|中心机房)"),
    )?.[1] ||
    text.match(new RegExp(cities))?.[0] ||
    "郑州";
  const budget =
      text.match(/预算[^\n,。]{0,18}?(\d+(?:\.\d+)?)(万)/) ||
      text.match(/预算[^\d\n]{0,10}([\d.]+)(万?)/),
    period = text.match(
      /([\d一二两三]+)(?:个)?(年|月)(?:期|合同|服务期|[，,。；;\n]|$)/,
    );
  const lines = [];
  let pendingPlaces = [];
  for (const seg of text.split(/[,，。\n;；！]/)) {
    if (!/\d(?:[mMgG兆千])/.test(seg)) {
      const places = seg.match(new RegExp(cities, "g")) || [];
      if (places.length && !/总部|中心机房/.test(seg))
        pendingPlaces.push(...places);
      continue;
    }
    let last = 0;
    const matches = [
      ...seg.matchAll(/(\d+(?:\.\d+)?)([mMgG兆千])(?:bps)?/gi),
    ].filter(
      (m) =>
        !(
          /[gG]/.test(m[2]) &&
          ((/流量|融合|宽带/.test(seg) && +m[1] > 10) ||
            /流量/.test(
              seg.slice(m.index + m[0].length, m.index + m[0].length + 3),
            ))
        ),
    );
    for (const [i, m] of matches.entries()) {
      const str = seg.slice(
        last,
        i === matches.length - 1 ? undefined : m.index + m[0].length,
      );
      last = m.index + m[0].length;
      const b = Math.round(+m[1] * (/[gG千]/.test(m[2]) ? 1000 : 1));
      if (!b) continue;
      const q = num(
        str.match(/(\d+|[一二两三四五六七八九十])(?:条|路)/)?.[1] ||
          str.match(/[x×*](\d+)/)?.[1] ||
          "1",
      );
      const places = str.match(new RegExp(cities, "g")) || [];
      if (pendingPlaces.length && /分公司|分支|各地|组网|异地|互联/.test(str)) {
        places.unshift(...pendingPlaces);
        pendingPlaces = [];
      }
      if (places.length > 1 && places[0] === home) places.shift();
      if (lines.length > 40) return { ...demo, lines };
      const internet =
        /互联网|上网|出口|宽带|公网|家宽|融合|单宽/.test(str) ||
        !(
          /分公司|分支|组网|同城|异地|互联|内网/.test(str) ||
          places.some((c) => c !== home)
        );
      if (internet) {
        const broadband = /融合/.test(str)
          ? 4
          : /单宽|纯宽带|家庭宽带|家宽|普通宽带/.test(str)
            ? 3
            : null;
        lines.push(
          line(
            places.length && places[0] !== home
              ? places[0] + "互联网"
              : "互联网",
            broadband ?? 0,
            b,
            q,
          ),
        );
      } else
        for (const c of places.length ? places : ["待确认"]) {
          if (lines.length > 40) return { ...demo, lines };
          const t = /同城/.test(str)
              ? 1
              : /异地/.test(str) || c !== home
                ? 2
                : 1,
            site = c + "分公司";
          const dup = lines.find(
            (l) => l.site === site && l.b === b && l.t === t,
          );
          if (dup) dup.q += q;
          else lines.push(line(site, t, b, q));
        }
    }
  }
  return {
    ...demo,
    title: home + "网络综合方案",
    hq: home + "总部",
    lines,
    source,
    budget: budget ? +budget[1] * (budget[2] ? 10000 : 1) : 0,
    months: period ? num(period[1]) * (period[2] === "年" ? 12 : 1) : 12,
  };
}
export async function read(file) {
  if (file.size > 8000000) throw Error("文件过大，请使用 8 MB 以内的文件");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (/\.docx$/i.test(file.name)) {
    const xml = unzipSync(bytes, {
      filter: (e) =>
        e.name === "word/document.xml" && e.originalSize < 16000000,
    });
    const doc = new DOMParser().parseFromString(
      strFromU8(xml["word/document.xml"]),
      "application/xml",
    );
    return [...doc.getElementsByTagName("w:p")]
      .map((p) => p.textContent)
      .join("\n");
  }
  if (/\.xlsx$/i.test(file.name)) {
    const wb = XLSX.read(bytes, { sheets: 0, sheetRows: 300 });
    return XLSX.utils
      .sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 })
      .map((row) => row.join(" "))
      .join("\n");
  }
  return new TextDecoder().decode(bytes);
}
