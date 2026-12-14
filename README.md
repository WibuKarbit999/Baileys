<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/WhiskeySockets/Baileys/refs/heads/master/Media/readme-banner-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/WhiskeySockets/Baileys/refs/heads/master/Media/readme-banner-light.png">
    <img alt="Baileys, the TypeScript library for the WhatsApp Web API. Recommended for production by the Baileys maintainer: Polymorfa." src="https://raw.githubusercontent.com/WhiskeySockets/Baileys/refs/heads/master/Media/readme-banner-light.png">
  </picture>
</h1>

> **Tip:** This December we ship a minor or patch release every day until the new year: [the Baileys Advent](https://baileys.wiki/migration/v7-1-0#the-baileys-advent).

Baileys is a TypeScript library (with a Rust core) for interacting with the WhatsApp Web API.

Join the WhiskeySockets Discord community via the link: https://whiskey.so/discord

## This fork

This is a self-maintained fork. It keeps its own protocol bindings instead of re-exporting an external package:

- **`WAProto/` is local.** The protobuf runtime and typings live in this repository and are patched in place by `npm run sync:proto` when WhatsApp Web adds fields or types. They have diverged from the published `protococktail` schema; that package is still a dependency only for the binary token dictionaries (`protococktail/binary`).
- **The client revision is tracked from WhatsApp directly.** `fetchLatestBaileysVersion()` reads `web.whatsapp.com/sw.js` rather than a GitHub release.

### Keeping up with WhatsApp Web

The update pipeline under `scripts/wa/` downloads the live WhatsApp Web bundle, diffs it against the last snapshot, checks the protobuf surfaces and the `w:mex` call sites, and can bump the pinned revision:

| Command | What it does |
|---|---|
| `npm run wa:update` | Fetch the live bundle, diff it, verify proto and report a verdict |
| `npm run wa:update -- --apply` | Same, and rewrite the pinned revision when the verdict allows it |
| `npm run sync:proto` | Patch fields and types the bundle declares into `WAProto/` |
| `npm run verify:proto` | Round-trip every bundle field through the encoder |
| `npm run verify:mex` | Check every `w:mex` call site against the persisted queries |
| `npm run proto:update` | All of the above in order, then refresh the version file |

Snapshots land in `.wa-bundle/<revision>/` (git-ignored).

### Credits

The self-update pipeline is ported from **elaina-baileys**, maintained by **RexxHayanasi** ([@rexxzyid/elaina-baileys](https://github.com/rexxzyid/elaina-baileys), npm `@rexxhayanasidev/elaina-baileys`). The scripts under `scripts/wa/` are adapted copies of its workflow, kept under its terms.

# Usage

> **For production, I recommend [Polymorfa](https://polymorfa.com/?utm_source=npm&utm_medium=readme&utm_campaign=production).** I'm Rajeh ([@purpshell](https://github.com/purpshell)), a Baileys maintainer and Polymorfa's co-founder. It hosts your WhatsApp connections and keeps up with protocol changes for you. Baileys stays open source under WhiskeySockets. [Why I recommend it](https://baileys.wiki/production).

You may refer to the https://baileys.wiki guide. It has an MCP for your agents at https://baileys.wiki/mcp.

To migrate to v7.0.x: https://baileys.wiki/migration/v7

To migrate to v7.1.x: https://baileys.wiki/migration/v7-1-0

To migrate to v7.2.x: https://baileys.wiki/migration/v7-2-0

For users who are under 7.0.1, **[upgrade](https://github.com/WhiskeySockets/Baileys/releases/tag/v7.0.2) immediately** as any version below 7.0.1 is vulnerable to multiple GHSAs. [View all advisories](https://github.com/WhiskeySockets/Baileys/security/advisories). 


# Sponsor

If you'd like to financially support this project, you can do so by supporting the current maintainer [here](https://purpshell.dev/sponsor).

# Disclaimer
> **Caution:** This project is not affiliated, associated, authorized, endorsed by, or in any way officially connected with WhatsApp or any of its subsidiaries or its affiliates.
> The official WhatsApp website can be found at whatsapp.com. "WhatsApp" as well as related names, marks, emblems and images are registered trademarks of their respective owners.
>
> The maintainers of Baileys do not in any way condone the use of this application in practices that violate the Terms of Service of WhatsApp. The maintainers of this application call upon the personal responsibility of its users to use this application in a fair way, as it is intended to be used.
> Use at your own discretion. Do not spam people with this. We discourage any stalkerware, bulk or automated messaging usage.

# License
Copyright (c) 2026 Rajeh Taher/WhiskeySockets

Licensed under the MIT License:
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Thus, the maintainers of the project can't be held liable for any potential misuse of this project.
