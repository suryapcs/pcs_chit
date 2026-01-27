import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../styles/EmiDetails.css";

export default function EmiDetails() {
  const { csId } = useParams();
  const [emis, setEmis] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  useEffect(() => {
    loadEmis();
  }, [csId]);

 const loadEmis = async () => {
  try {
    const res = await fetch(
      `http://localhost/pcs_chit/backend/emi_list.php?id=${csId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const data = await res.json();

    if (data.status && Array.isArray(data.data.emis)) {
      const updated = data.data.emis.map(e => ({
        ...e,
        pay_input: e.paid_amount && e.paid_amount > 0 ? e.paid_amount : "",
       is_locked: e.paid_amount && e.paid_amount > 0 
      }));
      setEmis(updated);
    } else {
      console.error("Invalid EMI data", data);
    }
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};


  const handleInput = (id, value) => {
    setEmis(prev =>
      prev.map(e =>
        e.id === id ? { ...e, pay_input: value } : e
      )
    );
  };

  const savePayment = async (emi) => {
    if (!emi.pay_input || Number(emi.pay_input) <= 0) {
      alert("Enter valid amount");
      return;
    }

    const res = await fetch(
      "http://localhost/pcs_chit/backend/emi_pay.php",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          emi_id: emi.id,
          amount: emi.pay_input,
        }),
      }
    );

    const data = await res.json();

    if (data.status) {
      setEmis(prev =>
        prev.map(e =>
          e.id === emi.id
            ? {
                ...e,
                paid_amount:
                  Number(e.paid_amount ?? 0) + Number(emi.pay_input),
                pending_amount:
                  Number(e.pending_amount) - Number(emi.pay_input),
                pay_input: "",
              }
            : e
        )
      );
    } else {
      alert(data.message || "Payment failed");
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="emi-wrapper">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <table className="emi-table">
        <thead>
          <tr>
            <th>SN</th>
            <th>Date</th>
            <th>Total</th>
            <th>Pay</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {emis.map((e, i) => (
            <tr key={e.id}>
              <td>{String(i + 1).padStart(2, "0")}</td>
              <td>{e.emi_date}</td>

              {/* ✅ TOTAL FIXED */}
              <td>₹{e.total_amount}</td>

              {/* ✅ INPUT WORKS */}
              <td>
               <input
                type="number"
                value={e.pay_input ?? ""}
                disabled={e.is_locked}
                onChange={(ev) => handleInput(e.id, ev.target.value)}
                placeholder="Pay amount"
              />
              </td>

              {/* ✅ STATUS */}
              <td>
                {e.pending_amount <= 0 ? (
                  <span className="badge paid">✔ Paid</span>
                ) : (
                  <span className="badge pending">
                    ₹{e.pending_amount} Pending
                  </span>
                )}
              </td>

              <td>
                <button
                  className="save-btn"
                  disabled={e.is_locked}
                  onClick={() => savePayment(e)}
                >
                  Save
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
