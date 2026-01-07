document.addEventListener('DOMContentLoaded', () => {
    const hrTableBody = document.querySelector('#hrTable tbody');
    const addBtn = document.getElementById('addEmployeeBtn');
    const searchInput = document.getElementById('searchInput');
    const summary = document.getElementById('summary');

    // Sample employee data
    let employees = [
        { id: 1, name: "John Doe", attendance: "Present", salary: 2000 },
        { id: 2, name: "Jane Smith", attendance: "Absent", salary: 1800 },
        { id: 3, name: "Alice Brown", attendance: "Present", salary: 2200 },
        { id: 4, name: "Bob Johnson", attendance: "Present", salary: 1900 }
    ];

    function renderTable(data) {
        hrTableBody.innerHTML = '';
        data.forEach(emp => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${emp.id}</td>
                <td contenteditable="true">${emp.name}</td>
                <td class="attendance ${emp.attendance.toLowerCase()}">${emp.attendance}</td>
                <td contenteditable="true">${emp.salary}</td>
                <td>
                    <button class="btn btn-toggle">Toggle Attendance</button>
                    <button class="btn btn-delete">Delete</button>
                </td>
            `;
            hrTableBody.appendChild(row);
        });
        updateSummary(data);
    }

    function updateSummary(data) {
        const total = data.length;
        const present = data.filter(e => e.attendance === "Present").length;
        const absent = total - present;
        const totalPayroll = data.reduce((sum, e) => sum + (e.attendance === "Present" ? e.salary : 0), 0);
        summary.textContent = `Total Employees: ${total} | Present: ${present} | Absent: ${absent} | Total Payroll: $${totalPayroll}`;
    }

    // Initial render
    renderTable(employees);

    // Table button events (Toggle & Delete)
    hrTableBody.addEventListener('click', (e) => {
        const row = e.target.closest('tr');
        const index = row.rowIndex - 1; // adjust for header
        if (e.target.classList.contains('btn-toggle')) {
            employees[index].attendance = (employees[index].attendance === "Present") ? "Absent" : "Present";
            renderTable(employees);
        }
        if (e.target.classList.contains('btn-delete')) {
            if (confirm(`Delete ${employees[index].name}?`)) {
                employees.splice(index, 1);
                renderTable(employees);
            }
        }
    });

    // Add employee
    addBtn.addEventListener('click', () => {
        const newId = employees.length ? Math.max(...employees.map(e => e.id)) + 1 : 1;
        const newEmployee = { id: newId, name: "New Employee", attendance: "Absent", salary: 0 };
        employees.push(newEmployee);
        renderTable(employees);
    });

    // Search filter
    searchInput.addEventListener('input', () => {
        const term = searchInput.value.toLowerCase();
        const filtered = employees.filter(e => e.name.toLowerCase().includes(term));
        renderTable(filtered);
    });

    // Inline edit saving
    hrTableBody.addEventListener('blur', (e) => {
        if (e.target.tagName === "TD" && e.target.cellIndex === 1) {
            const row = e.target.closest('tr');
            const index = row.rowIndex - 1;
            employees[index].name = e.target.textContent.trim();
        }
        if (e.target.tagName === "TD" && e.target.cellIndex === 3) {
            const row = e.target.closest('tr');
            const index = row.rowIndex - 1;
            const val = parseFloat(e.target.textContent.trim());
            employees[index].salary = isNaN(val) ? 0 : val;
        }
        updateSummary(employees);
    }, true);
});
