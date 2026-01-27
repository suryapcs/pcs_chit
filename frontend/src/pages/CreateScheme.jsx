import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "../styles/CreateScheme.css";

const CreateScheme = () => {
  const navigate = useNavigate();

  const [schemeName, setSchemeName] = useState("");
  const [chitAmount, setChitAmount] = useState("");
  const [chitPeriod, setChitPeriod] = useState("");
  const [duration, setDuration] = useState("");
  const [durationAmount, setDurationAmount] = useState("");
  const [error, setError] = useState("");

  const handleCreate = async () => {
    if (
      !schemeName ||
      !chitAmount ||
      !chitPeriod ||
      !duration ||
      !durationAmount
    ) {
      setError("All fields required");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Login expired");
      navigate("/");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost/pcs_chit/backend/create_scheme.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify({
            scheme_name: schemeName,
            chit_amount: chitAmount,
            chit_period: chitPeriod,
            duration,
            duration_amount: durationAmount,
          }),
        }
      );

      const data = await response.json();

      if (data.status) {
        alert("Scheme created successfully");
        navigate("/dashboard");
      } else {
        setError(data.message || "Failed to create scheme");
      }
    } catch (err) {
      console.error(err);
      setError("Server error");
    }
  };

  return (
    <div className="scheme-page">
      <div className="scheme-header">
        <h2>Add New Scheme</h2>
        <div>
          <button className="cancel-btn" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button className="create-btn" onClick={handleCreate}>
            Create
          </button>
        </div>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <div className="scheme-form">
        <div className="form-grid">
          <div>
            <label>Create Scheme Name</label>
            <input
              value={schemeName}
              onChange={(e) => setSchemeName(e.target.value)}
            />
          </div>

          <div>
            <label>Chit Amount</label>
            <input
              value={chitAmount}
              onChange={(e) => setChitAmount(e.target.value)}
            />
          </div>

          <div>
            <label>Type Of Chit Due Period</label>
            <select
              value={chitPeriod}
              onChange={(e) => setChitPeriod(e.target.value)}
            >
              <option value="">Select Chit Period</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          <div>
            <label>Duration</label>
            <input
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>

          <div>
            <label>Duration Amount</label>
            <input
              value={durationAmount}
              onChange={(e) => setDurationAmount(e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateScheme;
