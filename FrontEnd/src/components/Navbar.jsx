function Navbar() {
  return (
    <header className="navbar">
      <div>
        <h1>Dashboard</h1>
        <p>Welcome back! Here's your employee overview.</p>
      </div>

      <div className="navbar-right">
        <div className="notification">♧</div>

        <div className="navbar-profile">
          <div className="profile-avatar">A</div>
          <div>
            <h4>Admin User</h4>
            <p>Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;