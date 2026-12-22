# gonogo-client

Check a merchant before your AI agent pays it. Returns `proceed`, `caution` or `stop`, a score and the signals behind it.

Not on npm yet. Until then, copy `index.js` into your project as `gonogo.js`. There are no dependencies.

```js
import { checkMerchant } from "./gonogo.js";

const result = await checkMerchant("https://shop.example.com");
if (result.verdict === "stop") throw new Error(result.summary);
```

Free: 100 checks a day per IP address. No account, no key.

## Paid checks

Paid checks cost $0.01 in USDC through [x402](https://docs.x402.org). Pass a fetch that can pay:

```js
import { GoNoGo } from "./gonogo.js";

const gonogo = new GoNoGo({ paid: true, fetch: fetchWithPayment });
await gonogo.check({ url: "https://shop.example.com", amount_usd: 49.99 });
```

The live service is in test mode. Paid checks settle on test networks (Avalanche Fuji and Base Sepolia) until launch.

`checkMerchantTool` holds the tool name, description and JSON Schema for your agent framework.

Results are signals and an opinion, not a guarantee. Docs: [gonogoapi.com/docs](https://gonogoapi.com/docs)
