import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Departments from "./pages/Departments";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main-content">
        <Navbar />

        {activePage === "Dashboard" && (
        <Dashboard setActivePage={setActivePage} />
    )}
        {activePage === "Employees" && <Employees />}
        {activePage === "Departments" && <Departments />}
      </main>
    </div>
  );
}

export default App;
