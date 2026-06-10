"use client";

import { SignInMethodDivider } from "@/components/SignInMethodDivider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthActions } from "@convex-dev/auth/react";
import { GitHubLogoIcon } from "@radix-ui/react-icons";
import { toast, Toaster } from "sonner";
import { useState } from "react";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignInPage() {
  const [step, setStep] = useState<"signIn" | "linkSent">("signIn");

  return (
    <div className="flex min-h-screen w-full container my-auto mx-auto">
      <div className="max-w-[384px] mx-auto flex flex-col my-auto gap-4 pb-8">
        {step === "signIn" ? (
          <>
            <h2 className="font-semibold text-2xl tracking-tight">
              Sign in or create an account
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Use GitHub or an email sign-in link to create your So Quoteable
              account and continue to the product.
            </p>
            <SignInWithGitHub />
            <SignInMethodDivider />
            <SignInWithMagicLink handleLinkSent={() => setStep("linkSent")} />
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
              onClick={() => setStep("signIn")}
            >
              Cancel
            </Button>
          </>
        )}
      </div>
    </div>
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
