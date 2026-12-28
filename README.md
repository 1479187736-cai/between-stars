# Between Stars

A complete, runnable MVP for a paid English-language synastry report site.

**Promise:** Two charts. One deeper connection.

Two birthdays unlock a free Sun sign reading and a shareable card in the browser. The calculation uses noon UTC and flags dates near a sign change. Adding birth cities unlocks a two-chart preview. Nicknames and birth times are optional. The private online report, four-page PDF and full share cards cost $4.90 once.

---

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

No keys are required to run the full flow. With an empty `.env.local` the app uses:

- **Demo checkout** — clearly labelled, no card charged.
- **Template interpretations** — written from real calculated aspects, not an LLM.
- **No automatic email delivery** — the report opens on the success page; an optional email is stored only to help support recover the link.

### Useful routes

| Route | What it does |
| --- | --- |
| `/` | Two-birthday reading, share card and sample |
| `/sample` | Full sample report, no payment |
| `/api/sample/pdf` | Real downloadable sample PDF |
| `/between-stars-sample.pdf` | Static copy of the sample PDF |
| `/create` | Two-person birth form with city search |
| `/preview/[orderId]?token=…` | Free preview |
| `/checkout/demo?order=…&token=…` | Labelled demo checkout |
| `/success/[orderId]?token=…` | Payment confirmation and generation status |
| `/report/[token]` | Private online report |
| `/api/reports/[token]/pdf` | 4-page PDF download |
| `/api/reports/[token]/share` | 1080×1080 share card PNG |
| `/api/reports/[token]/share?format=story` | 1080×1920 story card PNG |
| `/api/orders` | Create an order and calculate the charts |
| `/api/checkout` | Create a Waffo Pancake checkout (demo only in development) |
| `/api/webhooks/waffo` | Signed Waffo Pancake payment webhook |
| `/api/geocode?q=…` | City search with lat/lng and timezone |
| `/api/health` | Database health check for external uptime monitors |
| `/admin` | Password-protected operator console (not linked publicly) |

---

## Delivery and link recovery

The success page is the delivery point. It tells the buyer to bookmark it, offers a copy-private-link button, and shows the report, PDF and share cards when generation finishes.

- Checkout asks for an optional email. It is not required and does not trigger an automatic email.
- If a buyer loses the link, find the order in the Waffo dashboard (buyer email plus order reference), then run:

```bash
npm run order:lookup -- --order <order-id>
# or
npm run order:lookup -- --email buyer@example.com
```

The script prints the private success and report links. Send the link manually from your support inbox. It does not print birth data. If the buyer did not enter an email at checkout, use `--order` with the order ID shown in the Waffo dashboard.

## Consent at checkout

Before a checkout session can be created, the buyer must tick two separate boxes:

1. They have permission to use the other person's birth details.
2. They want immediate delivery and understand that the 14-day withdrawal right ends once the report is available.

The order stores `consent.at`, `consent.version`, `consent.thirdParty` and `consent.immediateDelivery`. This is the record used if a withdrawal or chargeback is disputed. Bump `CONSENT_VERSION` in `lib/config.ts` when the wording changes materially.

## Retention

`npm run retention` deletes records past the configured windows. The Ubuntu setup installs a daily cron job at 04:30. Defaults:

| Record | Default |
| --- | --- |
| Unpaid previews / abandoned checkouts | 30 days |
| Delivered or closed orders (including birth details) | 730 days |
| Webhook delivery rows | 90 days |
| Anonymous counters | 365 days |
| Daily visit details | 30 days |

Active paid or generating orders are never deleted automatically. They are surfaced in the operator console so a stuck report can be fixed first. The system page also has a manual cleanup button.

## Operator console

Set `ADMIN_PASSWORD` (and preferably a separate random `ADMIN_SESSION_SECRET`) and restart. Sign in at `/admin`.

- Orders: search by order ID, email or name; filter by status.
- Order detail: payment mode, consent record, private links, regenerate report, delete all data, email the link.
- System: configuration checks, database size, stuck paid orders, failed reports, last webhook, retention counts and cleanup.
- The console is `noindex`, excluded in `robots.txt`, and protected by an HTTP-only signed session cookie.

Refunds are not executed in the console. Use the Waffo dashboard, then the webhook updates the order to `refunded`.

## Monitoring and alerts

### 访客与视频推广

首页支持 `?topic=attraction`、`memories`、`conflict`、`connection`、`future` 五个主题。在视频推广页选择主题后复制链接，保留 `utm_source` 和 `utm_campaign`。生日试读只在浏览器内计算，进入详细合盘时从当前标签页带入日期。后台按每日首次来源展示试读、合盘、点击付款和打开报告人数，实际付款以订单为准。

