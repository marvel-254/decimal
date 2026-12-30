"use client";

import { useState } from "react";
import { AlertCircle, GraduationCap, Loader2, Lock, Mail } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

interface LoginFormProps {
  defaultEmail?: string;
  onSuccess?: () => void;
}

export function LoginForm({ defaultEmail = "", onSuccess }: LoginFormProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, error: authError } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await login(email, password, rememberMe);
      onSuccess?.();
    } catch {
      // Error is handled by the auth context
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader
        icon={<GraduationCap className="h-5 w-5" strokeWidth={2.5} aria-hidden />}
        title="Sign in to Decimal"
        description="Enter your school email and password."
      />
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {authError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[20px] bg-pastel-red p-4 text-sm font-bold text-pastel-text-red shadow-clay-pressed-sm"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {authError}
            </div>
          )}

          <Input
            label="School email"
            id="email"
            name="email"
            type="email"
            placeholder="principal@school.ac.ke"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            disabled={isSubmitting}
            leftIcon={<Mail className="h-4 w-4" aria-hidden />}
          />

          <Input
            label="Password"
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            disabled={isSubmitting}
            leftIcon={<Lock className="h-4 w-4" aria-hidden />}
          />

          <div className="flex items-center justify-between gap-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isSubmitting}
                className="h-5 w-5 rounded-[6px] accent-[#7C3AED]"
              />
              <span className="text-sm text-muted">Remember me for 30 days</span>
            </label>
            <a href="#" className="text-sm font-bold text-primary hover:text-primary-dark">
              Forgot password?
            </a>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting || !email || !password}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Signing in…
              </>
            ) : (
              "Sign in"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
