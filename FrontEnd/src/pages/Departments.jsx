
import { useEffect, useState } from "react";
import {
  getDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment
} from "../services/departmentService";
import { getEmployees } from "../services/employeeService";

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [departmentName, setDepartmentName] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [viewDepartment, setViewDepartment] = useState(null);

  // LOAD DATA
  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [departmentData, employeeData] = await Promise.all([
        getDepartments(),
        getEmployees()
      ]);

      setDepartments(departmentData);
      setEmployees(employeeData);

      return true;
    } catch (error) {
      console.error("Error loading data:", error);
      setError("Unable to load departments. Please try again.");
      return false;
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // SEARCH DEPARTMENTS
  const filteredDepartments = departments.filter((department) =>
    department.departmentName
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  // GET DEPARTMENT EMPLOYEES
  function getDepartmentEmployees(departmentId) {
    return employees.filter(
      (employee) => employee.departmentId === departmentId
    );
  }

  // EMPLOYEE COUNT
  function getEmployeeCount(departmentId) {
    return getDepartmentEmployees(departmentId).length;
  }

  // GET EMPLOYEE NAME
  function getEmployeeName(employee) {
    return (
      `${employee.firstName || ""} ${employee.lastName || ""}`.trim() ||
      employee.username ||
      "N/A"
    );
  }

  // OPEN ADD FORM
  function handleAdd() {
    setSelectedDepartment(null);
    setDepartmentName("");
    setShowForm(true);
  }

  // OPEN EDIT FORM
  function handleEdit(department) {
    setSelectedDepartment(department);
    setDepartmentName(department.departmentName);
    setShowForm(true);
  }

  // SAVE DEPARTMENT WITH DUPLICATE VALIDATION
  async function handleSubmit(e) {
    e.preventDefault();

    if (saving || !departmentName.trim()) return;

    // CHECK DUPLICATE DEPARTMENT NAME
    const normalizedName = departmentName.trim().toLowerCase();

    const duplicateDepartment = departments.some(
      (department) =>
        department.departmentName.trim().toLowerCase() === normalizedName &&
        department.departmentId !== selectedDepartment?.departmentId
    );

    if (duplicateDepartment) {
      alert(
        "This department already exists. Please enter another name."
      );
      return;
    }

    try {
      setSaving(true);

      const department = {
        departmentId: selectedDepartment
          ? selectedDepartment.departmentId
          : 0,
        departmentName: departmentName.trim()
      };

      const isUpdated = Boolean(selectedDepartment);

      if (isUpdated) {
        await updateDepartment(
          selectedDepartment.departmentId,
          department
        );
      } else {
        await addDepartment(department);
      }

      setShowForm(false);
      setSelectedDepartment(null);
      setDepartmentName("");

      const refreshed = await loadData();

      alert(
        refreshed
          ? isUpdated
            ? "Department updated successfully!"
            : "Department added successfully!"
          : "Department saved, but the list could not be refreshed."
      );
    } catch (error) {
      alert(error.message || "Unable to save department.");
    } finally {
      setSaving(false);
    }
  }

  // DELETE DEPARTMENT
  async function handleDelete(id, name) {
    if (deletingId !== null) return;

    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${name}" department?\n\nThis action cannot be undone.`
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);

      await deleteDepartment(id);

      const refreshed = await loadData();

      if (viewDepartment?.departmentId === id) {
        setViewDepartment(null);
      }

      alert(
        refreshed
          ? "Department deleted successfully!"
          : "Department deleted, but the list could not be refreshed."
      );
    } catch (error) {
      console.error("Delete department error:", error);

      alert(
        "Unable to delete department. It may have employees assigned to it."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="departments-page">

      {/* PAGE HEADING */}
      <div className="employees-heading">
        <div>
          <span className="page-label">ORGANIZATION</span>
          <h1>Departments</h1>
          <p>Organize and manage your company departments.</p>
        </div>

        <button
          className="add-employee-btn"
          onClick={handleAdd}
          disabled={loading || Boolean(error)}
        >
          + Add Department
        </button>
      </div>

      {/* DEPARTMENT SUMMARY */}
      <div className="department-summary">

        <div className="department-summary-card">
          <span>Total Departments</span>
          <h2>{departments.length}</h2>
        </div>

        <div className="department-summary-card">
          <span>Total Employees</span>
          <h2>{employees.length}</h2>
        </div>

      </div>

      {/* DEPARTMENT LIST */}
      <div className="department-list-card">

        <div className="department-list-heading">
          <h2>All Departments</h2>
          <span>{filteredDepartments.length} Departments</span>
        </div>

        {/* SEARCH BOX */}
        <div className="department-search">
          <input
            type="text"
            placeholder="Search department by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
            >
              Clear
            </button>
          )}
        </div>

        {loading ? (
          <p className="employee-message">
            Loading departments...
          </p>
        ) : error ? (
          <div className="employee-message">
            <p>{error}</p>

            <button className="edit-btn" onClick={loadData}>
              Try Again
            </button>
          </div>
        ) : filteredDepartments.length === 0 ? (
          <p className="employee-message">
            {search
              ? "No matching departments found."
              : "No departments found."}
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="employee-table">

              <thead>
                <tr>
                  <th>DEPARTMENT</th>
                  <th>DEPARTMENT ID</th>
                  <th>EMPLOYEES</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredDepartments.map((department) => {
                  const employeeCount = getEmployeeCount(
                    department.departmentId
                  );

                  return (
                    <tr key={department.departmentId}>

                      <td>
                        <strong>{department.departmentName}</strong>
                      </td>

                      <td>#{department.departmentId}</td>

                      <td>
                        <span className="department-badge">
                          {employeeCount} Employees
                        </span>
                      </td>

                      <td>
                        <div className="action-buttons">

                          <button
                            className="view-btn"
                            onClick={() => setViewDepartment(department)}
                          >
                            View
                          </button>

                          <button
                            className="edit-btn"
                            onClick={() => handleEdit(department)}
                            disabled={deletingId !== null}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() =>
                              handleDelete(
                                department.departmentId,
                                department.departmentName
                              )
                            }
                            disabled={
                              deletingId !== null ||
                              employeeCount > 0
                            }
                            title={
                              employeeCount > 0
                                ? "Reassign employees before deleting this department."
                                : "Delete department"
                            }
                          >
                            {deletingId === department.departmentId
                              ? "Deleting..."
                              : "Delete"}
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>
        )}
      </div>

      {/* DEPARTMENT DETAILS MODAL */}
      {viewDepartment && (
        <div className="form-overlay">
          <div className="department-details-card">

            <div className="form-header">
              <div>
                <span className="page-label">
                  DEPARTMENT INFORMATION
                </span>

                <h2>{viewDepartment.departmentName}</h2>

                <p>
                  Department ID: #{viewDepartment.departmentId}
                </p>
              </div>

              <button
                type="button"
                className="form-close"
                onClick={() => setViewDepartment(null)}
              >
                ×
              </button>
            </div>

            <div className="department-details-summary">
              <span>Total Employees</span>

              <h2>
                {getEmployeeCount(viewDepartment.departmentId)}
              </h2>
            </div>

            <h3 className="department-employees-title">
              Employees in this Department
            </h3>

            {getDepartmentEmployees(
              viewDepartment.departmentId
            ).length === 0 ? (
              <p className="employee-message">
                No employees assigned to this department.
              </p>
            ) : (
              <div className="table-wrapper">
                <table className="employee-table">

                  <thead>
                    <tr>
                      <th>EMPLOYEE</th>
                      <th>EMAIL</th>
                      <th>SALARY</th>
                    </tr>
                  </thead>

                  <tbody>
                    {getDepartmentEmployees(
                      viewDepartment.departmentId
                    ).map((employee) => (
                      <tr key={employee.employeeId}>

                        <td>
                          <strong>{getEmployeeName(employee)}</strong>
                        </td>

                        <td>{employee.email || "N/A"}</td>

                        <td>
                          {employee.salary != null
                            ? `₹ ${Number(employee.salary).toLocaleString("en-IN")}`
                            : "N/A"}
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            )}

            <div className="form-actions">
              <button
                className="cancel-btn"
                onClick={() => setViewDepartment(null)}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div className="form-overlay">
          <div className="employee-form-card">

            <div className="form-header">
              <div>
                <span className="page-label">
                  {selectedDepartment ? "UPDATE RECORD" : "NEW RECORD"}
                </span>

                <h2>
                  {selectedDepartment
                    ? "Edit Department"
                    : "Add New Department"}
                </h2>

                <p>Enter the department information below.</p>
              </div>

              <button
                type="button"
                className="form-close"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label>Department Name *</label>

                <input
                  type="text"
                  value={departmentName}
                  onChange={(e) => setDepartmentName(e.target.value)}
                  placeholder="Enter department name"
                  required
                  maxLength={50}
                  disabled={saving}
                />
              </div>

              <div className="form-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-btn"
                  disabled={saving || !departmentName.trim()}
                >
                  {saving
                    ? "Saving..."
                    : selectedDepartment
                      ? "Update Department"
                      : "Save Department"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Departments;
