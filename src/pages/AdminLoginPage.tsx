import { useState, type FormEvent } from "react";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!supabase) {
      setError("The administration portal is not configured yet.");
      return;
    }
    setBusy(true);
    const { data, error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (loginError || !data.user) {
      setError(
        "Sign-in failed. Check your credentials or contact the site administrator.",
      );
      setBusy(false);
      return;
    }
    const { data: permitted, error: permissionError } = await supabase.rpc(
      "has_permission",
      { permission_key: "admin.access" },
    );
    if (permissionError || permitted !== true) {
      await supabase.auth.signOut();
      setError(
        "This account is not authorised to access the administration portal.",
      );
      setBusy(false);
      return;
    }
    navigate("/admin", { replace: true });
    setBusy(false);
  }
  return (
    <main className="login-page">
      <div className="login-card">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} /> Back to website
        </Link>
        <span className="login-icon">
          <LockKeyhole size={21} />
        </span>
        <span className="eyebrow">SCSN UNILAG · ADMINISTRATION</span>
        <h1>Welcome back.</h1>
        <p>Sign in with an authorised administrator account.</p>
        {!isSupabaseConfigured && (
          <div className="form-alert">
            Set the Supabase environment variables to enable administrator
            sign-in.
          </div>
        )}
        {error && (
          <div className="form-alert" role="alert">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <label>
            Email address
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <button
            className="button button-green login-submit"
            disabled={busy || !isSupabaseConfigured}
          >
            {busy ? "Signing in…" : "Sign in securely"}
          </button>
        </form>
        <small>
          Administrator accounts are provisioned by the department. Public
          registration is disabled.
        </small>
      </div>
      <div className="login-credit">
        BUILT AND POWERED BY THE SYNERGISTS... 26/27 EXECUTIVE SESSION.
      </div>
    </main>
  );
}
