import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { authService } from "@/services/authService";

export default function Login() {
  const navigate = useNavigate();

  if (authService.isAuthenticated()) {
    return <Navigate to="/dashboard" replace />;
  }

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const validateEmail = (value: string) => {
    if (!value.trim()) {
      return "Email address is required.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(value.trim())) {
      return "Please enter a valid email address.";
    }

    return "";
  };

  const validatePassword = (value: string) => {
    if (!value) {
      return "Password is required.";
    }

    if (value.length < 6) {
      return "Password must be at least 6 characters.";
    }

    return "";
  };

  const handleEmailChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = event.target.value;

    setEmail(value);

    // Validate while typing only if an error already exists
    if (emailError) {
      setEmailError(validateEmail(value));
    }
  };

  const handlePasswordChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = event.target.value;

    setPassword(value);

    // Validate while typing only if an error already exists
    if (passwordError) {
      setPasswordError(validatePassword(value));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const emailValidation = validateEmail(email);
    const passwordValidation = validatePassword(password);

    setEmailError(emailValidation);
    setPasswordError(passwordValidation);

    // Stop if validation fails
    if (emailValidation || passwordValidation) {
      return;
    }

    try {
      await authService.login({ email: email.trim(), password });
      navigate("/dashboard");
    } catch (err: any) {
      setPasswordError(err?.message || "Invalid email or password.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
      <Card className="w-full max-w-md border border-slate-200 bg-white p-7 shadow-lg sm:p-9">

        {/* Logo */}
        <div className="mb-6 text-center">
          <img
            src="/blinzone.png"
            alt="Blinzone logo"
            className="mx-auto h-auto w-64 max-w-full"
          />
        </div>

        {/* Heading */}
        <div className="mb-7 text-center">
          <h1 className="text-xl font-semibold text-slate-900">
            Sign in to your account
          </h1>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5"
        >
          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">
              Email address
            </Label>

            <Input
              id="email"
              name="email"
              type="email"
              placeholder="admin@blinzone.com"
              value={email}
              onChange={handleEmailChange}
              autoComplete="email"
              aria-invalid={!!emailError}
              aria-describedby={
                emailError ? "email-error" : undefined
                }
              className={
                emailError
                  ? "border-red-500 focus-visible:ring-red-500"
                  : ""
              }
            />

            {emailError && (
              <p
                id="email-error"
                className="text-xs font-medium text-red-500"
              >
                {emailError}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">
              Password
            </Label>

            <PasswordInput
              id="password"
              name="password"
              placeholder="Enter your password"
              value={password}
              onChange={handlePasswordChange}
              autoComplete="current-password"
              aria-invalid={!!passwordError}
              aria-describedby={
                passwordError
                  ? "password-error"
                  : undefined
              }
              hasError={!!passwordError}
              className={`h-10 rounded-md px-3 py-2 pr-11 text-slate-900 shadow-sm ${
                passwordError
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                  : ""
              }`}
            />

            {passwordError && (
              <p
                id="password-error"
                className="text-xs font-medium text-red-500"
              >
                {passwordError}
              </p>
            )}
          </div>

          {/* Submit */}
          <Button
            type="submit"
            className="h-11 w-full bg-gradient-to-r from-blue-700 to-orange-700 font-semibold shadow-md shadow-blue-900/20 transition hover:from-blue-800 hover:to-orange-800"
          >
            Sign in
          </Button>
        </form>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-slate-400">
          © 2026 Blinzone. All rights reserved.
        </p>
      </Card>
    </main>
  );
}
