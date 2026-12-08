import React, { useState } from "react";
import { apiFetch, ApiError } from "../lib/api";
import "../App.css";
import { useAuth } from "../auth/useAuth";
import { useNavigate } from "react-router";
import { ROLE_PATHS } from "../auth/roles";

function LoginPage() {
  //SigIn
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  //SignUp
  const [fullname, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [registered, setRegistered] = useState(false);
  //States
  const [error, setError] = useState("");
  //const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [confimPassword, setConfirmPassword] = useState("");
  //Auth
  const { profile, login /*logout*/ } = useAuth();
  //Nav
  const navigate = useNavigate();

  const changeMode = (newMode: "login" | "register") => {
    setError("");
    setMode(newMode);
    setRegistered(false);
  };
  function resetFields() {
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setPhone("");
    setName("");
  }
  async function signIn(email: string, password: string): Promise<boolean> {
    try {
      const responce = await login(email, password);

      const path = ROLE_PATHS[responce.role];
      if (path === undefined) {
        setError("Unknown role");
        return false;
      }
      navigate(path);

      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Something went wrong. Please try again");
      }
      return false;
    } finally {
      setLoading(false);
    }
  }

  const submitFormSignIn = async (
    event: React.SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setLoading(true);
    const logginIn = await signIn(email, password);
    if (logginIn) {
      resetFields();
    }
  };
  const submitFormRegister = async (
    event: React.SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (password !== confimPassword) {
      setError("Passwords not matching");
      return;
    }
    setLoading(true);
    try {
      await apiFetch("/api/auth/register", {
        method: "POST",
        body: { fullname, email, phone, password },
      });
      setRegistered(true);
      const loggedIn = await signIn(email, password);
      if (loggedIn) {
        resetFields();
      } else {
        setMode("login");
        setError("");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Something went wrong. Please try again");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page">
        <div className="header">
          {mode === "login" ? <h1>Welcome back</h1> : <h1>Join us today</h1>}
        </div>
        <div className={mode === "register" ? "card swapped" : "card"}>
          <div className="card-form">
            <h1 className="title">Create Account</h1>
            <form onSubmit={submitFormRegister}>
              <div className="field">
                <label htmlFor="fullname">Full Name</label>
                <input
                  id="fullname"
                  type="text"
                  value={fullname}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="registeremail">Email</label>
                <input
                  id="registeremail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="registerpassword">Password</label>
                <input
                  id="registerpassword"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="confirmpassword">Confirm password</label>
                <input
                  id="confirmpassword"
                  type="password"
                  value={confimPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              {error && (
                <p className="error-message" role="alert">
                  {error}
                </p>
              )}
              {registered && <p className="success">Registered successfully</p>}
              <button
                type="submit"
                className="submit-button"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create an Account"}
              </button>
            </form>
            <button type="button" onClick={() => changeMode("login")}>
              Already have an account? Sign in
            </button>
          </div>

          <div className="card-form">
            <h1 className="title">Sign In</h1>
            <p className="subtitle">Enter your details</p>

            <form onSubmit={submitFormSignIn}>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error && (
                <p className="error-message" role="alert">
                  {error}
                </p>
              )}
              {profile && (
                <p className="success">
                  Role:{profile.role} FullName: {profile.fullName}{" "}
                </p>
              )}
              {registered && profile === null && (
                <p>Account created. Please sign in.</p>
              )}
              <button
                type="submit"
                className="submit-button"
                disabled={loading}
              >
                {loading ? "Signing In..." : "Sign In"}
              </button>
              <button type="button" onClick={() => changeMode("register")}>
                No account? Register
              </button>
            </form>
          </div>

          <div className="card-visual">
            <h2>Ride with us</h2>
            <p>It's a journey not a ride</p>
            <button
              type="button"
              className="panel-button"
              onClick={() =>
                changeMode(mode === "login" ? "register" : "login")
              }
            >
              {mode === "login" ? "Register" : "Sign in"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default LoginPage;
