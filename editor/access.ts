import type { IncomingHttpHeaders } from "node:http"

type Client = {
  method?: string
  headers: IncomingHttpHeaders
  socket: { remoteAddress?: string; localPort?: number }
}

// An editing URL must never give a forwarded or remote request access to disk.
export function localRequest(
  { method, headers, socket }: Client,
  write: boolean
) {
  if (
    !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
      socket.remoteAddress ?? ""
    ) ||
    !["localhost", "127.0.0.1", "[::1]"].some(
      (name) => headers.host === `${name}:${socket.localPort}`
    ) ||
    Object.keys(headers).some(
      (key) => key === "forwarded" || key.startsWith("x-forwarded-")
    )
  )
    return false
  if (!write) return method === "GET"
  return (
    method === "POST" &&
    headers.origin === `http://${headers.host}` &&
    headers["content-type"] === "application/json"
  )
}
