# 定制导览的 OAuth 续期轮换与业务续办

各来源分别维护身份、签认和办理资料。所有记录、业务关系和标识只用于本地合成联调。

## 本地来源接口

运行环境为 Node.js 22.23.4，使用内置模块，无需连接外部服务。来源分别为 `brand-office`、`installation-proof`、`partner-terminal`、`trip-desk`。可按需在回环地址启动本机来源。

```sh
node lab.mjs brand-office 4310
curl http://127.0.0.1:4310/records
```

`GET /records` 返回本来源的原始资料，`id` 和 `kind` 分别标记记录编号和种类。使用 `POST /calls/操作名` 查询回执，请求体的字符串字段 `key` 是查询键。同一查询键依次返回资料中登记的各份回执，之后保留最后一份。重新启动来源即可从头读起。没有登记的记录返回 404。

- `partner-terminal` 的 `delivery-observation` 接受 `rw-51`、`rw-52`。
- `trip-desk` 的 `reminder-observation` 接受 `send-22`、`send-23`。

品牌授权的 `installation` 指向安装登记，`key` 指向本来源的公钥。`operations` 是该条授权或营业记录给出的范围。`fromTick` 含起点，`untilTick` 不含终点，`at` 和 `observedAt` 都是同一演练时钟上的刻度。`generation` 是演练中续期状态的引用，不是可用密钥。`request` 由发起方在本次操作中使用，同一编号可以出现在另一安装登记。行程端的 `booking` 和 `request` 必须在记录的品牌及来源中理解。`unmatched` 表示尚无对应请求的收件证据。

安装签认的 `payload` 是签名输入的原始 UTF-8 JSON 字节，外层字段用 base64url 储存，`signature` 为 Ed25519 签名，`issuer` 指向本地 JWK。材料中的签名能原样复核，未随资料发布私钥。`delivery-observation` 只记录合作方是否收到响应或打算重试，`reminder-observation` 记录行程端的接收观察。

## 检查来源

```sh
npm test
```

此命令会在回环地址启动独立来源并检查各记录和回执能按上述契约读取，也会核对该项目的关键输入引用。退出后不保留进程或运行数据。
