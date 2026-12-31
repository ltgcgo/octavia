# Fly Leaf
> [_Grief is the price we may pay. With flying leaves, sparks, thorns and ember, we may not have to._](https://www.fimfiction.net/story/353594/grief-is-the-price-we-pay)

> [I JUST WANT MY DINOSAUR BACK. You cannot just `Deno.exit(0)` an entire runtime.](https://blog.webb.page/WM-105)

> **Warning**
>
> - Import/preload via `./src/<entry>/index.mjs` from tagged Git instead of `./dist/<entry>.mjs` on JSR for now. The release artefacts are currently affected by [ESBuild issue #4662](https://github.com/evanw/esbuild/issues/4662).
> - _Fly Leaf_ is alpha-quality software. It's currently still being developed as a component of _Octavia_, with all activities in the parent repository. It will become an independent project just like _Rochelle_ and _Seamstress_ once its completion reaches a certain milestone, most likely around 0.1.x.

🦕 Continuing Deno's web-first APIs without requiring Deno.

This is a best-effort compatibility layer making the global Deno APIs available on multiple runtimes, as well as enforcing a subset of commonly expected web conventions (W3C, WHATWG, WinterTC) onto runtimes that may not conform to such. As the successor of _WingBlade_, even if Deno and all of its successors vanish, this library can make Deno's legacy far outliving originals. _Fly Leaf_ also makes runtime switching trivial, especially when waiting for security exploits to be patched on the primary runtime.

_Fly Leaf_ makes all runtimes report as `Deno 2.9.10`, which is the current compatibility target. If relevant runtime features are provided, unstable Deno features will also be provided without a need for the `--unstable` flag, as that approach isn't feasible on alternative runtimes at all. API documentation available on [JSR](https://jsr.io/@ltgc/fly-leaf/doc).

Like the project and want to support it? Learn how in the parent project Octavia ([Codeberg](https://codeberg.org/ltgc/octavia/), [GitHub](https://github.com/ltgcgo/octavia/))!

Looking for runtime container images without Fly Leaf bundled? Check out Stratus ([Docker Hub](https://hub.docker.com/r/ltgc/stratus), [GitHub Packages](https://github.com/orgs/ltgcgo/packages/container/package/stratus), [Codeberg Packages](https://codeberg.org/ltgc/-/packages/container/stratus), [Codeberg](https://codeberg.org/ltgc/stratus), [GitHub](https://github.com/ltgcgo/stratus))!

## Quick Start
Vendoring is the current recommended approach for loading _Fly Leaf_ that sidesteps runtime feature support altogether. All examples below assume the library is vendored under `./libs/fly-leaf@ltgcgo/`.

Unless explicitly specified otherwise in the API documentation, always assume Fly Leaf to be reproducing exact behaviour of actual Deno. If it mismatches Deno deterministically and it's not documented, it is a bug in Fly Leaf unless Deno uses Node.js paradigms. If Leaf is genuinely unable to reproduce the API surface, at least without extra gotchas, `leaf*`-prefixed alternatives with more or less the same surface will be introduced alongside the non-prefixed versions with very basic guarantees.

### Conformance without shims
If you're sure a crashing component is intended for a web-compliant environment without requiring any Deno API or runtime-specific API, you can choose to use the conformance script without Fly Leaf.

- Ant: `ant --preload ./libs/fly-leaf@ltgcgo/vergilius.mjs ...`
- Bun: `bun run --preload ./libs/fly-leaf@ltgcgo/vergilius.mjs ...`
- Node.js: `node --import ./libs/fly-leaf@ltgcgo/vergilius.mjs ...`

### Deno globals
Preloading the Fly Leaf loader is always the recommended way of using Fly Leaf, causing the Deno globals to be installed without requiring any code change. If provided in releases, you can also use Belladonna instead for more or less the same behaviour. Normal Deno methods and properties should be available under `Deno`, but `leaf*` variants are only guaranteed to appear in `Leaf` due to possible oversights.

- Ant: `ant --preload ./libs/fly-leaf@ltgcgo/loader.mjs ...`
- Bun: `bun run --preload ./libs/fly-leaf@ltgcgo/loader.mjs ...`
- Deno: `deno run --preload ./libs/fly-leaf@ltgcgo/loader.mjs ...`
- Ende: `ende run --preload ./libs/fly-leaf@ltgcgo/loader.mjs ...`
- Node.js: `node --import ./libs/fly-leaf@ltgcgo/loader.mjs ...`
- Porffor: `porf --module --import ./libs/fly-leaf@ltgcgo/loader.mjs ...`

Async-only variants are available as well.

- Ant: `ant --preload ./libs/fly-leaf@ltgcgo/loadAsync.mjs ...`
- Bun: `bun run --preload ./libs/fly-leaf@ltgcgo/loadAsync.mjs ...`
- Deno: `deno run --preload ./libs/fly-leaf@ltgcgo/loadAsync.mjs ...`
- Ende: `ende run --preload ./libs/fly-leaf@ltgcgo/loadAsync.mjs ...`
- Node.js: `node --import ./libs/fly-leaf@ltgcgo/loadAsync.mjs ...`
- Porffor: `porf --module --import ./libs/fly-leaf@ltgcgo/loadAsync.mjs ...`

Directly using Fly Leaf types is also possible.
```js
// The async-only variant.
/** @import {} from "./libs/fly-leaf@ltgcgo/loadAsync.d.mts" */
// The full variant.
/** @import {} from "./libs/fly-leaf@ltgcgo/loader.d.mts" */
// Or via references.
/// <reference path="./libs/fly-leaf@ltgcgo/loadAsync.d.mts" />
/// <reference path="./libs/fly-leaf@ltgcgo/loader.d.mts" />
```
```ts
// The async-only variant.
import "./libs/fly-leaf@ltgcgo/loadAsync.d.mts";
// The full variant.
import "./libs/fly-leaf@ltgcgo/loader.d.mts";
```

All supported runtimes set `Deno.version.backend` and `Deno.version.engine`. For a list of valid values, see the [runtimes](#runtimes) section below.

Runtimes may not actually execute the loader in the context of REPL, so debug with caution. Both Porffor and Txiki do not support preloading.

### Force import
To make sure _Fly Leaf_ remains available regardless of runtime, you can import _Fly Leaf_ as a whole in your project, or import the required APIs granularly. Apart from vendoring, you can import via direct HTTP(S) imports, import maps, or JSR, whichever is available and convenient.

If Fly Leaf is going to be included in a pre-compiled bundle intended for a single runtime, use the separate `rt.*.mjs` versions instead.

```js
// Default import. (recommended)
import Leaf from "./libs/fly-leaf@ltgcgo/leaf.full.mjs";
// Or glob import.
import * as Leaf from "./libs/fly-leaf@ltgcgo/leaf.full.mjs";
// Default import is also available for async-only variants.
import Leaf from "./libs/fly-leaf@ltgcgo/leaf.async.mjs";
// As well as glob import.
import * as Leaf from "./libs/fly-leaf@ltgcgo/leaf.async.mjs";
```

## Support
### Variants
Fly Leaf offers two separate variants of the same Deno API. Unless absolutely needed, it's generally recommended to use the async-only variant.

- [x] Async-only: When both the synchronous and the asynchronous versions of the same API exist, subject to runtime feature availability, this Fly Leaf variant implements only the asynchronous subset of the full variant. This allows Fly Leaf to support more runtimes and use more runtime-native features.
- [x] Full: This version offers the entire collection of in-scope Deno APIs, subject to runtime feature availability.

Do notice that certain deviations are intended to surface programming hacks.
- Constructor name mismatches are intended, so don't rely on those for identification, but actual `Deno`/`Leaf` constructor instances.
- Deep runtime internal differences that Fly Leaf cannot (reliably) intercept are left as-is.
  - Default `AbortError` messages generated by `AbortSignal`.
  - Errors on direct constructor calls without `new`.
- `null` and `undefined` in file system paths are treated as invalid.

### Runtimes
Despite the documented support floor, unless your requirements state otherwise, always prefer the latest version of the runtime. Support floors can be raised at any release despite our best efforts to keep them down, due to runtime feature set and behaviour realities.

| S | A | Runtime | `backend` | `engine` | Support floor |
| - | - | ------- | --------- | -------- | ------------- |
| ✓ | ✓ | Ant | `Ant` | `Ant Silver` | 18.0+ |
| ✓ | ✓ | Bun | `Bun` | `JavaScriptCore` | 1.0+ |
| ✓ | ✓ | Deno | `Deno` | `V8` | 1.35+ |
| ✓ | ✓ | Ende | `Ende` | `V8` | 20261014+ |
| ✓ | ✓ | Node.js | `Node` | `V8` | 22.21+, 24.2+ |
| ✓ | ✓ | Porffor | `Porffor` | `Porffor` | alpha 21+ |
| ✕ | ✓ | Txiki.js | `Txiki` | `QuickJS` | 26.3.0+ |

| Feature set | Am | An | B | De | E | N | P | T |
| ----------- | -- | -- | - | -- | - | - | - | - |
| Benchmark   | ✕  | ✕  | ✕ | ✕  | ✕ | ✕ | ✕ | ✕ |
| Bundling    | ✕  | ✕  | ✕ | #  | ✕ | ✕ | ✕ | ✕ |
| Check       | ✕  | ✓  | ✓ | ✓  | ✓ | ✓ | ✓ | ✓ |
| Environment | ✕  | ✓  | ✓ | ✓  | ✓ | ✓ | ✓ | ✓ |
| Error Mimic | ✕  | ✓  | ✓ | ✓  | ✓ | ✓ | ✓ | ✕ |
| Error Types | ✕  | ✓  | ✓ | ✓  | ✓ | ✓ | ✓ | ✓ |
| Fetch Extra | ✕  | ✕  | ✕ | #  | # | ✕ | ✕ | ✕ |
| FFI         | ✕  | ✕  | ✕ | ✕  | ✕ | ✕ | ✕ | ✕ |
| File System | ✕  | ✓  | ✓ | ✓  | ✓ | ✓ | ✓ | ✕ |
| HTTP Server | ✕  | ✕  | ✕ | ✕  | ✕ | ✕ | ✕ | ✕ |
| Networking  | ✕  | ✕  | ✕ | ✕  | ✕ | ✕ | ✕ | ✕ |
| NoSQL KV    | ✕  | ✕  | ✕ | #  | ✕ | ✕ | ✕ | ✕ |
| Permission  | ✕  | -  | - | ✓  | ✓ | - | - | - |
| Standard IO | ✕  | ✓  | ✓ | ✓  | ✓ | ✓ | ✓ | ✕ |
| Subprocess  | ✕  | ✓  | ✓ | ✓  | ✓ | ✓ | ✓ | ✕ |
| System Info | ✕  | ✓  | ✓ | ✓  | ✓ | ✓ | ✓ | - |
| WebGPU      | ✕  | ✕  | ✕ | #  | # | ✕ | ✕ | ✕ |

- [**Ant**](https://antjs.org/): Supported.
  - Fly Leaf uses its own universal fallback when native checks and benchmarks are not supported
  - Non-whitelisted `node:*`, `npm:*` and bare NPM specifier imports are blocked entirely.
  - Certain optional packages for Node.js like `npm:ws` are not needed.
- [**Bun**](https://bun.sh/): Supported.
  - Certain optional packages for Node.js like `npm:ws` are not needed.
- [**Deno**](https://deno.land/): Supported.
- [**Ende**](https://ende.sh/): Supported.
  - `Deno.version.deno` set to the Deno version targeted by _Fly Leaf_.
- [**Node.js**](https://nodejs.org): Supported
  - Non-whitelisted `node:*`, `npm:*` and bare NPM specifier imports are blocked entirely.
  - WebSocket upgrading require the [`npm:ws`](https://npmjs.com/package/ws) package to be installed.
- [**Porffor**](https://porffor.dev/): WIP.
  - Not recommended for validation due to upfront AoT costs. Fly Leaf uses its own universal fallback when native checks and benchmarks are not supported.
  - WebSocket upgrading require the [`npm:ws`](https://npmjs.com/package/ws) package to be installed.
- [**Txiki.js**](https://txikijs.org/): Async-only, WIP. Linux builds [available here](https://github.com/ltgcgo/build-service-bin/releases/tag/build-txiki), currently without FFI support.
  - Fly Leaf uses its own universal fallback for tests and benchmarks, as `tjs test` isn't an actual validation suite runner.
  - Txiki does not have either synchronous process execution or native memory-related information exposure. All related fields are thus 0 until supported.
- [Andromeda](https://tryandromeda.dev/): Postponed. Blocked by a lack of stablised runtime-native APIs.
- [LLRT](https://github.com/awslabs/llrt): Postponed. Requires additional shims.
- Generic browser: Async-only, postponed. Blocked by various fundamentally missing APIs, subject to runtime feature availability.
- Generic WinterTC: Async-only, postponed. Blocked by various fundamentally missing APIs, subject to runtime feature availability.
- [~~a-Shell `JSC`~~](https://github.com/holzschu/a-shell/blob/master/man/man1/jsc.1): Out of scope. Basic FS access, insufficient platform APIs.
- [~~Boa~~](https://github.com/boa-dev/boa): Out of scope. Not an actual runtime.
- [~~Javy~~](https://github.com/bytecodealliance/javy): Out of scope. Insufficient platform APIs.
- [~~Kiesel~~](https://kiesel.dev/): Out of scope. Not an actual runtime.
- [~~Steve's Den~~](https://github.com/stevefan1999-personal/den): Out of scope. Insufficient documentation, and the `den:*` import scheme is the exact thing Fly Leaf avoids, despite being older than _Ende_.

As a side effect of offering Deno APIs on runtimes without them, _Fly Leaf_ also tests whether a runtime upholds JS features and their own advertised feature sets.

<!--| S | A | Runtime | IMM | UEP |
| - | - | ------- | --- | --- |
| ✓ | ✓ | Ant | 15.1+ | ? |
| ✓ | ✓ | Bun | 0.6+ | N/A |
| ✓ | ✓ | Deno | 1.0+ | N/A |
| ✓ | ✓ | Ende | 20261014+ | N/A |
| ✓ | ✓ | Node.js | 22.18+, 24.2+ | 22.21+, 24.0+ |
| ✓ | ✓ | Porffor | alpha 20+ | ? |
| ✕ | ✓ | Txiki.js | ? | ? |

- IMM: `import.meta.main`
- UEP: `NODE_USE_ENV_PROXY`-->

### Serverless
- [AWS Lambda](https://aws.amazon.com/lambda/): Investigating. Async-only, requires streamed response. May use either Node.js or LLRT, the latter of which doesn't meet the requirement.
  - Requires [Lambda RIE](https://github.com/aws/aws-lambda-runtime-interface-emulator).
- [StarlingMonkey](https://github.com/bytecodealliance/StarlingMonkey): Investigating. Async-only.
  - [Fastly Compute](https://www.fastly.com/products/edge-compute): Requires [Viceroy](https://github.com/fastly/Viceroy).
  - [GCore FastEdge](https://www.gcore.com/fastedge): Requires [FastEdge Run](https://github.com/G-Core/FastEdge-wit).
- [`workerd`](https://github.com/cloudflare/workerd): Investigating. Async-only.
  - [Cloudflare Workers](https://developers.cloudflare.com/workers/).
- Generic Service Worker: Investigating. Async-only. Also used as the foundation for `workerd` and StarlingMonkey.

### Additional features
#### Common baseline
- [`deno.json`](https://docs.deno.com/runtime/reference/deno_json/#dependencies) to [import maps](https://docs.deno.com/runtime/fundamentals/modules/): If provided, runtimes with [import map](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap#import_map_json_representation) support (namely Andromeda, Deno, Ende, Txiki) can invoke a pre-processing step generating `bellMaps.json` first, which transpiles the import mapping and JSR sections into a standard import map. If ESBuild is selectively integrated, this pre-processing step should also populate the `./cache/libs` folder, where cached local copies of all remote references in the import maps are stored.
  - Supported `deno.json` fields include `imports` and `scopes`.
  - Unsupported `deno.json` fields include `dependencies`, `nodeModulesDir` and `preferPackageJson`. `package.json` is ignored entirely.
  - Supported target schemes include file paths, HTTPS imports and `jsr:`.
  - Sources and targets beginning with `node:` and `npm:` are explicitly not supported.
- Testing and benchmarking: Fly Leaf supplies its own fallback validators on all runtimes.
  - With Belladonna, fallback validators are preferred. Setting `LEAF_NATIVE_VALIDATOR` to `1` causes Fly Leaf to prefer runtime-native implementations over the global fallback, which ironically may not be as feature rich as the fallback.
  - Without Belladonna, native validators are preferred. Setting `LEAF_NATIVE_VALIDATOR` to `0` causes fallback validators be used instead.
- Tracing: For certain operations and APIs, Fly Leaf (or Vergilius) offers traces printed in the standard output. Setting `VERGILIUS_PRINT_TRACE` to `0` or leaving it unset to disable it, or to `1` (`light`), `2` (`medium`), `3` (`deep`) and `4` (`insane`) to enable various levels of verbosity.

#### Deno deprecated
These are the features deprecated by the Deno runtime. Fly Leaf re-implements all of the ones listed below, with the remaining deprecated APIs completely absent.
- [ ] [`Deno.run()`](https://web.archive.org/web/20220629065958/https://doc.deno.land/deno/stable/~/Deno.RunOptions)

Any deprecated feature that relies on resource IDs will not be re-implemented.

#### Web
- [ ] [Background Tasks API](https://developer.mozilla.org/en-US/docs/Web/API/Background_Tasks_API) polyfill ([`requestIdleCallback`](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestIdleCallback), [`cancelIdleCallback`](https://developer.mozilla.org/en-US/docs/Web/API/Window/cancelIdleCallback), [`IdleDeadline`](https://developer.mozilla.org/en-US/docs/Web/API/IdleDeadline))
- [ ] [`TextDecoder`](https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder) polyfill
- [ ] [`TextEncoder`](https://developer.mozilla.org/en-US/docs/Web/API/TextEncoder) polyfill
- [ ] [`Uint8Array.fromBase64`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/fromBase64) polyfill (provided via Rochelle)
- [ ] [`Uint8Array.fromHex`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/fromHex) polyfill (provided via Rochelle)
- [ ] [`Uint8Array.prototype.toBase64`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/toBase64) polyfill (provided via Rochelle)
- [ ] [`Uint8Array.prototype.toHex`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8Array/toHex) polyfill (provided via Rochelle)

## Out-of-scope
### Deno features
- **Bundling** (`Deno.bundle`), for now. Use an external bundler like _ESBuild_, _tdewolff Minify_ or _SWC_, some of which can be directly used on runtimes supporting WebAssembly. May be reversed in the future with optional ESBuild interfacing.
- **Cloud hosting**. _Fly Leaf_ is a compatibility layer, not a hosting provider.
- **HTTP imports**. Unlike `require()` in CommonJS, ESM imports cannot be intercepted at all by solutions like _Fly Leaf_, as such it is solely up to the runtime to support HTTP imports. If the runtime does not support HTTP imports, you'll have to choose among loading bundles via importer ponyfills, vendoring, or registry mirroring.
  - This also means that if the Node.js-compatible runtime itself doesn't offer `NodeModule.registerHooks`, _Fly Leaf_ would be unable to block runtime-native imports like `node:` and `npm:`.
  - If you want to be absolutely certain your codebase does not rely on Node.js, choose any of the following combinations.
    - With _Fly Leaf_: _Deno_, _Ende_, _Txiki.js_.
    - Without _Fly Leaf_: _Ende_.
  - Despite rejecting most, _Ant_ and _Node.js_ still permits a few whitelisted imports allowing Fly Leaf to function, so merely passing on either does not equate Node.js reliance-free.
- `import.meta` polyfilling. `import.meta` needs native runtime support, as _Fly Leaf_ is purely unable to modify the entire `import.meta` object.
  - `import.meta.main`: Check the `IMM` column in the runtime table. Any older version will cause projects relying on its value being truthy break (e.g. ESBuild Deno CLI).
- **Jupyter Notebook**, for now. Until the separate module is ready, please use dedicated Jupyter integration frameworks/libraries.
- **KV Store** (`Deno.openKv`), for now. Use the storage APIs or external databases. May be reversed in the future.
- **Linter** (`Deno.lint`). Use external language servers like _Deno_, _Ende_, `typescript-language-server`, `vstls` or ESLint.
- **Node.js-API Native Addon**. Use FFI or WASM instead.
- **Permissions**. Without native runtime enforcement, permissions checks are likely bypassed easily, as such _Fly Leaf_ does not attempt to perform permission gating and report everything as green-lit instead. If the non-Deno-compatible runtime does offer permission gating, _Fly Leaf_ will bridge it.
- **Sandbox**. Use proper sandboxes, like containers on `runsc`, Sysbox and Bubblewrap instead. _Fly Leaf_ is not and should not be used as a sandbox out-of-the-box. On runtimes like Ende where runtime-native globals can be fully replaced, _Fly Leaf_ can allow _Minuette_-like safer interception **after modification**.
- **Telemetry**. Deno relied on Node.js compatibility to interact with OpenTelemetry via `npm:@opentelemetry`, and its own documentation telemetry APIs are incomplete.
- **TypeScript**. Fly Leaf is not a TypeScript transpiler, use runtimes with native TypeScript support, external bundlers, or TypeScript transpilers instead.