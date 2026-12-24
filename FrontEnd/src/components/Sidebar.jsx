
function Sidebar({ activePage, setActivePage }) {
  const menuItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "Employees", icon: "♙" },
    { name: "Departments", icon: "▤" },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">E</div>
        <div>
          <h2>Elevate<span>.</span></h2>
          <small>EMPLOYEE MANAGEMENT SYSTEM</small>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`sidebar-link ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.name}</span>
              {activePage === item.name && (
                <span className="active-indicator"></span>
              )}
            </button>
          ))}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-profile">
          <div className="profile-avatar">AU</div>
          <div className="profile-info">
            <strong>Admin User</strong>
            <small>Administrator</small>
          </div>
          <span className="profile-dots">•••</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
