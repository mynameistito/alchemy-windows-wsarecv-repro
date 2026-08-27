# Alchemy Windows dual-stack proxy WSARecv reproduction

Minimal Cloudflare Worker that reproduces this error during `alchemy dev` on
Windows:

```text
workerd/server/server.c++:6231: error: Uncaught exception:
kj/async-io-win32.c++:376: failed: WSARecv(): #64
The specified network name is no longer available.
```

The Worker still starts and serves requests. The exception is emitted by the
Alchemy-managed front proxy during startup, before any user request.

## Reproduce

Requirements: Windows, Bun, and a Cloudflare account authenticated for Alchemy.

```powershell
bun install
bun run dev --profile <profile>
```

Expected startup includes:

```text
[Worker] Started in 159ms
workerd/server/server.c++:6231: error: Uncaught exception: kj/async-io-win32.c++:376: failed: WSARecv(): #64 The specified network name is no longer available.
[Worker] ready at http://localhost:14337
```

The endpoint remains healthy:

```powershell
Invoke-WebRequest http://localhost:14337
# StatusCode: 200
# Content: ok
```

## Passing control

Add an explicit IPv4 host to `dev` in `alchemy.run.ts`:

```ts
dev: {
  host: "127.0.0.1",
  port: 14337,
  strictPort: true,
},
```

With that one change, the exception is not emitted. This was tested by waiting
for the Worker to become ready, requesting it successfully, and monitoring
stderr before stopping the process.

The default path creates Alchemy's dual-stack front proxy on `127.0.0.1` and
`::1`, then replaces the internal `127.0.0.1` controller URL with `localhost`.
On this machine Bun resolves that request through `::1`, after which the proxy's
`workerd` process reports the socket teardown as `WSARecv #64`.

A second control kept both listeners enabled and changed only Alchemy's internal
controller URL back to `127.0.0.1`. That also removed the exception, so binding
the IPv6 listener itself is not the trigger.

## Tested versions

- Windows 11
- Bun 1.4.0
- Node.js 24.18.0
- `alchemy@2.0.0-beta.74`
- Alchemy's bundled `workerd@1.20260704.1`
