
using EmployeeManagementSystem.Data;
using EmployeeManagementSystem.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EmployeesController : ControllerBase
    {
        private readonly AppDbContext _context;

        // Dependency Injection
        public EmployeesController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/employees
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Employee>>> GetEmployees()
        {
            var employees = await _context.Employees
                .AsNoTracking()
                .OrderBy(e => e.EmployeeId)
                .ToListAsync();

            return Ok(employees);
        }

        // GET: api/employees/1
        [HttpGet("{id:int}")]
        public async Task<ActionResult<Employee>> GetEmployee(int id)
        {
            var employee = await _context.Employees
                .AsNoTracking()
                .FirstOrDefaultAsync(e => e.EmployeeId == id);

            if (employee == null)
            {
                return NotFound(new { message = "Employee not found." });
            }

            return Ok(employee);
        }

        // POST: api/employees
        [HttpPost]
        public async Task<ActionResult<Employee>> CreateEmployee(Employee employee)
        {
            var departmentExists = await _context.Departments
                .AnyAsync(d => d.DepartmentId == employee.DepartmentId);

            if (!departmentExists)
            {
                return BadRequest(new { message = "Invalid DepartmentId." });
            }

            var emailExists = await _context.Employees
                .AnyAsync(e => e.Email == employee.Email);

            if (emailExists)
            {
                return Conflict(new { message = "Email already exists." });
            }

            _context.Employees.Add(employee);
            await _context.SaveChangesAsync();

            return CreatedAtAction(
                nameof(GetEmployee),
                new { id = employee.EmployeeId },
                employee);
        }

        // PUT: api/employees/1
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateEmployee(
            int id, Employee updatedEmployee)
        {
            if (id != updatedEmployee.EmployeeId)
            {
                return BadRequest(new { message = "Employee ID mismatch." });
            }

            var employee = await _context.Employees.FindAsync(id);

            if (employee == null)
            {
                return NotFound(new { message = "Employee not found." });
            }

            var departmentExists = await _context.Departments
                .AnyAsync(d => d.DepartmentId == updatedEmployee.DepartmentId);

            if (!departmentExists)
            {
                return BadRequest(new { message = "Invalid DepartmentId." });
            }

            var emailExists = await _context.Employees
                .AnyAsync(e => e.Email == updatedEmployee.Email
                    && e.EmployeeId != id);

            if (emailExists)
            {
                return Conflict(new { message = "Email already exists." });
            }

            employee.FirstName = updatedEmployee.FirstName;
            employee.LastName = updatedEmployee.LastName;
            employee.Email = updatedEmployee.Email;
            employee.Phone = updatedEmployee.Phone;
            employee.DepartmentId = updatedEmployee.DepartmentId;
            employee.Salary = updatedEmployee.Salary;
            employee.JoiningDate = updatedEmployee.JoiningDate;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/employees/1
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteEmployee(int id)
        {
            var employee = await _context.Employees.FindAsync(id);

            if (employee == null)
            {
                return NotFound(new { message = "Employee not found." });
            }

            _context.Employees.Remove(employee);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}

