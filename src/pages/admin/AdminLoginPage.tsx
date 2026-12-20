import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, ArrowRight, ShieldAlert, MailCheck, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import {
  loginWithEmail,
  loginWithGoogle,
  logoutAdmin,
  sendAdminVerificationEmail,
} from '../../services/authService';
import { SeoHead } from '../../components/common/SeoHead';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Button, Input } from '../../components/ui/GlassPrimitives';

export function AdminLoginPage() {
  const { user, authReady, isAdmin, adminChecking, refreshAdminStatus } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showEmailSetupTip, setShowEmailSetupTip] = useState(false);

  if (authReady && !adminChecking && user && isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setShowEmailSetupTip(false);
    setLoading(true);
    try {
      await loginWithEmail(email, password);
      const ok = await refreshAdminStatus();
      if (ok) {
        toast({ title: 'Welcome back to GROKY Store', variant: 'success' });
        navigate('/admin/dashboard', { replace: true });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      if (msg.includes('operation-not-allowed') || msg.includes('auth/admin-restricted-operation')) {
        setShowEmailSetupTip(true);
        setError(
          'Email/Password sign-in is not yet enabled in your Firebase Console. Enable Email/Password under Authentication → Sign-in method, or use Authorized Google Sign-In below.'
        );
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await loginWithGoogle();
      const ok = await refreshAdminStatus();
      if (ok) {
        toast({ title: 'Signed in to GROKY Store', variant: 'success' });
        navigate('/admin/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    try {
      await sendAdminVerificationEmail(user);
      toast({
        title: 'Verification email sent',
        description: 'Verify your email address, then click Refresh Access.',
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Unable to send verification email',
        description: err instanceof Error ? err.message : 'Try again later.',
        variant: 'error',
      });
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#080808] px-4 py-12 text-white">
      <SeoHead
        title="Admin Sign In — GROKY"
        description="Restricted store administration access"
        noIndex={true}
      />

      <div className="w-full max-w-md rounded-3xl border border-white/[0.12] bg-white/[0.04] p-7 backdrop-blur-xl sm:p-9">
        <div className="flex items-center justify-between">
          <Link to="/" className="transition-opacity hover:opacity-90">
            <BrandLogo size="md" />
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
            <Lock className="h-3.5 w-3.5" />
            <span>Admin Access</span>
          </span>
        </div>

        <h1 className="mt-6 font-display text-2xl font-bold text-white">
          Store Console
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Authorized administrators only. Public registration is disabled.
        </p>

        {/* Signed in but not authorized / unverified */}
        {authReady && !adminChecking && user && !isAdmin && (
          <div className="mt-6 space-y-4 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <div>
                <p className="font-semibold text-white">
                  Signed in as {user.email}
                </p>
                {!user.emailVerified ? (
                  <p className="mt-1 text-zinc-300">
                    Your email address is not verified yet. Security rules require verified email status for admin access.
                  </p>
                ) : (
                  <p className="mt-1 text-zinc-300">
                    This account is not on the GROKY admin allowlist (<code className="font-mono-tabular">admins/{user.uid}</code>).
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {!user.emailVerified && (
                <>
                  <Button type="button" size="sm" variant="primary" onClick={handleResendVerification}>
                    <MailCheck className="h-3.5 w-3.5" />
                    <span>Send Verification</span>
                  </Button>
                  <Button type="button" size="sm" variant="secondary" onClick={refreshAdminStatus}>
                    <span>Refresh Access</span>
                  </Button>
                </>
              )}
              <Button type="button" size="sm" variant="secondary" onClick={() => logoutAdmin()}>
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </Button>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs leading-relaxed text-red-200">
            {error}
          </div>
        )}

        {showEmailSetupTip && (
          <div className="mt-3 rounded-xl border border-white/12 bg-white/[0.03] p-3.5 text-xs leading-relaxed text-zinc-300">
            To enable Email/Password login: open Firebase Console → Authentication → Sign-in method → enable <strong>Email/Password</strong>, then add your admin user under Users.
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-2 block text-xs font-medium text-zinc-300">
              Admin Email
            </label>
            <Input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@groky.studio"
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-2 block text-xs font-medium text-zinc-300">
              Password
            </label>
            <Input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
            <span>{loading ? 'Signing in...' : 'Sign In with Email'}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs text-zinc-500">
          <div className="h-px flex-1 bg-white/10" />
          <span>or</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <Button
          type="button"
          variant="secondary"
          size="lg"
          className="w-full"
          onClick={handleGoogleLogin}
          disabled={loading}
        >
          <span>Continue with Google (Verified Admin)</span>
        </Button>

        <div className="mt-6 text-center">
          <Link to="/" className="text-xs text-zinc-500 hover:text-zinc-300">
            ← Return to public GROKY site
          </Link>
        </div>
      </div>
    </div>
  );
}
