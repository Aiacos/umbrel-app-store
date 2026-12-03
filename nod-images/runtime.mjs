// Serves Nod's own filtered Docker proxy on a unix socket instead of TCP 2375,
// so only the Nod server, which shares this socket's folder, can reach it.
import { chmodSync, chownSync, rmSync } from 'node:fs';
import { createRuntimeProxy } from './docker-proxy.mjs';

const path = process.env.NOD_RUNTIME_SOCKET || '/run/nod/runtime.sock';
const owner = Number(process.env.NOD_RUNTIME_SOCKET_UID || 1000);

rmSync(path, { force: true });
const gateway = createRuntimeProxy();
gateway.listen(path, () => {
  chownSync(path, owner, owner);
  chmodSync(path, 0o600);
  console.log(`Nod runtime proxy listening on ${path}`);
});
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => gateway.close(() => process.exit(0)));
