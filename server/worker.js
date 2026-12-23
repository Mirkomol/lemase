import { handle } from "./api.js";
// Only Sites dispatch sets these identity headers. Local development uses a separate adapter.
function identity(req) {
  const id = req.headers.get("oai-authenticated-user-id");
  const email = req.headers.get("oai-authenticated-user-email");
  return id && email ? { id, email } : null;
}
export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname.startsWith("/api/"))
      return handle(req, env, identity);
    return env.ASSETS.fetch(req);
  },
};
