import { handle } from "../../src/api.js";
export const onRequest = ({ request, env, waitUntil }) => handle(request, env, { waitUntil });
