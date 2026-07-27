import "server-only";

import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { after } from "next/server";

import { db } from "@/lib/db";
import { authSchema } from "@/lib/db/schema";
import { getServerEnv } from "@/lib/env/server";

import { writeAuthAuditEvent } from "./audit";
import { sendTransactionalEmail } from "./email";
import { hashPassword, verifyPassword } from "./password";

const env = getServerEnv();
const production = process.env.NODE_ENV === "production";

export const auth = betterAuth({
  appName: "Resume Builder",
  baseURL: env.BETTER_AUTH_URL ?? env.APP_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: [
    env.APP_URL,
    env.BETTER_AUTH_URL ?? env.APP_URL,
    "http://localhost:3000",
    "https://*.vercel.app",
  ],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: authSchema,
  }),
  user: {
    additionalFields: {
      role: {
        type: ["user", "admin"],
        required: false,
        defaultValue: "user",
        input: false,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
    maxPasswordLength: 128,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: 30 * 60,
    password: {
      hash: hashPassword,
      verify: verifyPassword,
    },
    sendResetPassword: async ({ user, url }) => {
      after(() =>
        sendTransactionalEmail({
          to: user.email,
          subject: "Reset your Resume Builder password",
          heading: "Reset your password",
          message:
            "Use the secure link below to choose a new password. The link expires in 30 minutes.",
          actionLabel: "Reset password",
          actionUrl: url,
        }),
      );
    },
    onPasswordReset: async ({ user }) => {
      await writeAuthAuditEvent({
        action: "auth.password_reset",
        userId: user.id,
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: false,
    expiresIn: 30 * 60,
    sendVerificationEmail: async ({ user, url }) => {
      after(() =>
        sendTransactionalEmail({
          to: user.email,
          subject: "Verify your Resume Builder email",
          heading: "Verify your email",
          message:
            "Confirm that this email belongs to you before signing in to your Resume Builder account.",
          actionLabel: "Verify email",
          actionUrl: url,
        }),
      );
    },
  },
  session: {
    expiresIn: 7 * 24 * 60 * 60,
    updateAge: 24 * 60 * 60,
  },
  verification: {
    storeIdentifier: "hashed",
  },
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": {
        window: 60,
        max: 10,
      },
      "/sign-up/email": {
        window: 60,
        max: 5,
      },
      "/request-password-reset": {
        window: 60,
        max: 5,
      },
      "/send-verification-email": {
        window: 60,
        max: 5,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await writeAuthAuditEvent({
            action: "auth.signup",
            userId: user.id,
          });
        },
      },
    },
    session: {
      create: {
        after: async (session) => {
          await writeAuthAuditEvent({
            action: "auth.login_success",
            userId: session.userId,
          });
        },
      },
      delete: {
        after: async (session) => {
          await writeAuthAuditEvent({
            action: "auth.session_deleted",
            userId: session.userId,
          });
        },
      },
    },
  },
  advanced: {
    database: {
      generateId: "uuid",
    },
    useSecureCookies: production,
    cookiePrefix: "resume_builder",
    cookies: {
      session_token: {
        name: production ? "__Host-resume_session" : "resume_session",
        attributes: {
          httpOnly: true,
          secure: production,
          sameSite: "lax",
          path: "/",
        },
      },
    },
    backgroundTasks: {
      handler: (promise) => {
        after(() => promise);
      },
    },
  },
});

export type AuthSession = typeof auth.$Infer.Session;
