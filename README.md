# HeliosMesh（中文说明）

HeliosMesh 是一个基于 Cloudflare Worker 的控制平面项目，目标是实现：
- 多候选出口管理（preferred IP）
- 策略选择与订阅输出（VLESS / Trojan / xhttp）
- 管理面板与 API 运维
- 发布前质量门禁与回归检查

---

## 1. 当前实现状态（严格审查结论）

### 功能实现是否正常
**结论：可运行，核心流程正常。**
- 路由可用：`/health`、`/sub`、`/panel`、`/api/config`、`/api/preferred-ips`、`/api/policy/select` 等
- 质量门可通过：`npm test`、`lint`、`build`、`verify:release`

### 逻辑是否合理
**结论：整体合理，但仍有可优化项（见“已知限制/风险”）。**
- 策略链路：候选校验 → 健康评分 → 策略选择 → 订阅生成
- 管理面鉴权：Admin Token 已接入（Bearer）
- 错误契约：400/401/403/404/405 已标准化

### 伪装 IP 是否自动化
**结论：目前是“半自动”，非全自动闭环。**
- 已有：候选校验、策略选择、手动/API注入 preferred IP
- 未完整实现：自动采集源、主动探测调度、自动提升/退休闭环（ingest→probe→score→promote→retire）

---

## 2. 路由说明

### Public 路由
- `GET /health`
- `POST /sub`

### Admin 路由（需要 Bearer Token）
- `GET /panel`
- `GET /api/config`
- `POST /api/config`
- `GET /api/preferred-ips`
- `POST /api/preferred-ips`
- `PUT /api/preferred-ips`
- `DELETE /api/preferred-ips`
- `POST /api/candidates/validate`
- `POST /api/policy/select`
- `POST /api/fallback/plan`

---

## 3. 鉴权与安全

### Admin Token
管理接口必须携带：
```http
Authorization: Bearer <ADMIN_TOKEN>
```

### 生产建议
- 使用 Cloudflare Secret 注入 token：
```bash
wrangler secret put ADMIN_TOKEN
```
- 不要在生产环境继续使用 `wrangler.toml` 里的示例占位 token
- 定期轮换 token

### 重要行为
当 `ADMIN_TOKEN` 未配置或配置不合格时，受保护接口会返回：
- `503 AUTH_NOT_CONFIGURED`

---

## 4. 错误契约

统一错误结构：
```json
{
  "ok": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "...",
    "details": {}
  }
}
```

常见错误码：
- `400 INVALID_JSON`
- `400 INVALID_CONFIG`
- `400 INVALID_PREFERRED_IPS`
- `400 INVALID_DELETE_PAYLOAD`
- `401 UNAUTHORIZED`
- `403 FORBIDDEN`
- `404 NOT_FOUND`
- `405 METHOD_NOT_ALLOWED`
- `503 AUTH_NOT_CONFIGURED`

---

## 5. 订阅行为说明（务必注意）

`POST /sub` 在特定失败场景下可能返回：
- HTTP `200`
- body 为 `# empty subscription`
- 同时通过 header 标识原因（例如 `x-selection-reason: STALE_DATA`）

这表示“请求成功处理，但没有可用候选”，不是接口崩溃。

---

## 6. 运维与脚本

### 本地质量门
```bash
npm run lint:docs
npm run lint
npm test
npm run build
npm run verify:release
```

### 备份与恢复（KV）
```bash
WORKER_URL="https://your-worker.workers.dev" OUT="kv-snapshot.json" npm run kv:export
WORKER_URL="https://your-worker.workers.dev" IN="kv-snapshot.json" npm run kv:import
```

### 部署后 Smoke
```bash
WORKER_URL="https://your-worker.workers.dev" npm run smoke
```

> 注意：`smoke` 校验管理接口时需要可用的 Admin Token 授权路径（当前脚本若不带授权将无法通过受保护端点）。

---

## 7. 已知限制 / 后续优先级

### P0（高优先）
- 强化 KV 并发一致性（版本化/CAS，避免并发覆盖）
- 将 smoke 脚本升级为支持 Admin Token 头

### P1（中优先）
- 完整伪装 IP 自动化闭环：
  - 自动采集源
  - 主动探测
  - 评分反馈
  - 自动提升/退休
  - 抗抖动策略（cooldown / min samples / hysteresis）

### P2（优化）
- 扩展可观测：生命周期事件与告警
- 收敛 OpenAPI 与运行时细节完全一致

---

## 8. 参考文档
- API 契约：`docs/api/openapi.yaml`
- 部署清单：`DEPLOY_CHECKLIST.md`
- 运维 runbook：`docs/runbooks/*`
