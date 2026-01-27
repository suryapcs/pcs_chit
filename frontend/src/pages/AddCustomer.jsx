import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "../styles/AddCustomer.css";

const AddCustomer = () => {
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [aadhar, setAadhar] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");

  const handleCreate = async () => {
    if (!customerName || !phone || !aadhar || !address) {
      setError("All fields required");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Login expired, please login again");
      navigate("/");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost/pcs_chit/backend/add_customer.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`, // 🔑 token send
          },
          body: JSON.stringify({
            customer_name: customerName,
            phone,
            aadhar,
            address,
          }),
        }
      );

      const data = await response.json();

      if (data.status) {
        alert("Customer added successfully");
        navigate("/dashboard");
      } else {
        setError(data.message || "Failed to add customer");
      }
    } catch (err) {
      console.error(err);
      setError("Server error");
    }
  };

  return (
    <div className="customer-page">
      <div className="customer-header">
        <h2>Add New Customer</h2>
        <div>
          <button className="cancel-btn" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button className="create-btn" onClick={handleCreate}>
            Save
          </button>
        </div>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <div className="customer-form">
        <div className="form-grid">
          <div>
            <label>Customer Name</label>
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>

          <div>
            <label>Phone Number</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div>
            <label>Aadhar Number</label>
            <input
              value={aadhar}
              onChange={(e) => setAadhar(e.target.value)}
            />
          </div>

          <div className="full-width">
            <label>Address</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddCustomer;
