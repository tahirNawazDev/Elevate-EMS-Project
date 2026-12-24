
import { useEffect, useState, useCallback } from "react";
import {
  getEmployees,
  deleteEmployee
} from "../services/employeeService";
import { getDepartments } from "../services/departmentService";
import EmployeeForm from "../components/EmployeeForm";

function Employees() {
  const [showForm, setShowForm] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // PAGINATION STATE
  const [currentPage, setCurrentPage] = useState(1);
  const employeesPerPage = 10;

  // LOAD EMPLOYEES AND DEPARTMENTS
  const loadData = useCallback(async () => {
    try {
      const [employeeData, departmentData] = await Promise.all([
        getEmployees(),
        getDepartments()
      ]);

      setEmployees(employeeData);
      setDepartments(departmentData);
    } catch (error) {
      console.error("Error loading data:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // INITIAL DATA FETCH
  useEffect(() => {
    async function fetchData() {
      try {
        await loadData();
      } catch (error) {
        console.error("Initial loading error:", error);
      }
    }

    fetchData();
  }, [loadData]);

  // GET DEPARTMENT NAME
  function getDepartmentName(departmentId) {
    const department = departments.find(
      (dept) => Number(dept.departmentId) === Number(departmentId)
    );

    return department ? department.departmentName : "Unknown";
  }

  // DELETE EMPLOYEE
  async function handleDelete(employee) {
    if (deletingId !== null) return;

    const employeeName = `${employee.firstName} ${employee.lastName}`;

    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${employeeName}?\n\nThis action cannot be undone.`
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(employee.employeeId);

      await deleteEmployee(employee.employeeId);
      await loadData();

      if (selectedEmployee?.employeeId === employee.employeeId) {
        setShowDetails(false);
        setSelectedEmployee(null);
      }

      alert(`${employeeName} has been deleted successfully!`);

    } catch (error) {
      alert(error.message || "Unable to delete employee. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  // SEARCH AND DEPARTMENT FILTER
  const filteredEmployees = employees.filter((employee) => {
    const fullName = `${employee.firstName} ${employee.lastName}`;

    const matchesSearch =
      fullName.toLowerCase().includes(search.toLowerCase()) ||
      (employee.email || "").toLowerCase().includes(search.toLowerCase());

    const matchesDepartment =
      selectedDepartment === "all" ||
      Number(employee.departmentId) === Number(selectedDepartment);

    return matchesSearch && matchesDepartment;
  });

  // RESET PAGE WHEN SEARCH CHANGES
  function handleSearchChange(value) {
    setSearch(value);
    setCurrentPage(1);
  }

  // PAGINATION CALCULATIONS
  const totalPages = Math.ceil(
    filteredEmployees.length / employeesPerPage
  );

  const indexOfLastEmployee = currentPage * employeesPerPage;
  const indexOfFirstEmployee = indexOfLastEmployee - employeesPerPage;

  const currentEmployees = filteredEmployees.slice(
    indexOfFirstEmployee,
    indexOfLastEmployee
  );

  const startEmployee =
    filteredEmployees.length === 0 ? 0 : indexOfFirstEmployee + 1;

  const endEmployee = Math.min(
    indexOfLastEmployee,
    filteredEmployees.length
  );

  // KEEP PAGE VALID AFTER FILTERING OR DELETION
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    } else if (totalPages === 0 && currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  // OPEN EMPLOYEE DETAILS
  function handleViewEmployee(employee) {
    setSelectedEmployee(employee);
    setShowDetails(true);
  }

  // CLOSE EMPLOYEE DETAILS
  function closeEmployeeDetails() {
    setShowDetails(false);
    setSelectedEmployee(null);
  }

  return (
    <div className="employees-page">

      {/* PAGE HEADING */}
      <div className="employees-heading">
        <div>
          <span className="page-label">PEOPLE MANAGEMENT</span>
          <h1>Employee Directory</h1>
          <p>Manage your people, all in one place.</p>
        </div>

        <button
          className="add-employee-btn"
          onClick={() => {
            setSelectedEmployee(null);
            setShowDetails(false);
            setShowForm(true);
          }}
        >
          + Add Employee
        </button>
      </div>

      {/* SEARCH AND DEPARTMENT FILTER */}
      <div className="employee-toolbar">

        <div className="employee-search">
          <span>⌕</span>

          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <select
          value={selectedDepartment}
          onChange={(e) => {
            setSelectedDepartment(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="all">All Departments</option>

          {departments.map((department) => (
            <option
              key={department.departmentId}
              value={department.departmentId}
            >
              {department.departmentName}
            </option>
          ))}
        </select>

        <span className="employee-count">
          {filteredEmployees.length} Employees
        </span>

      </div>

      {/* EMPLOYEE TABLE */}
      <div className="employee-list-card">

        {loading ? (
          <p className="employee-message">
            Loading employees...
          </p>
        ) : (
          <>
            <div className="table-wrapper">

              <table className="employee-table">

                <thead>
                  <tr>
                    <th>EMPLOYEE</th>
                    <th>EMAIL ADDRESS</th>
                    <th>PHONE</th>
                    <th>DEPARTMENT</th>
                    <th>SALARY</th>
                    <th>JOINING DATE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {currentEmployees.map((employee) => (
                    <tr key={employee.employeeId}>

                      <td>
                        <div className="employee-name-cell">

                          <div className="employee-avatar">
                            {employee.firstName?.charAt(0)}
                            {employee.lastName?.charAt(0)}
                          </div>

                          <div>
                            <strong>
                              {employee.firstName} {employee.lastName}
                            </strong>

                            <small>
                              ID: #{employee.employeeId}
                            </small>
                          </div>

                        </div>
                      </td>

                      <td>{employee.email}</td>
                      <td>{employee.phone || "—"}</td>

                      <td>
                        <span className="department-badge">
                          {getDepartmentName(employee.departmentId)}
                        </span>
                      </td>

                      <td>
                        ₹{Number(employee.salary).toLocaleString("en-IN")}
                      </td>

                      <td>
                        {employee.joiningDate
                          ? new Date(employee.joiningDate).toLocaleDateString("en-IN")
                          : "—"}
                      </td>

                      <td>
                        <div className="action-buttons">

                          <button
                            className="view-btn"
                            onClick={() => handleViewEmployee(employee)}
                          >
                            View
                          </button>

                          <button
                            className="edit-btn"
                            onClick={() => {
                              setSelectedEmployee(employee);
                              setShowDetails(false);
                              setShowForm(true);
                            }}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            disabled={deletingId !== null}
                            onClick={() => handleDelete(employee)}
                          >
                            {deletingId === employee.employeeId
                              ? "Deleting..."
                              : "Delete"}
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

              {filteredEmployees.length === 0 && (
                <p className="employee-message">
                  No employees found.
                </p>
              )}

            </div>

            {/* PAGINATION */}
            {filteredEmployees.length > 0 && (
              <div className="pagination-container">

                <span className="pagination-info">
                  Showing {startEmployee}–{endEmployee} of {filteredEmployees.length} employees
                </span>

                <div className="pagination-buttons">

                  <button
                    className="pagination-btn"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                  >
                    Previous
                  </button>

                  <span className="pagination-page">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    className="pagination-btn"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                  >
                    Next
                  </button>

                </div>

              </div>
            )}

          </>
        )}

      </div>

      {/* ADD / EDIT EMPLOYEE MODAL */}
      {showForm && (
        <EmployeeForm
          employeeToEdit={selectedEmployee}
          onClose={() => {
            setShowForm(false);
            setSelectedEmployee(null);
          }}
          onEmployeeAdded={loadData}
        />
      )}

      {/* EMPLOYEE DETAILS MODAL */}
      {showDetails && selectedEmployee && (
        <div
          className="employee-modal-overlay"
          onClick={closeEmployeeDetails}
        >
          <div
            className="employee-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="employee-modal-header">
              <div>
                <span className="details-subtitle">EMPLOYEE PROFILE</span>
                <h2>Employee Details</h2>
              </div>

              <button
                className="details-close-icon"
                onClick={closeEmployeeDetails}
              >
                ×
              </button>
            </div>

            <div className="employee-details-content">

              <div className="employee-details-avatar">
                {selectedEmployee.firstName?.charAt(0)}
                {selectedEmployee.lastName?.charAt(0)}
              </div>

              <h3>
                {selectedEmployee.firstName} {selectedEmployee.lastName}
              </h3>

              <p className="details-employee-id">
                Employee ID: #{selectedEmployee.employeeId}
              </p>

              <div className="employee-details-grid">

                <div className="details-item">
                  <label>Email Address</label>
                  <p>{selectedEmployee.email || "—"}</p>
                </div>

                <div className="details-item">
                  <label>Phone Number</label>
                  <p>{selectedEmployee.phone || "—"}</p>
                </div>

                <div className="details-item">
                  <label>Department</label>
                  <p>
                    {getDepartmentName(selectedEmployee.departmentId)}
                  </p>
                </div>

                <div className="details-item">
                  <label>Salary</label>
                  <p>
                    ₹{Number(selectedEmployee.salary || 0).toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="details-item">
                  <label>Joining Date</label>
                  <p>
                    {selectedEmployee.joiningDate
                      ? new Date(selectedEmployee.joiningDate).toLocaleDateString("en-IN")
                      : "—"}
                  </p>
                </div>

              </div>

            </div>

            <div className="employee-details-actions">

              <button
                className="details-edit-btn"
                onClick={() => {
                  setShowDetails(false);
                  setShowForm(true);
                }}
              >
                ✏️ Edit Employee
              </button>

              <button
                className="employee-details-close"
                onClick={closeEmployeeDetails}
              >
                Close
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default Employees;
