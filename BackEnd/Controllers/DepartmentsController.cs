
using EmployeeManagementSystem.Data;
using EmployeeManagementSystem.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EmployeeManagementSystem.Data;
using EmployeeManagementSystem.Models;
namespace EmployeeManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DepartmentsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DepartmentsController(AppDbContext context)
        {
            _context = context;
        }

        // GET: api/Departments
        [HttpGet]
        public async Task<IActionResult> GetDepartments()
        {
            var departments = await _context.Departments
                .ToListAsync();

            return Ok(departments);
        }

        // GET: api/Departments/1
        [HttpGet("{id}")]
        public async Task<IActionResult> GetDepartment(int id)
        {
            var department = await _context.Departments
                .FindAsync(id);

            if (department == null)
                return NotFound("Department not found.");

            return Ok(department);
        }

        // POST: api/Departments
        [HttpPost]
        public async Task<IActionResult> AddDepartment(Department department)
        {
            if (string.IsNullOrWhiteSpace(department.DepartmentName))
                return BadRequest("Department name is required.");

            _context.Departments.Add(department);
            await _context.SaveChangesAsync();

            return Ok(department);
        }

        // PUT: api/Departments/1
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateDepartment(
            int id, Department department)
        {
            if (id != department.DepartmentId)
                return BadRequest("Department ID mismatch.");

            var existingDepartment = await _context.Departments
                .FindAsync(id);

            if (existingDepartment == null)
                return NotFound("Department not found.");

            if (string.IsNullOrWhiteSpace(department.DepartmentName))
                return BadRequest("Department name is required.");

            existingDepartment.DepartmentName = department.DepartmentName;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/Departments/1
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDepartment(int id)
        {
            var department = await _context.Departments
                .FindAsync(id);

            if (department == null)
                return NotFound("Department not found.");

            _context.Departments.Remove(department);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
