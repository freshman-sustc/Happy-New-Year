# 跨年烟花统计服务

Worker 的两个端点沿用贺卡原来的返回格式。前端保留 GitHub Pages 地址，D1 只存历史基数、浏览器随机标识的摘要、浏览次数、是否计入新增 UV 和最后访问时间。

## 恢复历史

在本目录用 Node.js 运行 `node import.mjs /path/to/summary.json > baseline.sql`，输入为原接口导出的 `{"ok":true,"data":{"pv":56,"uv":42,"updated_at":"2026-12-21T07:08:49.889Z"}}` 格式。先执行 schema.sql，再执行 baseline.sql。相同快照重复导入不会叠加。切换后不要继续将旧服务新增访问合入基数，否则可能重复计数。

历史汇总没有旧访客明细。迁移时，已保留旧标识的浏览器回访只加 PV；新浏览器首次访问同时增加 PV 和 UV。旧服务故障期间留有标识但未成功上报的浏览器可能少计 UV。旧站点和本地预览产生的历史数据无法从总数中分离。

## 测试

本地 D1 和线上数据库分离。使用 Wrangler 4 和 Node.js 22 或更高版本，在全新的本地库中测试。

```sh
wrangler d1 execute happy-new-year-stats --local --file=schema.sql
wrangler d1 execute happy-new-year-stats --local --file=baseline.sql
wrangler dev --local --port 8799
```

另开终端运行 `node test.mjs`。测试只访问本机，模拟 10 次有效请求以及错误来源、无效标识。预期 PV 增加 10、UV 增加 1。

## 部署

使用实际 D1 数据库 ID 配置 DB 绑定。仅将建表语句和旧库基数导入远程库，勿复制本地测试库。部署 Worker 后先验证 `/api/analytics/summary`，确认数据与快照一致。再切换贺卡和统计页的 API_BASE，重新打包后发布 gh-pages。

接口只允许指定 GitHub Pages 来源进行浏览器上报。来源校验不能阻止伪造的请求。统计数是近似值，不适用于结算。
