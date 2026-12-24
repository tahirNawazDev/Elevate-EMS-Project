
const API_URL = "https://localhost:7014/api/Departments";

// GET ALL DEPARTMENTS
export async function getDepartments() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("Failed to fetch departments.");
  }

  return await response.json();
}

// ADD DEPARTMENT
export async function addDepartment(department) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(department),
  });

  if (!response.ok) {
    throw new Error("Failed to add department.");
  }

  return await response.json();
}

// UPDATE DEPARTMENT
export async function updateDepartment(id, department) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(department),
  });

  if (!response.ok) {
    throw new Error("Failed to update department.");
  }

  return true;
}

// DELETE DEPARTMENT
export async function deleteDepartment(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete department.");
  }

  return true;
}
