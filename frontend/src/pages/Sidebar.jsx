import { NavLink } from "react-router-dom";
import "../styles/Sidebar.css";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="profile">
        <div className="avatar">👤</div>
        <div>
          <small>Admin</small>
          <h4>Admin User</h4>
        </div>
      </div>

      <ul className="menu">
        <li><NavLink to="/dashboard">Dashboard</NavLink></li>
        <li><NavLink to="/customers">customers</NavLink></li>
        <li><NavLink to="/schemes">Chit Schemes</NavLink></li>
        {/* <li><NavLink to="/emi">Chit Schedule</NavLink></li> */}
        <li><NavLink to="/add_customer">Add Customers</NavLink></li>
        {/* <li><NavLink to="/settings">Settings</NavLink></li> */}
      </ul>
    </aside>
  );
}
