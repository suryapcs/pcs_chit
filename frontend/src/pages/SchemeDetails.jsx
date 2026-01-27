import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../styles/SchemeDetails.css";

export default function SchemeDetails() {
  const { id } = useParams(); // scheme id
  const [scheme, setScheme] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  
  const token = localStorage.getItem("token");


useEffect(() => {
  if (!token) {
    navigate("/login");
  }
}, [token, navigate]);

useEffect(() => {
  fetch(`http://localhost/pcs_chit/backend/scheme_list.php?id=${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then(res => res.text())
    .then(text => {
      console.log("RAW:", text);
      const json = JSON.parse(text);

      if (json.status && json.data.length > 0) {
        setScheme(json.data[0]); // 🔥 FIX HERE
      }
      setLoading(false);
    });
}, [id, token]);


  /* ===== LOAD CUSTOMERS ===== */
  useEffect(() => {
    fetch("http://localhost/pcs_chit/backend/customer_list.php", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const text = await res.text();
        const json = JSON.parse(text);
        setCustomers(json.data);
      })
      .catch(err => console.error(err));
  }, []);

  /* ===== ASSIGN CUSTOMER ===== */
 const assignCustomer = () => {
  if (!selectedCustomer) {
    alert("Select customer");
    return;
  }


 fetch("http://localhost/pcs_chit/backend/assign_customer_scheme.php", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify({
    scheme_id: id,
    customer_id: selectedCustomer,
  }),
})
.then(async (res) => {
  const text = await res.text();
  console.log("ASSIGN RESPONSE:", text);

  if (!text) throw new Error("Empty response from server");

  const json = JSON.parse(text);

  if (json.status) {
    alert("Customer assigned successfully");
    navigate("/customers");
  } else {
    alert(json.message);
  }
})
.catch(err => {
  console.error(err);
  alert("Server error");
});

};

 if (loading) return <p>Loading...</p>;
if (!scheme) return <p>No scheme found</p>;

  return (
    <div className="scheme-details">

      {/* 🔝 SCHEME DETAILS */}
      <div className="top-card">
        <p><b>Scheme :</b> {scheme.scheme_name}</p>
        <p><b>Chit Amount :</b> ₹{scheme.chit_amount}</p>
        <p><b>Duration :</b> {scheme.duration}</p>
        <p><b>EMI :</b> ₹{scheme.duration_amount}</p>
      </div>

      {/* 👤 ASSIGN CUSTOMER */}
      <div className="assign-box">
        <select
          value={selectedCustomer}
          onChange={(e) => setSelectedCustomer(e.target.value)}
        >
          <option value="">Select Customer</option>
          {customers.map(c => (
            <option key={c.id} value={c.id}>
              {c.customer_name}
            </option>
          ))}
        </select>

        <button onClick={assignCustomer}>
          Assign Customer
        </button>
      </div>

    </div>
  );
}