`/admin` 显示北京时间的首次访问、国家或地区、来源、推广标记、设备、入口页和转化步骤。访客按浏览器、按天去重。历史访客只有日期和总数，详细字段从部署后开始采集。

- 通过 Cloudflare 代理时，开启 IP Geolocation 并设置 `ANALYTICS_COUNTRY_HEADER=CF-IPCountry`。只有可信代理可访问应用源站时才启用此选项。
- 现有 Caddy 直接反代可以使用 [DB-IP Country Lite](https://db-ip.com/db/lite.php) 的 MMDB 文件。把解压的文件放到服务器，将绝对路径配置为 `ANALYTICS_COUNTRY_DB`。在 Caddy 的 `reverse_proxy` 块内添加 `header_up X-Visitor-IP {remote_host}`，将 Next.js 端口限制在本机，并设置 `ANALYTICS_CLIENT_IP_HEADER=X-Visitor-IP`。这个 Caddy 示例适用于直接面向访客的部署。国家查询在本机完成，统计表只存国家代码。更新 MMDB 后重启应用。
- `/admin/videos` 展示自动扫描结果和每条视频最近 14 次按日快照，保留历史补录和原推广标记。主页与单条视频都能复制带 UTM 的首页、生日主题、月相、人格、星座、合盘或样例链接。按北京时间每日首访的平台和推广标记统计访问、开始体验、查看结果和点击付款。按视频专属链接、主页链接和其他来源拆分转化，体验率为开始体验的访客记录数除以到站记录数。同一访客当日使用多个工具只计一次。共用标记或仅有平台来源的访问无法分配到单条视频。后台每天北京时间 10:00 自动采集，10:30 后提示缺失的扫描。已配置的平台可在视频推广页点「立即采集」单独更新，实际运行记录可用 `journalctl -u between-stars-social` 核对。

**自动同步**

1. 监控公开 Instagram 账号时，在服务器 `.env` 填入 `INSTAGRAM_PUBLIC_HANDLE`（例如 `donnetta2155321`）和 [HasData](https://docs.hasdata.com/apis/instagram/reels) 的 `HASDATA_API_KEY`。每次同步请求一页，最多 12 条 Reel，记录累计播放、点赞和评论。两项同时配置时，Instagram 同步优先使用 HasData。
   已授权的专业账号也可以使用 [Meta Instagram API with Instagram Login](https://www.postman.com/meta/instagram/overview)。在服务器 `.env` 配置 `INSTAGRAM_USER_ID` 和新签发的长期令牌 `INSTAGRAM_ACCESS_TOKEN`，令牌需要 `instagram_business_basic` 和 `instagram_business_manage_insights` 权限。默认 Graph 版本为 `v24.0`，可通过 `INSTAGRAM_API_VERSION` 调整。
2. 监控公开 TikTok 账号时，在服务器 `.env` 配置 `TIKTOK_PUBLIC_HANDLE`。与 Instagram 共用 HasData 的 `HASDATA_API_KEY`，使用 [TikTok Posts API](https://hasdata.com/apis/tiktok-scraper-api) 每次读取一页，采集累计播放、点赞、评论和分享。账号需要公开。
3. TikTok 账号本人授权时，也可以使用 [Display API](https://developers.tiktok.com/doc/display-api-get-started/) 的 `video.list`，并配置 `TIKTOK_CLIENT_KEY`、`TIKTOK_CLIENT_SECRET` 和 `TIKTOK_REFRESH_TOKEN`。公开主页和官方接口同时配置时，公开主页优先。
4. 在服务器运行 `npm run social:sync` 并在后台确认首次结果。Ubuntu 安装脚本启用 `between-stars-social.timer` 每天北京时间 10:00 采集。已有部署可把该脚本中的两个 systemd 单元部署到 `/etc/systemd/system/`，然后运行 `systemctl daemon-reload` 和 `systemctl enable --now between-stars-social.timer`。

Meta Instagram API 每次最多读取最近 125 条媒体中属于视频的帖子，可以采集触达人数。TikTok Display API 每次最多读取最近 100 条公开视频。指标按日保留快照，历史增量从第二个采集日开始显示。轮换令牌保存在服务器 SQLite，数据库和备份应限制为仅服务运维用户可读。

### Uptime and delivery alerts

The console is for inspection; it cannot alert you when the server is down.

- Point an external uptime monitor (UptimeRobot, Better Stack, or similar) at `https://betweenstars.cc/api/health` every minute. It returns `200` with `{ ok: true, db: true }` or `503`.
- Set `ALERT_WEBHOOK_URL` to a Slack or Discord webhook. Report-generation failures post a short message automatically.
- Use `journalctl -u between-stars -f` for live logs.
- Check the daily SQLite backup and test a restore before launch.

---

## What is actually real

- **Chart calculations** use `circular-natal-horoscope-js` (Unlicense) with the Moshier ephemeris. Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune, Pluto, Ascendant, Midheaven, houses and aspects are calculated from birth data. The current reading uses planets and aspects; it does not use house overlays. No chart math is invented by an LLM.
- **City search** uses the `all-the-cities` GeoNames dataset and `tz-lookup`; coordinates and historical time zones are derived automatically. Users never type latitude, longitude or UTC offsets.
- **Six scores** come from a fixed, deterministic aspect-weighting model in `lib/scoring.ts`. The model always produces the same score for the same inputs.
- **The free preview** is a real subset of the calculated reading: theme, one strength, one watch pattern.
- **The PDF** is generated with `@react-pdf/renderer` at request time and is a real 4-page A4 document.
- **The share card** is a real PNG generated by `next/og`; it contains names, theme and score only, and has square (1080×1080) and story (1080×1920) variants.
- **Payment status is server-side.** The success page polls the server. It never marks an order paid from a redirect.
- **Webhook signatures** are verified with RSA-SHA256 and compared by the Waffo SDK.
- **Report links** use a 24-byte random token, are `noindex`, and are not enumerable.
- **Birth details are never written to logs** and are not included on the share card.

## What is demo-only until configured

| Capability | Current behaviour | To go live |
| --- | --- | --- |
| Payment | Labeled demo checkout in development only; production checkout returns 503 without a provider | Set Waffo Pancake credentials below |
| Interpretation | Deterministic template copy | Set `OPENAI_API_KEY` (any OpenAI-compatible endpoint) |
| Email delivery | No automatic sender; optional email is stored for manual recovery | Add a transactional email provider when volume justifies it |
| Persistence | SQLite file at `.data/between-stars.db` | Deploy on a Node host with a persistent disk, or swap `lib/store.ts` for Postgres/Neon |

Production never falls back to a free demo report. If no payment provider is configured, `/api/checkout` returns 503, and `/api/demo/complete` returns 403 unless `ALLOW_DEMO_CHECKOUT=1` is set explicitly.

---

## Environment variables

Copy `.env.example` to `.env.local`.

```dotenv
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Storage
DATABASE_PATH=.data/between-stars.db

# Waffo Pancake — Merchant of Record
WAFFO_MERCHANT_ID=
WAFFO_PRIVATE_KEY=
WAFFO_PRIVATE_KEY_BASE64=
WAFFO_STORE_ID=STO_6HC2tdHPwtBIPBVmEE7p2N
WAFFO_PRODUCT_ID=
WAFFO_WEBHOOK_PUBLIC_KEY=
WAFFO_WEBHOOK_URL=
WAFFO_ENV=prod

# LLM (optional)
OPENAI_API_KEY=
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini

# Email (optional)
# The checkout email is stored only for manual link recovery; no sender is configured.
SUPPORT_EMAIL=hello@betweenstars.cc

# Operator console and alerts
ADMIN_PASSWORD=
ADMIN_SESSION_SECRET=
ALERT_WEBHOOK_URL=

# Retention windows in days
PREVIEW_RETENTION_DAYS=30
PAID_RETENTION_DAYS=730
WEBHOOK_RETENTION_DAYS=90
EVENT_RETENTION_DAYS=365
VISITOR_RETENTION_DAYS=30
```

Only server-side code reads these values. No model or payment key is exposed to the browser.

---

## Going live with Waffo Pancake

Waffo Pancake is the Merchant of Record for the site.

1. Create a Merchant API key in the Waffo dashboard.
2. Set `WAFFO_MERCHANT_ID` (the `MER_…` merchant ID) and `WAFFO_PRIVATE_KEY` (RSA PEM). `WAFFO_PRIVATE_KEY_BASE64` is also accepted.
3. Run `npm run waffo:setup`. If no product is configured, it creates and publishes a $4.90 digital-goods product in store `STO_6HC2tdHPwtBIPBVmEE7p2N` and prints the `WAFFO_PRODUCT_ID`. The app sets the advertised price on each new checkout session, including with an existing product ID.
4. Add the printed `WAFFO_PRODUCT_ID` to your environment.
5. Add a webhook pointing to `https://betweenstars.cc/api/webhooks/waffo` and subscribe to `order.completed`, `refund.succeeded`, `chargeback.filed` and `chargeback.updated`.
6. Set `NEXT_PUBLIC_APP_URL=https://betweenstars.cc` in the production environment and test in Waffo test mode before switching to live.

Waffo signs webhooks with RSA-SHA256 (`X-Waffo-Signature`). The route verifies the signature with the built-in public key, or `WAFFO_WEBHOOK_PUBLIC_KEY` when set, and deduplicates by `eventType + eventId`. `order.completed` marks the order paid and generates the report after the response; `refund.succeeded` revokes access.

**Chargebacks:** `chargeback.filed` pauses the order (`disputed`) and blocks the report, PDF and share card. A later `chargeback.updated` with a won/reversed status restores access; a lost/accepted status marks the order refunded. Unrecognised statuses leave the order paused for manual review, so access is never restored on ambiguous data.

---

## LLM interpretation

If `OPENAI_API_KEY` is set, `lib/llm.ts` sends the **already calculated** chart placements, aspects and scores to a JSON-mode chat completion. It asks only for prose. Scores and aspects are never accepted from the model.

- Timeout: 20 seconds.
- Invalid JSON or schema mismatch: falls back to templates.
- Missing key or provider error: falls back to templates.
- The PDF, share card and online report all use the same merged `ReportData`.

---

## PDF design

`lib/pdf/ReportPdf.tsx` builds four A4 pages:

1. Cover, names, theme, overall score, dual chart visual, placements.
2. Six dimensions with scores, explanations, advice and a score legend.
3. Three defining aspects, each with gift and friction.
4. Three actions, a dark share card, and the entertainment disclaimer.

The PDF uses built-in Times/Helvetica so it renders reliably without external font downloads.

---

## Deployment notes

The repository ships a VPS setup script for Ubuntu 22.04/24.04: [`deploy/ubuntu-setup.sh`](deploy/ubuntu-setup.sh). It installs Node 24, creates a systemd service, configures Caddy with automatic HTTPS, stores SQLite in `/var/lib/between-stars`, and adds a daily `sqlite3 .backup` cron job.

```bash
sudo APP_DIR=/opt/between-stars APP_URL=https://betweenstars.cc \
  SUPPORT_EMAIL=hello@betweenstars.cc bash deploy/ubuntu-setup.sh
```

After editing `/opt/between-stars/.env` with the Waffo credentials, run `npm run waffo:setup` from the app directory, add `WAFFO_PRODUCT_ID`, then `sudo systemctl restart between-stars`.

This MVP uses `node:sqlite` and writes to a local file, which is ideal for a persistent Node host:

- A small VPS (recommended)
- `npm run build && npm start`
- Keep `.data/` or `/var/lib/between-stars` on persistent storage and back it up
- The current server is the only writer; do not run multiple instances against the same SQLite file

**Vercel's filesystem is ephemeral.** Do not use the file store there. Replace `lib/store.ts` with Postgres, Neon, Supabase or Upstash Redis before deploying to a serverless platform. The rest of the app is portable.

Recommended production additions:

- Rate limiting at the edge (the current in-memory limiter is per-process).
- A real transactional email domain with SPF/DKIM.
- Error monitoring and a support inbox.
- A refund/chargeback policy reviewed for your jurisdiction.
- A privacy review for GDPR/CCPA and your payment processor's requirements.
- Keep `SUPPORT_EMAIL` set to the support inbox you monitor, such as `hello@betweenstars.cc`.

---

## Known limitations

- Birth times before standard time zones / historical DST can be ambiguous; the app uses the city's IANA zone and Luxon's resolution. Extremely obscure cities may be missing from the GeoNames dataset.
- Unknown birth time uses noon, then checks 00:00 and 23:59. Planets that change sign are shown as a range; aspects that only exist for part of the day are marked approximate and given half weight. Rising signs are never shown as fact.
- The report is entertainment and self-reflection, not a prediction or professional advice.
- The sample names (Maya and Theo) are fictional.
- Real payment and real LLM output have not been exercised in this environment because no credentials were provided; both adapters are implemented, fail safely, and never fall back to a free production report.

---

## Scripts

```bash
npm run dev        # local development
npm run build      # production build
npm start          # production server
npm run typecheck  # TypeScript
npm run smoke      # print a sample chart, aspects and scores
npm run order:lookup # find an order and print its links for manual resend
npm run waffo:setup # create + publish the Waffo product (needs merchant credentials)
```
