# GoNoGo

The check an AI agent runs before it pays a merchant. One call returns `proceed`, `caution` or `stop`, a score from 0 to 100 and the signals behind it.

Signals: domain age, site reachability, contact and policy pages, brand lookalikes, a community scam site list and company registration. Results are signals and an opinion, not a guarantee.

**Coverage:** global. Works for merchants in any country. US companies are matched in all 50 states with their state registration number, and national registers in Europe cover France, Norway, Finland and the UK. Other countries are matched through the global LEI index. Not every genuine business is in it, so a miss there does not lower the score.

**Status:** live. 100 free checks a day per IP address, then $0.01 a check in USDC on Avalanche, Base, Polygon or Arbitrum.

## MCP server

Add this remote server to any MCP client. No account, no key, 100 free checks a day per IP address.

```
https://gonogoapi.com/mcp
```

Clients that use a JSON config:

```json
{
  "mcpServers": {
    "gonogo": { "type": "http", "url": "https://gonogoapi.com/mcp" }
  }
}
```

It has one read-only tool, `check_merchant`.

## HTTP

```bash
curl -X POST https://gonogoapi.com/v1/check/test \
  -H "content-type: application/json" \
  -d '{"url": "https://shop.example.com"}'
```

Paid checks use `POST /v1/check` and cost $0.01 in USDC through [x402](https://docs.x402.org). The same paid check also works as a plain link: `GET /v1/check?url=shop.example.com`.

## JavaScript and Python

```bash
npm install gonogo-client
pip install gonogo-client
```

Both clients are small and have no dependencies. Source and examples: [`packages/js`](packages/js) and [`packages/python`](packages/python).

## Links

- [Docs](https://gonogoapi.com/docs) and [OpenAPI](https://gonogoapi.com/openapi.json)
- [How scoring works](https://gonogoapi.com/methodology)
- [Report a wrong result](https://gonogoapi.com/corrections)

GoNoGo is operated by Data Jigsaw Limited (company 09655831, England and Wales). MIT license.
