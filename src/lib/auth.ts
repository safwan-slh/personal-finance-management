import { APIError, betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";
import {
  sendAccountVerificationEmail,
  sendPasswordResetEmail,
} from "@/lib/email";
import { logger } from "@/lib/logger";

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
const requireEmailVerification =
  process.env.REQUIRE_EMAIL_VERIFICATION === "true";

export const isGoogleOAuthEnabled = Boolean(
  googleClientId && googleClientSecret
);

export const auth = betterAuth({
  appName: process.env.NEXT_PUBLIC_APP_NAME || "Personal Finance Management",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  advanced: {
    database: {
      generateId: "uuid",
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    requireEmailVerification,
    async sendResetPassword({ user, url }) {
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl: url,
      });
    },
  },
  emailVerification: {
    sendOnSignUp: requireEmailVerification,
    autoSignInAfterVerification: true,
    async sendVerificationEmail({ user, url }) {
      await sendAccountVerificationEmail({
        to: user.email,
        name: user.name,
        verificationUrl: url,
      });
    },
  },
  socialProviders: isGoogleOAuthEnabled
    ? {
        google: {
          clientId: googleClientId!,
          clientSecret: googleClientSecret!,
        },
      }
    : undefined,
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "USER",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "ACTIVE",
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh session every 24 hours
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // 5 minutes
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          try {
            await prisma.userPreference.upsert({
              where: { userId: user.id },
              update: {},
              create: {
                userId: user.id,
                language: "th",
                currency: "THB",
                timezone: "Asia/Bangkok",
                dateFormat: "DD/MM/YYYY",
                theme: "SYSTEM",
              },
            });
          } catch (error) {
            logger.error("Failed to create default user preferences", {
              operation: "auth.user.create.after",
              userId: user.id,
              errorName: error instanceof Error ? error.name : typeof error,
            });
          }
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { status: true },
          });

          if (!user || user.status !== "ACTIVE") {
            throw new APIError("FORBIDDEN", {
              message: "บัญชีนี้ถูกระงับหรือไม่สามารถใช้งานได้",
            });
          }

          return { data: session };
        },
      },
    },
  },
  plugins: [nextCookies()],
});

export type AuthSession = typeof auth.$Infer.Session;
