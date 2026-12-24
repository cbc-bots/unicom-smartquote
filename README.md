# 联通智报

郑州政企网络综合方案报价工作台。支持导入客户需求、筛选竞品和资费、比较报价、生成 Word 方案、PPT 汇报和 Excel 明细。

## 现场使用

从 [Releases](https://github.com/cbc-bots/unicom-smartquote/releases/latest) 下载 unicom-smartquote-demo.zip，解压后用 Chrome 或 Edge 打开「联通智报.html」。点击「导入需求」，选择微信询价或组网邮件。详见[演示说明](现场演示/演示说明.md)。

仅供内部演示。客户为虚构案例，资费和采购数据为构建时快照，部分比价为估算。独立版使用本地规则解析和生成建议，审批提示仅作演示。浏览器在本机保存跟进记录。离线包不含语音识别和截图识别服务。

## 重新构建

在仓库根目录使用 Node.js 24 和 npm 执行以下命令。

    npm ci
    npm run build

输出为根目录的「联通智报.html」。安装 Chrome 后执行 npm test 可验证列表滚动、案例导入、去重和文件下载。

前端位于 smartquote/marketing，market.js 和 tariffs.json 为内置数据，应对产出目录存放报价模板。修改模板时需同步检查 Office.js 中的字段映射。
