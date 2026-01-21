import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./pages/Sidebar";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreateScheme from "./pages/CreateScheme";
import "./App.css";
import AddCustomer from "./pages/AddCustomer";
import SchemeDetails from "./pages/SchemeDetails";
import EmiDetails from "./pages/EmiDetails";
import Customers from "./pages/Customers";

/* Layout with Sidebar */
const Layout = ({ children }) => {
  return (
    <div className="app">
      <Sidebar />
      <div className="main-content">
        {children}
      </div>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* LOGIN – no sidebar */}
        <Route path="/" element={<Login />} />

        {/* DASHBOARD */}
        <Route
          path="/dashboard"
          element={
            <Layout>
              <Dashboard />
            </Layout>
          }
        />
        <Route path="/customers" element={<Layout><Customers /> </Layout>}/>
        <Route path="/scheme/:id" element={<Layout><SchemeDetails /></Layout>} />
        <Route path="/schemes" element={<Layout><CreateScheme /></Layout>} />
        <Route path="/add_customer" element={<Layout><AddCustomer /></Layout>} />
        <Route
            path="/scheme/customer/:csId/emi"
            element={<Layout><EmiDetails /></Layout>}
          />
        </Routes>
    </BrowserRouter>
  );
}

export default App;
