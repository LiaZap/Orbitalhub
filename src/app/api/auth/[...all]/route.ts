import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";

/** Endpoints do Better Auth (sign-in, sign-out, session, etc.). */
export const { POST, GET } = toNextJsHandler(auth);
