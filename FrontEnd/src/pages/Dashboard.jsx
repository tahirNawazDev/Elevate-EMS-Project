
import { useEffect, useState } from "react";
import { getEmployees } from "../services/employeeService";
import { getDepartments } from "../services/departmentService";
const chartColors = [
  "#6953d8",
  "#4299e1",
  "#38b2ac",
  "#ed8936",
  "#e66791",
  "#805ad5",
  "#48a06a",
  "#d69e2e"
];

function Dashboard({ setActivePage }) {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // LOAD EMPLOYEES AND DEPARTMENTS
  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [employeeData, departmentData] = await Promise.all([
          getEmployees(),
          getDepartments()
        ]);

        setEmployees(employeeData);
        setDepartments(departmentData);
      } catch (err) {
        console.error("Dashboard loading error:", err);
        setError("Dashboard data load nahi ho saka. API connection check karo.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  // GET DEPARTMENT NAME
  const getDepartmentName = (departmentId) => {
    const department = departments.find(
      (item) =>
        String(item.departmentId ?? item.id) === String(departmentId)
    );

    return (
      department?.departmentName ||
      department?.name ||
      department?.department ||
      `Department ${departmentId}`
    );
  };

  // DASHBOARD STATISTICS
  const totalEmployees = employees.length;
  const totalDepartments = departments.length;

  const monthlyPayroll = employees.reduce(
    (total, employee) =>
      total + Number(employee.salary || 0),
    0
  );

  // DEPARTMENT-WISE DATA
  const departmentData = departments.map((department) => {
    const id = department.departmentId ?? department.id;

    const departmentEmployees = employees.filter(
      (employee) => String(employee.departmentId) === String(id)
    );

    const payroll = departmentEmployees.reduce(
      (total, employee) =>
        total + Number(employee.salary || 0),
      0
    );

    return {
      id,
      name:
        department.departmentName ||
        department.name ||
        department.department ||
        `Department ${id}`,
      count: departmentEmployees.length,
      payroll
    };
  });

  // INCLUDE EMPLOYEES WHOSE DEPARTMENT IS NOT IN DEPARTMENT API
  employees.forEach((employee) => {
    const exists = departmentData.some(
      (department) =>
        String(department.id) === String(employee.departmentId)
    );

    if (!exists) {
      const id = employee.departmentId ?? "unknown";

      let unknownDepartment = departmentData.find(
        (department) => String(department.id) === String(id)
      );

      if (!unknownDepartment) {
        unknownDepartment = {
          id,
          name: `Department ${id}`,
          count: 0,
          payroll: 0
        };

        departmentData.push(unknownDepartment);
      }

      unknownDepartment.count += 1;
      unknownDepartment.payroll += Number(employee.salary || 0);
    }
  });

  // PIE CHART DATA
  let currentPercentage = 0;

  const pieSegments = departmentData.map((department, index) => {
    const percentage =
      totalEmployees > 0
        ? (department.count / totalEmployees) * 100
        : 0;

    const start = currentPercentage;
    currentPercentage += percentage;

    return {
      ...department,
      percentage,
      start,
      end: currentPercentage,
      color: chartColors[index % chartColors.length]
    };
  });

  const pieGradient =
    pieSegments.length > 0
      ? `conic-gradient(${pieSegments
          .map(
            (item) =>
              `${item.color} ${item.start}% ${item.end}%`
          )
          .join(", ")})`
      : "#eeeeee";

  // MAX VALUES FOR DEPARTMENT CHARTS
  const maxDepartmentEmployees = Math.max(
    ...departmentData.map((department) => department.count),
    1
  );

  const maxDepartmentPayroll = Math.max(
    ...departmentData.map((department) => department.payroll),
    1
  );

  // LAST 6 MONTHS EMPLOYEE GROWTH
  const now = new Date();

  const growthData = Array.from({ length: 6 }, (_, index) => {
    const monthDate = new Date(
      now.getFullYear(),
      now.getMonth() - 5 + index,
      1
    );

    const month = monthDate.getMonth();
    const year = monthDate.getFullYear();

    const count = employees.filter((employee) => {
      if (!employee.joiningDate) return false;

      const joiningDate = new Date(employee.joiningDate);

      return (
        !isNaN(joiningDate.getTime()) &&
        joiningDate.getMonth() === month &&
        joiningDate.getFullYear() === year
      );
    }).length;

    return {
      month: monthDate.toLocaleDateString("en-IN", {
        month: "short",
        year: "2-digit"
      }),
      count
    };
  });

  const maxGrowth = Math.max(
    ...growthData.map((item) => item.count),
    1
  );

  // NEW EMPLOYEES THIS MONTH
  const newEmployees =
    growthData[growthData.length - 1]?.count || 0;

  // STATISTICS CARDS
  const stats = [
    {
      title: "Total Employees",
      value: totalEmployees,
      icon: "♙",
      color: "blue",
      note: "Registered employees"
    },
    {
      title: "Departments",
      value: totalDepartments,
      icon: "▤",
      color: "purple",
      note: "Total departments"
    },
    {
      title: "Monthly Payroll",
      value: `₹ ${monthlyPayroll.toLocaleString("en-IN")}`,
      icon: "₹",
      color: "green",
      note: "Combined employee salaries"
    },
    {
      title: "New Employees",
      value: newEmployees,
      icon: "✚",
      color: "orange",
      note: "Joined this month"
    }
  ];

  return (
    <div className="dashboard-content">

      {/* PAGE HEADING */}
      <div className="page-intro">
        <div>
          <h2>Overview</h2>
          <p>Here's what's happening in your organization.</p>
        </div>
      </div>

      {/* LOADING AND ERROR */}
      {loading && <p>Loading dashboard...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && (
        <>

          {/* STATISTICS CARDS */}
          <div className="stats-grid">
            {stats.map((item) => (
              <div className="stat-card" key={item.title}>
                <div className={`stat-icon ${item.color}`}>
                  {item.icon}
                </div>

                <p className="stat-title">{item.title}</p>
                <h2>{item.value}</h2>
                <p className="stat-note">{item.note}</p>
              </div>
            ))}
          </div>

          {/* ANALYTICS HEADING */}
          <div className="analytics-heading">
            <div>
              <h2>Analytics Overview</h2>
              <p>Understand your workforce and payroll distribution.</p>
            </div>
          </div>

          {/* CHARTS SECTION */}
          <div className="dashboard-charts">

            {/* PIE CHART */}
            <div className="chart-card">

              <div className="chart-card-heading">
                <div>
                  <h3>Employee Distribution</h3>
                  <p>Employees by department</p>
                </div>
              </div>

              {totalEmployees === 0 ? (
                <p className="chart-empty">
                  No employee data available.
                </p>
              ) : (
                <>
                  <div className="pie-chart-wrapper">
                    <div
                      className="pie-chart"
                      style={{ background: pieGradient }}
                    >
                      <div className="pie-chart-center">
                        <strong>{totalEmployees}</strong>
                        <span>Employees</span>
                      </div>
                    </div>
                  </div>

                  <div className="chart-legend">
                    {pieSegments.map((department) => (
                      <div
                        className="legend-item"
                        key={department.id}
                      >
                        <span
                          className="legend-color"
                          style={{ background: department.color }}
                        />

                        <span className="legend-name">
                          {department.name}
                        </span>

                        <strong>
                          {department.percentage.toFixed(1)}%
                        </strong>
                      </div>
                    ))}
                  </div>
                </>
              )}

            </div>

            {/* DEPARTMENT EMPLOYEE BAR CHART */}
            <div className="chart-card">

              <div className="chart-card-heading">
                <div>
                  <h3>Department Overview</h3>
                  <p>Employee count by department</p>
                </div>
              </div>

              {departmentData.length === 0 ? (
                <p className="chart-empty">
                  No department data available.
                </p>
              ) : (
                <div className="horizontal-chart">

                  {departmentData.map((department, index) => {
                    const width =
                      (department.count / maxDepartmentEmployees) * 100;

                    return (
                      <div
                        className="bar-chart-item"
                        key={department.id}
                      >
                        <div className="bar-chart-label">
                          <span>{department.name}</span>
                          <strong>{department.count}</strong>
                        </div>

                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{
                              width: `${width}%`,
                              background:
                                chartColors[index % chartColors.length]
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}

                </div>
              )}

            </div>

            {/* DEPARTMENT-WISE PAYROLL */}
            <div className="chart-card payroll-chart-card">

              <div className="chart-card-heading">
                <div>
                  <h3>Department-wise Payroll</h3>
                  <p>Combined employee salaries</p>
                </div>

                <span className="payroll-chart-icon">₹</span>
              </div>

              <div className="payroll-total">
                <span>Total Payroll</span>
                <h2>
                  ₹ {monthlyPayroll.toLocaleString("en-IN")}
                </h2>
              </div>

              {departmentData.length === 0 ? (
                <p className="chart-empty">
                  No salary data available.
                </p>
              ) : (
                <div className="horizontal-chart">

                  {departmentData.map((department, index) => {
                    const width =
                      (department.payroll / maxDepartmentPayroll) * 100;

                    return (
                      <div
                        className="bar-chart-item"
                        key={department.id}
                      >
                        <div className="bar-chart-label">
                          <span>{department.name}</span>
                          <strong>
                            ₹ {department.payroll.toLocaleString("en-IN")}
                          </strong>
                        </div>

                        <div className="bar-track payroll-track">
                          <div
                            className="bar-fill payroll-fill"
                            style={{
                              width: `${width}%`,
                              background:
                                chartColors[index % chartColors.length]
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}

                </div>
              )}

            </div>

            {/* EMPLOYEE GROWTH CHART */}
            <div className="chart-card">

              <div className="chart-card-heading">
                <div>
                  <h3>Employee Growth</h3>
                  <p>New employees in the last 6 months</p>
                </div>
              </div>

              <div className="horizontal-chart">

                {growthData.map((item, index) => {
                  const width = (item.count / maxGrowth) * 100;

                  return (
                    <div
                      className="bar-chart-item"
                      key={`${item.month}-${index}`}
                    >
                      <div className="bar-chart-label">
                        <span>{item.month}</span>
                        <strong>{item.count}</strong>
                      </div>

                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${width}%`,
                            background: "#4299e1"
                          }}
                        />
                      </div>
                    </div>
                  );
                })}

              </div>

              <p className="stat-note">
                Based on employee joining dates.
              </p>

            </div>

          </div>

          {/* RECENT EMPLOYEES */}
          <div className="table-card">

            <div className="table-heading">
              <div>
                <h2>Recent Employees</h2>
                <p>Employee records from your database.</p>
              </div>

              <button
                className="secondary-button"
                onClick={() => setActivePage("Employees")}
              >
                View All
              </button>
            </div>

            {employees.length === 0 ? (
              <p>No employees found.</p>
            ) : (
              <div className="table-wrapper">

                <table className="employee-table">

                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Employee Name</th>
                      <th>Email</th>
                      <th>Department</th>
                      <th>Salary</th>
                    </tr>
                  </thead>

                  <tbody>
                    {employees.slice(0, 5).map((employee) => (
                      <tr key={employee.employeeId}>
                        <td>#{employee.employeeId}</td>

                        <td>
                          {employee.firstName} {employee.lastName}
                        </td>

                        <td>{employee.email}</td>

                        <td>
                          {getDepartmentName(employee.departmentId)}
                        </td>

                        <td>
                          ₹ {Number(employee.salary || 0).toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>

              </div>
            )}

          </div>

        </>
      )}

    </div>
  );
}

export default Dashboard;
