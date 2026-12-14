# Audit Limitations & Unverified Items

1. **No local headless browser (`lighthouse`, `chromium`, `playwright`) installed:** Browser-level metrics (INP, exact Lighthouse/GTmetrix waterfall reproduction, and the 5 non-composited animation elements) could not be re-measured locally.
2. **Geographic coverage:** Measurements were taken from 3 real vantage points (`LOCAL` Iran consumer ISP, `prod` Iran datacenter `185.252.86.7`, and `vpc_arad` `103.130.147.109`). Western Europe, Germany, North America, and East Asia were not directly tested.
3. **No production modifications:** Per audit policy, no code, DNS, or Cloudflare settings were modified.
