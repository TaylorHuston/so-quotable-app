"use client";

import { SignInMethodDivider } from "@/components/SignInMethodDivider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthActions } from "@convex-dev/auth/react";
import { GitHubLogoIcon } from "@radix-ui/react-icons";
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
};

export default function SignInPage() {
  const [step, setStep] = useState<"password" | "magicLink" | "linkSent">(
    "password",
  );

  return (
    <div className="container mx-auto flex min-h-screen w-full px-4">
      <div className="mx-auto my-auto flex w-full max-w-[420px] flex-col gap-4 pb-8">
        {step === "password" ? (
          <>
            <h2 className="font-semibold text-2xl tracking-tight">
              Sign in or create an account
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Create an account with email and password, sign in with GitHub,
              or use an email link as a fallback.
            </p>
            <SignInWithPassword />
            <SignInMethodDivider />
            <SignInWithGitHub />
            <Button
              className="self-center p-0"
              variant="link"
              type="button"
              onClick={() => setStep("magicLink")}
            >
              Send email link instead
            </Button>
            <Toaster />
          </>
        ) : step === "magicLink" ? (
          <>
            <h2 className="font-semibold text-2xl tracking-tight">
              Send a sign-in link
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Email links are available as a fallback if you do not want to use
              a password.
            </p>
            <SignInWithMagicLink handleLinkSent={() => setStep("linkSent")} />
            <Button
              className="p-0 self-start"
              variant="link"
              onClick={() => setStep("password")}
            >
              Back to password sign-in
            </Button>
          </>
        ) : (
          <>
            <h2 className="font-semibold text-2xl tracking-tight">
              Check your email
            </h2>
            <p>
              A sign-in link has been sent to your email address. Open it to
              finish signing in to So Quoteable.
            </p>
            <Button
              className="p-0 self-start"
              variant="link"
              onClick={() => setStep("password")}
            >
              Cancel
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function SignInWithPassword() {
  const { signIn } = useAuthActions();
  const router = useRouter();
  const [mode, setMode] = useState<PasswordMode>("signUp");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSignUp = mode === "signUp";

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
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const validation = validate(formData);

        if (Object.keys(validation.errors).length > 0) {
          setErrors(validation.errors);
          return;
        }

        setErrors({});
        setIsSubmitting(true);
        signIn("password", {
          flow: mode,
          email: validation.email,
          password: validation.password,
          redirectTo: "/product",
        })
          .then(() => {
            router.push("/product");
          })
          .catch(() => {
            setIsSubmitting(false);
            toast.error(
              isSignUp
                ? "Could not create that account. Try again."
                : "Could not sign in with that email and password.",
            );
          });
      }}
      noValidate
    >
      <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
        <Button
          type="button"
          variant={isSignUp ? "default" : "ghost"}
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
          onChange={() => {
            if (errors.email) {
              setErrors((current) => ({ ...current, email: undefined }));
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
          onChange={() => {
            if (errors.password) {
              setErrors((current) => ({ ...current, password: undefined }));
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
            onChange={() => {
              if (errors.confirmPassword) {
                setErrors((current) => ({
                  ...current,
                  confirmPassword: undefined,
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

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting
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

function SignInWithGitHub() {
  const { signIn } = useAuthActions();
  return (
    <Button
      className="flex-1"
      variant="outline"
      type="button"
      onClick={() => void signIn("github", { redirectTo: "/product" })}
    >
      <GitHubLogoIcon className="mr-2 h-4 w-4" /> GitHub
    </Button>
  );
}

function SignInWithMagicLink({
  handleLinkSent,
}: {
  handleLinkSent: () => void;
}) {
  const { signIn } = useAuthActions();
  const [emailError, setEmailError] = useState("");
  return (
    <form
      className="flex flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const email = formData.get("email")?.toString().trim() ?? "";

        if (!emailPattern.test(email)) {
          setEmailError("Enter a valid email address.");
          return;
        }

        setEmailError("");
        formData.set("email", email);
        formData.set("redirectTo", "/product");
        signIn("resend", formData)
          .then(handleLinkSent)
          .catch(() => {
            toast.error("Could not send sign-in link");
          });
      }}
      noValidate
    >
      <label htmlFor="email">Email</label>
      <Input
        name="email"
        id="email"
        type="email"
        className="mb-2"
        autoComplete="email"
        aria-describedby={emailError ? "email-error" : undefined}
        aria-invalid={emailError ? "true" : undefined}
        onChange={() => {
          if (emailError) {
            setEmailError("");
          }
        }}
      />
      {emailError ? (
        <p id="email-error" className="mb-4 text-sm text-destructive">
          {emailError}
        </p>
      ) : (
        <p className="mb-4 text-sm text-muted-foreground">
          We will send you a secure sign-in link.
        </p>
      )}
      <Button type="submit">Send sign-in link</Button>
      <Toaster />
    </form>
  );
}
