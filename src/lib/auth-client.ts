"use client";

import { createAuthClient } from "better-auth/react";

/** Client do Better Auth (browser). A tela de login/logout usa signIn/signOut. */
export const authClient = createAuthClient();

export const { signIn, signOut, useSession } = authClient;
