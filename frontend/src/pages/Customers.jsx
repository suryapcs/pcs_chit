import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Customers.css";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetch("http://localhost/pcs_chit/backend/customer_list_with_scheme.php", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(res => res.json())
      .then(json => {
        if (json.status) {
          setCustomers(json.data);
        }
      })
      .catch(err => console.error(err));
  }, [token]);

  /* 🔍 FILTER LOGIC */
  const filteredCustomers = customers.filter(c =>
    c.customer_name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  return (
    <div className="customers-container">
      {/* HEADER */}
      <div className="page-header">
        <h2 className="page-title">Customer List</h2>

        <input
          type="text"
          placeholder="Search name or phone"
          className="search-box"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-wrapper">
        <table className="customers-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Chits</th>
            </tr>
          </thead>

          <tbody>
            {filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan="3" style={{ textAlign: "center" }}>
                  No customers found
                </td>
              </tr>
            ) : (
              filteredCustomers.map(c => (
                <tr key={c.customer_id}>
                  <td data-label="Name">{c.customer_name}</td>
                  <td data-label="Phone">{c.phone}</td>

                  <td data-label="Chits">
                    {c.schemes.length === 0 ? (
                      <button
                        className="add-scheme-btn"
                        onClick={() =>
                          navigate(`/dashboard?customer_id=${c.customer_id}`)
                        }
                      >
                        ➕ Add Scheme
                      </button>
                    ) : (
                      c.schemes.map(s => (
                        <div
                          key={s.customer_scheme_id}
                          className="chit-link"
                          onClick={() =>
                            navigate(
                              `/scheme/customer/${s.customer_scheme_id}/emi`
                            )
                          }
                        >
                          📄 {s.scheme_name}
                        </div>
                      ))
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
