"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Loader2 } from "lucide-react";

interface LoginFormProps {
  defaultEmail?: string;
  onSuccess?: () => void;
}

export function LoginForm({ defaultEmail = "", onSuccess }: LoginFormProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  
  const { login, error: authError } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setLocalError(null);

    try {
      await login(email, password, rememberMe);
      onSuccess?.();
    } catch (err: any) {
      // Error is handled by the auth context
    } finally {
      setIsSubmitting(false);
    }
  };

  const error = localError || authError;

  return (
    <Card className="w-full max-w-md">
      <CardHeader title="Sign in to Decimal" description="Enter your school email and password" />
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-md border border-line bg-pastel-red p-3 text-sm text-pastel-text-red">
              <span className="h-4 w-4 rounded-full border border-line bg-pastel-red" aria-hidden />
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="text-xs font-medium text-muted">
              School email
            </label>
            <Input
              id="email"
              type="email"
              placeholder="principal@school.ac.ke"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label htmlFor="password" className="text-xs font-medium text-muted">
              Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              disabled={isSubmitting}
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isSubmitting}
                className="h-4 w-4 rounded border border-slate-300"
              />
              <span className="text-xs text-muted">Remember me for 30 days</span>
            </label>
            <a href="#" className="text-xs text-primary hover:underline">
              Forgot password?
            </a>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting || !email || !password}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign in"
            )}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-muted">
          Don&apos;t have an account?{" "}
          <a href="/register" className="font-semibold text-primary hover:underline">
            Register your school
          </a>
        </div>
      </CardContent>
    </Card>
  );
}