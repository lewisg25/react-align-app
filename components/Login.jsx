import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../src/useAuth";

const safeRedirect = (path, fallback = "/dashboard") =>
  typeof path === "string" && path.startsWith("/") && !path.startsWith("//")
    ? path
    : fallback;

const MIN_PASSWORD_LENGTH = 8;

const Login = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();
  const [authMode, setAuthMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userName, setUserName] = useState("");
  const [yearsMarried, setYearsMarried] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const redirectPath = safeRedirect(searchParams.get("redirect"));
  const isCreatingAccount = authMode === "create";
  const trimmedEmail = email.trim().toLowerCase();
  const trimmedUserName = userName.trim();
  const trimmedPartnerName = partnerName.trim();

  const switchMode = (nextMode) => {
    setAuthMode(nextMode);
    setError("");
  };

  const validate = () => {
    if (!trimmedEmail) return "Enter your email address.";
    if (!password) return "Enter your password.";
    if (!isCreatingAccount) return "";

    if (password.length < MIN_PASSWORD_LENGTH) {
      return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    if (!trimmedUserName || !trimmedPartnerName || yearsMarried === "") {
      return "Complete all account details.";
    }
    const years = Number(yearsMarried);
    if (!Number.isFinite(years) || years < 0) {
      return "Enter a valid number of years.";
    }
    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const problem = validate();
    if (problem) return setError(problem);

    setError("");
    setIsSubmitting(true);

    try {
      if (isCreatingAccount) {
        await signUp({
          email: trimmedEmail,
          password,
          firstName: trimmedUserName,
          partnerName: trimmedPartnerName,
          yearsMarried: Number(yearsMarried),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        });
        try {
          localStorage.setItem("alignUserName", trimmedUserName);
          localStorage.setItem("alignPartnerName", trimmedPartnerName);
        } catch {
          // Storage unavailable; names still come from the server profile.
        }
      } else {
        await signIn(trimmedEmail, password);
      }
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(
        err.message ||
          (isCreatingAccount
            ? "Could not create your account."
            : "Could not log you in.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-panel">
      <h2>Welcome</h2>
      <p>
        {isCreatingAccount
          ? "Create your account to get started."
          : "Log in with your email and password."}
      </p>

      <form className="email-login-form" onSubmit={handleSubmit}>
        <div className="auth-mode-toggle" aria-label="Choose account action">
          <button
            type="button"
            className={authMode === "login" ? "active" : ""}
            onClick={() => switchMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            className={authMode === "create" ? "active" : ""}
            onClick={() => switchMode("create")}
          >
            Create account
          </button>
        </div>

        <div className="auth-form-grid">
          <label htmlFor="email-login">Email</label>
          <input
            id="email-login"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            disabled={isSubmitting}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={
              isCreatingAccount
                ? `At least ${MIN_PASSWORD_LENGTH} characters`
                : "Your password"
            }
            autoComplete={isCreatingAccount ? "new-password" : "current-password"}
            minLength={isCreatingAccount ? MIN_PASSWORD_LENGTH : undefined}
            disabled={isSubmitting}
            required
          />

          {isCreatingAccount && (
            <>
              <label htmlFor="user-name">Your name</label>
              <input
                id="user-name"
                type="text"
                value={userName}
                onChange={(event) => setUserName(event.target.value)}
                placeholder="Your name"
                autoComplete="given-name"
                required
              />

              <label htmlFor="partner-name">Partner name</label>
              <input
                id="partner-name"
                type="text"
                value={partnerName}
                onChange={(event) => setPartnerName(event.target.value)}
                placeholder="Your partner's name"
                autoComplete="off"
                required
              />

              <label htmlFor="years-married">
                How many years have you been married?
              </label>
              <input
                id="years-married"
                type="number"
                min="0"
                max="80"
                step="1"
                value={yearsMarried}
                onChange={(event) => setYearsMarried(event.target.value)}
                placeholder="0"
                required
              />
            </>
          )}
        </div>

        <button type="submit" className="btn-submit" disabled={isSubmitting}>
          {isCreatingAccount ? "Create account" : "Log in"}
        </button>
      </form>

      {isSubmitting && <p className="auth-status">Working on it...</p>}
      {error && <p className="auth-error">{error}</p>}
    </div>
  );
};

export default Login;

