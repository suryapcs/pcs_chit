import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";
import loginImg from "../assets/Login.jpeg";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Email & Password required");
      return;
    }

    try {
      const response = await fetch("http://localhost/pcs_chit/backend/login.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.status) {
        localStorage.setItem("token", data.token);
        navigate("/dashboard");
      } else {
        setError(data.message || "Invalid credentials");
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong!");
    }
  };

  useEffect(() => {
    if (localStorage.getItem("token")) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  return (
    <div className="login-wrapper">
      <div className="login-card">
        {/* LEFT */}
        <div className="login-form">
          <div className="tabs">
            <span className="active">Login</span>
            <span>Sign up</span>
          </div>

          <input
            type="text"
            placeholder="Email or phone number"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && <p className="error-text">{error}</p>}

          <div className="actions">
            <span className="forgot">Forgot your password?</span>
            <button onClick={handleLogin}>Login</button>
          </div>
        </div>

        {/* RIGHT */}
        <div className="login-illustration">
          <img src={loginImg} alt="Login" />
        </div>
      </div>
    </div>
  );
};

export default Login;
