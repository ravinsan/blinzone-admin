import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";

import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { authService } from "../services/authService";

export default function Login() {
  const navigate = useNavigate();

  if (authService.isAuthenticated()) {
    return <Navigate to="/dashboard" replace />;
  }

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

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
      await authService.login(
        { email: email.trim(), password },
        rememberMe
      );
      navigate("/dashboard");
    } catch (err: any) {
      setPasswordError(err?.message || "Invalid email or password.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
      <Card className="w-full max-w-md border border-slate-200 bg-white p-7 shadow-lg sm:p-9">

        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 grid size-12 place-items-center rounded-xl bg-blue-600 text-xl font-bold text-white shadow-md">
            B
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Blinzone
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Admin Panel
          </p>
        </div>

        {/* Heading */}
        <div className="mb-7 text-center">
          <h2 className="text-xl font-semibold text-slate-900">
            Sign in to your account
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Enter your credentials to continue.
          </p>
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

            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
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
                className={`pr-11 ${
                  passwordError
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }`}
              />

              <button
                type="button"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword((value) => !value)
                }
                className="absolute right-0 top-0 flex h-10 w-11 items-center justify-center text-slate-400 transition-colors hover:text-slate-700"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>

            {passwordError && (
              <p
                id="password-error"
                className="text-xs font-medium text-red-500"
              >
                {passwordError}
              </p>
            )}
          </div>

          {/* Remember + Forgot */}
          <div className="flex items-center justify-between">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-500">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) =>
                  setRememberMe(event.target.checked)
                }
                className="size-4 cursor-pointer rounded border-slate-300 accent-blue-600"
              />

              <span>Remember me</span>
            </label>

            <button
              type="button"
              className="text-sm font-medium text-blue-600 transition-colors hover:text-blue-700"
              onClick={() => {
                alert("Forgot password functionality coming soon.");
              }}
            >
              Forgot password?
            </button>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            className="h-11 w-full bg-blue-600 font-semibold shadow-md shadow-blue-600/20 transition-colors hover:bg-blue-700"
          >
            Sign in
          </Button>
        </form>

        {/* Demo info */}
        <div className="mt-6 flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2.5 text-xs text-blue-700">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />

          <span>
            Demo mode: use any valid email and a password
            containing at least 6 characters.
          </span>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-slate-400">
          © 2026 Blinzone. All rights reserved.
        </p>
      </Card>
    </main>
  );
}
