
import { useState, useEffect } from "react";
import {
  addEmployee,
  updateEmployee,
} from "../services/employeeService";
import { getDepartments } from "../services/departmentService";

function EmployeeForm({ onClose, onEmployeeAdded, employeeToEdit }) {

  const [formData, setFormData] = useState(() => ({
    firstName: employeeToEdit?.firstName || "",
    lastName: employeeToEdit?.lastName || "",
    email: employeeToEdit?.email || "",
    phone: employeeToEdit?.phone || "",
    departmentId: employeeToEdit
      ? String(employeeToEdit.departmentId)
      : "",
    salary: employeeToEdit
      ? String(employeeToEdit.salary ?? "")
      : "",
    joiningDate: employeeToEdit?.joiningDate
      ? employeeToEdit.joiningDate.slice(0, 10)
      : "",
  }));

  const [departments, setDepartments] = useState([]);
  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  // FETCH DEPARTMENTS
  useEffect(() => {
    async function loadDepartments() {
      try {
        const data = await getDepartments();
        setDepartments(data);
      } catch (err) {
        setError("Unable to load departments.");
        console.error("Department loading error:", err);
      } finally {
        setLoadingDepartments(false);
      }
    }

    loadDepartments();
  }, []);

  // VALIDATE FORM
  function validateForm() {
    const errors = {};

    const namePattern = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^\d{10}$/;

    if (!formData.firstName.trim()) {
      errors.firstName = "First name is required.";
    } else if (!namePattern.test(formData.firstName.trim())) {
      errors.firstName = "Enter a valid first name.";
    }

    if (!formData.lastName.trim()) {
      errors.lastName = "Last name is required.";
    } else if (!namePattern.test(formData.lastName.trim())) {
      errors.lastName = "Enter a valid last name.";
    }

    if (!formData.email.trim()) {
      errors.email = "Email address is required.";
    } else if (!emailPattern.test(formData.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    if (
      formData.phone.trim() &&
      !phonePattern.test(formData.phone.trim())
    ) {
      errors.phone = "Phone number must be exactly 10 digits.";
    }

    if (!formData.departmentId) {
      errors.departmentId = "Please select a department.";
    }

    const salary = Number(formData.salary);

    if (!formData.salary.trim()) {
      errors.salary = "Salary is required.";
    } else if (!Number.isFinite(salary) || salary <= 0) {
      errors.salary = "Salary must be greater than 0.";
    } else if (!/^\d+(\.\d{1,2})?$/.test(formData.salary.trim())) {
      errors.salary = "Enter a valid salary with up to 2 decimal places.";
    } else if (salary > 99999999.99) {
      errors.salary = "Salary exceeds the allowed limit.";
    }

    if (!formData.joiningDate) {
      errors.joiningDate = "Joining date is required.";
    } else {
      const selectedDate = new Date(`${formData.joiningDate}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (Number.isNaN(selectedDate.getTime())) {
        errors.joiningDate = "Please enter a valid joining date.";
      } else if (selectedDate > today) {
        errors.joiningDate = "Joining date cannot be in the future.";
      }
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  }

  // HANDLE INPUT CHANGES
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setFieldErrors((previousErrors) => ({
      ...previousErrors,
      [name]: "",
    }));

    setError("");
  }

  // SUBMIT FORM
  async function handleSubmit(e) {
    e.preventDefault();

    if (saving) return;

    setError("");

    if (!validateForm()) {
      return;
    }

    const employee = {
      ...formData,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim() || null,
      employeeId: employeeToEdit
        ? employeeToEdit.employeeId
        : 0,
      departmentId: Number(formData.departmentId),
      salary: Number(formData.salary),
    };

    try {
      setSaving(true);

      if (employeeToEdit) {
        await updateEmployee(employeeToEdit.employeeId, employee);
      } else {
        await addEmployee(employee);
      }

      await onEmployeeAdded?.();

      alert(
        employeeToEdit
          ? "Employee updated successfully!"
          : "Employee added successfully!"
      );

      onClose();

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  // INPUT ERROR CLASS
  function getInputClass(fieldName) {
    return fieldErrors[fieldName] ? "input-error" : "";
  }

  return (
    <div className="form-overlay">
      <div className="employee-form-card">

        <div className="form-header">
          <div>
            <span className="page-label">
              {employeeToEdit ? "UPDATE RECORD" : "NEW RECORD"}
            </span>

            <h2>
              {employeeToEdit ? "Edit Employee" : "Add New Employee"}
            </h2>

            <p>
              {employeeToEdit
                ? "Update the employee information below."
                : "Enter the employee information below."}
            </p>
          </div>

          <button
            type="button"
            className="form-close"
            onClick={onClose}
            disabled={saving}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">

            <div className="form-group">
              <label>First Name *</label>
              <input
                className={getInputClass("firstName")}
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                type="text"
                maxLength={50}
                placeholder="Enter first name"
              />
              {fieldErrors.firstName && (
                <small className="field-error">
                  {fieldErrors.firstName}
                </small>
              )}
            </div>

            <div className="form-group">
              <label>Last Name *</label>
              <input
                className={getInputClass("lastName")}
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                type="text"
                maxLength={50}
                placeholder="Enter last name"
              />
              {fieldErrors.lastName && (
                <small className="field-error">
                  {fieldErrors.lastName}
                </small>
              )}
            </div>

            <div className="form-group">
              <label>Email Address *</label>
              <input
                className={getInputClass("email")}
                name="email"
                value={formData.email}
                onChange={handleChange}
                type="email"
                maxLength={100}
                placeholder="name@example.com"
              />
              {fieldErrors.email && (
                <small className="field-error">
                  {fieldErrors.email}
                </small>
              )}
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                className={getInputClass("phone")}
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="10 digit phone number"
              />
              {fieldErrors.phone && (
                <small className="field-error">
                  {fieldErrors.phone}
                </small>
              )}
            </div>

            <div className="form-group">
              <label>Department *</label>

              <select
                className={getInputClass("departmentId")}
                name="departmentId"
                value={formData.departmentId}
                onChange={handleChange}
                disabled={loadingDepartments}
              >
                <option value="">
                  {loadingDepartments
                    ? "Loading departments..."
                    : "Select department"}
                </option>

                {departments.map((department) => (
                  <option
                    key={department.departmentId}
                    value={department.departmentId}
                  >
                    {department.departmentName}
                  </option>
                ))}
              </select>

              {fieldErrors.departmentId && (
                <small className="field-error">
                  {fieldErrors.departmentId}
                </small>
              )}
            </div>

            <div className="form-group">
              <label>Salary *</label>
              <input
                className={getInputClass("salary")}
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                type="number"
                min="0.01"
                max="99999999.99"
                step="0.01"
                placeholder="Enter salary"
              />
              {fieldErrors.salary && (
                <small className="field-error">
                  {fieldErrors.salary}
                </small>
              )}
            </div>

            <div className="form-group full-width">
              <label>Joining Date *</label>
              <input
                className={getInputClass("joiningDate")}
                name="joiningDate"
                value={formData.joiningDate}
                onChange={handleChange}
                type="date"
                max={new Date().toLocaleDateString("en-CA")}
              />
              {fieldErrors.joiningDate && (
                <small className="field-error">
                  {fieldErrors.joiningDate}
                </small>
              )}
            </div>

          </div>

          {error && (
            <p className="error-message">{error}</p>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-btn"
              disabled={
                saving ||
                loadingDepartments ||
                departments.length === 0
              }
            >
              {saving
                ? "Saving..."
                : employeeToEdit
                  ? "Update Employee"
                  : "Save Employee"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default EmployeeForm;
