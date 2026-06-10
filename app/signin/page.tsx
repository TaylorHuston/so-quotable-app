"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import { toast, Toaster } from "sonner";
import { useState } from "react";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const minimumPasswordLength = 8;

type PasswordMode = "signUp" | "signIn";
type FormErrors = {
  email?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
};

type SubmitStatus = "idle" | "submitting" | "redirecting";

export default function SignInPage() {
  return (
    <div className="container mx-auto flex min-h-screen w-full px-4">
      <div className="mx-auto my-auto flex w-full max-w-[420px] flex-col gap-4 pb-8">
        <h2 className="font-semibold text-2xl tracking-tight">
          Sign in or create an account
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Create an account or sign in with your email address and password.
        </p>
        <SignInWithPassword />
        <Toaster />
      </div>
    </div>
  );
}

function SignInWithPassword() {
  const { signIn } = useAuthActions();
  const router = useRouter();
  const [mode, setMode] = useState<PasswordMode>("signUp");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>("idle");
  const isSignUp = mode === "signUp";
  const isBusy = submitStatus !== "idle";

  function validate(formData: FormData) {
    const email = formData.get("email")?.toString().trim() ?? "";
    const password = formData.get("password")?.toString() ?? "";
    const confirmPassword =
      formData.get("confirmPassword")?.toString() ?? "";
    const nextErrors: FormErrors = {};

    if (!emailPattern.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (password.length < minimumPasswordLength) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    if (isSignUp && password !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords must match.";
    }

    return { email, password, errors: nextErrors };
  }

  return (
    <form
      action="/signin"
      className="flex flex-col gap-3"
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const validation = validate(formData);

        if (Object.keys(validation.errors).length > 0) {
          setErrors(validation.errors);
          setSubmitStatus("idle");
          return;
        }

        setErrors({});
        setSubmitStatus("submitting");
        signIn("password", {
          flow: mode,
          email: validation.email,
          password: validation.password,
          redirectTo: "/generator",
        })
          .then(async (result) => {
            if (!result.signingIn) {
              setSubmitStatus("idle");
              setErrors({
                form: "We could not finish signing you in. Try again.",
              });
              return;
            }

            setSubmitStatus("redirecting");
            const sessionReady = await waitForProtectedRoute();

            if (!sessionReady) {
              setSubmitStatus("idle");
              setErrors({
                form: "Your account was submitted, but the session did not finish. Try signing in with that email and password.",
              });
              return;
            }

            router.replace("/generator");
          })
          .catch((error) => {
            const message = getAuthErrorMessage(error, isSignUp);
            setSubmitStatus("idle");
            setErrors({ form: message });
            toast.error(message);
          });
      }}
      noValidate
    >
      <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
        <Button
          type="button"
          variant={isSignUp ? "default" : "ghost"}
          disabled={isBusy}
          onClick={() => {
            setMode("signUp");
            setErrors({});
          }}
        >
          Create
        </Button>
        <Button
          type="button"
          variant={!isSignUp ? "default" : "ghost"}
          disabled={isBusy}
          onClick={() => {
            setMode("signIn");
            setErrors({});
          }}
        >
          Sign in
        </Button>
      </div>

      <h3 className="text-lg font-medium">
        {isSignUp ? "Create an account" : "Welcome back"}
      </h3>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password-email">Email address</label>
        <Input
          name="email"
          id="password-email"
          type="email"
          autoComplete="email"
          aria-describedby={errors.email ? "password-email-error" : undefined}
          aria-invalid={errors.email ? "true" : undefined}
          disabled={isBusy}
          onChange={() => {
            if (errors.email || errors.form) {
              setErrors((current) => ({
                ...current,
                email: undefined,
                form: undefined,
              }));
            }
          }}
        />
        {errors.email ? (
          <p id="password-email-error" className="text-sm text-destructive">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password">Password</label>
        <Input
          name="password"
          id="password"
          type="password"
          autoComplete={isSignUp ? "new-password" : "current-password"}
          aria-describedby={errors.password ? "password-error" : undefined}
          aria-invalid={errors.password ? "true" : undefined}
          disabled={isBusy}
          onChange={() => {
            if (errors.password || errors.form) {
              setErrors((current) => ({
                ...current,
                password: undefined,
                form: undefined,
              }));
            }
          }}
        />
        {errors.password ? (
          <p id="password-error" className="text-sm text-destructive">
            {errors.password}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Use at least {minimumPasswordLength} characters.
          </p>
        )}
      </div>

      {isSignUp ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirm-password">Confirm password</label>
          <Input
            name="confirmPassword"
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            aria-describedby={
              errors.confirmPassword ? "confirm-password-error" : undefined
            }
            aria-invalid={errors.confirmPassword ? "true" : undefined}
            disabled={isBusy}
            onChange={() => {
              if (errors.confirmPassword || errors.form) {
                setErrors((current) => ({
                  ...current,
                  confirmPassword: undefined,
                  form: undefined,
                }));
              }
            }}
          />
          {errors.confirmPassword ? (
            <p id="confirm-password-error" className="text-sm text-destructive">
              {errors.confirmPassword}
            </p>
          ) : null}
        </div>
      ) : null}

      {errors.form ? (
        <p role="alert" className="text-sm text-destructive">
          {errors.form}
        </p>
      ) : null}

      {submitStatus === "redirecting" ? (
        <p role="status" className="text-sm text-muted-foreground">
          {isSignUp
            ? "Account created. Preparing So Quoteable..."
            : "Signed in. Preparing So Quoteable..."}
        </p>
      ) : null}

      <Button type="submit" disabled={isBusy}>
        {submitStatus !== "idle"
          ? isSignUp
            ? "Creating account..."
            : "Signing in..."
          : isSignUp
            ? "Create account"
            : "Sign in"}
      </Button>
    </form>
  );
}

async function waitForProtectedRoute() {
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const response = await fetch("/generator", {
      cache: "no-store",
      redirect: "manual",
    });

    if (response.ok) {
      return true;
    }

    await new Promise((resolve) => window.setTimeout(resolve, 250));
  }

  return false;
}

function getAuthErrorMessage(error: unknown, isSignUp: boolean) {
  const rawMessage = error instanceof Error ? error.message.toLowerCase() : "";

  if (isSignUp && rawMessage.includes("already")) {
    return "An account already exists for that email. Switch to Sign in to continue.";
  }

  if (!isSignUp && rawMessage.includes("invalid")) {
    return "That email and password did not match an account.";
  }

  return isSignUp
    ? "Could not create that account. Try again or switch to Sign in."
    : "Could not sign in with that email and password.";
}
