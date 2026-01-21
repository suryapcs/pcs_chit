import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";
import loginImg from "../assets/Secure Login.png";
import avatar from "../assets/Avatar.png";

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
      const response = await fetch("http://localhost/backend/login.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

    //    console.log("Response raw:", response); 
       const data = await response.json();
    //   console.log("Response data:", data);

      if (data.status) {
        // Store token in localStorage
        localStorage.setItem("token", data.token);
        localStorage.setItem("email", email); // optional
        navigate("/dashboard"); // redirect to dashboard
      } else {
        setError(data.message);
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong, try again!");
    }
  };

  return (
    <div className="login-container">
      {/* LEFT */}
      <div className="login-left">
        <img src={loginImg} alt="Login Illustration" />
      </div>

      {/* RIGHT */}
      <div className="login-right">
        <div className="avatar">
          <img src={avatar} alt="User" />
        </div>

        <h2>WELCOME</h2>

        <div className="input-group">
          <input
            type="text"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="input-group">
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <div className="forgot">
          <span>Forgot Password?</span>
        </div>

        <button className="login-btn" onClick={handleLogin}>
          LOGIN
        </button>
      </div>
    </div>
  );
};

export default Login;
