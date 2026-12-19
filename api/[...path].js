import { createProxy } from "./_lib/failover.js"

const proxy = createProxy()

export default {
  fetch: (request) => proxy(request),
}
