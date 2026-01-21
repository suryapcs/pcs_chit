import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../styles/EmiDetails.css";

export default function EmiDetails() {
  const { csId } = useParams();
  const [emis, setEmis] = useState([]);
  const [info, setInfo] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetch(`http://localhost/backend/emi_list.php?id=${csId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => {
        if (data.status) {
          setEmis(data.data.emis);
          setInfo(data.data.info);
        }
        setLoading(false);
      });
  }, [csId]);

  if (loading) return <p>Loading...</p>;

  return (
    <div className="emi-wrapper">
      <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>

      {/* 🔹 TOP CARD */}
      <div className="emi-card">
        <div><b>Name :</b> {info.name}</div>
        <div><b>Member ID :</b> {info.member_id}</div>
        <div><b>Chit ID :</b> {info.chit_id}</div>
        <div><b>Chit Amount :</b> ₹{info.chit_amount}</div>
        <div><b>Scheme :</b> {info.scheme}</div>
        <div><b>EMI Period :</b> {info.emi_period} Weeks</div>
        <div><b>EMI Amount :</b> ₹{info.emi_amount}</div>
        <div><b>Executive ID :</b> {info.executive_id}</div>
      </div>

      {/* 🔹 EMI TABLE */}
      <table className="emi-table">
        <thead>
          <tr>
            <th>SN</th>
            <th>EMI Date</th>
            <th>Amount</th>
            <th>Paid</th>
            <th>Method</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {emis.map((e, i) => {
            const pending = e.amount - (e.paid_amount ?? 0);
            return (
              <tr key={e.id}>
                <td>{String(i + 1).padStart(2, "0")}</td>
                <td>{e.emi_date}</td>
                <td>₹{e.amount}</td>
                <td>₹{e.paid_amount ?? "-"}</td>
                <td>{e.payment_method ?? "-"}</td>
                <td>
                  {pending === 0 ? (
                    <span className="badge paid">✔ Paid</span>
                  ) : (
                    <span className="badge pending">₹{pending} Pending</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
