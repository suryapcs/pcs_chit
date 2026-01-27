import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Dashboard.css";

export default function Dashboard() {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

 useEffect(() => {
  const token = localStorage.getItem("token");

  fetch("http://localhost/pcs_chit/backend/scheme_list.php", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  })
    .then((res) => res.json())
    .then((data) => {
      // If data.data is object -> wrap in array, else use array
      setSchemes(Array.isArray(data.data) ? data.data : data.data ? [data.data] : []);
      setLoading(false);
    })
    .catch((err) => {
      console.error(err);
      setLoading(false);
    });
}, []);



  if (loading) {
    return <p style={{ padding: 20 }}>Loading...</p>;
  }

  return (
    <div className="dashboard">
      <h2>Dashboard</h2>
   <div className="cards">
  {schemes.map((scheme) => (
    <div
      key={scheme.id}
      className={`card ${getCardColor(schemes.indexOf(scheme))}`}
      onClick={() => navigate(`/scheme/${scheme.id}`, { state: { scheme } })}
      style={{ cursor: "pointer" }}
    >
      <h3>₹ {scheme.chit_amount}</h3>
      <p>{scheme.scheme_name}</p>
      <span>
        {scheme.duration} | {scheme.chit_period}
      </span>
      <small>₹ {scheme.duration_amount}</small>
    </div>
  ))}
</div>
    </div>
  );
}

/* Color rotation */
function getCardColor(index) {
  const colors = ["orange", "blue", "green", "purple"];
  return colors[index % colors.length];
}
