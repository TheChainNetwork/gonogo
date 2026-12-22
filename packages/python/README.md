# gonogo-client

Check a merchant before your AI agent pays it. Returns `proceed`, `caution` or `stop`, a score and the signals behind it.

Not on PyPI yet. Install from GitHub:

```bash
pip install "gonogo-client @ git+https://github.com/TheChainNetwork/gonogo#subdirectory=packages/python"
```

```python
from gonogo_client import check_merchant

result = check_merchant("https://shop.example.com")
if result["verdict"] == "stop":
    raise SystemExit(result["summary"])
```

Free: 100 checks a day per IP address. No account, no key, no dependencies.

`check_merchant` has type hints and a docstring, so agent frameworks that turn functions into tools can take it as it is.

## Paid checks

Paid checks cost $0.01 in USDC through [x402](https://docs.x402.org). Pass a `requests`-style session that can pay:

```python
from gonogo_client import GoNoGo

gonogo = GoNoGo(paid=True, session=x402_session)
gonogo.check("https://shop.example.com", amount_usd=49.99)
```

The live service is in test mode. Paid checks settle on test networks (Avalanche Fuji and Base Sepolia) until launch.

Results are signals and an opinion, not a guarantee. Docs: [gonogoapi.com/docs](https://gonogoapi.com/docs)
