document.addEventListener('DOMContentLoaded', function() {
    // Load saved data if it exists
    loadData();
    
    // Add save button event listener
    document.getElementById('saveData').addEventListener('click', saveData);
    
    // Remove the add row button since we have fixed rows
    const addButton = document.getElementById('addRow');
    if (addButton) {
        addButton.remove();
    }
});

// No se necesita la función deleteRow ya que no habrá eliminación de filas

function saveData() {
    const tbody = document.getElementById('tableBody');
    const rows = tbody.getElementsByTagName('tr');
    const data = [];
    
    for (let row of rows) {
        const cells = row.getElementsByTagName('td');
        // Only save rows where the ID is either 'Strengths' or 'Weaknesses'
        const id = cells[0].textContent.trim();
        if (id === 'Strengths' || id === 'Weaknesses') {
            const rowData = {
                id: id,
                nombre: cells[1].textContent.trim(),
                apellido: cells[2].textContent.trim()
            };
            data.push(rowData);
        }
    }
    
    // Guardar en localStorage
    localStorage.setItem('tableData', JSON.stringify(data));
    showMessage('Data saved successfully!', 'success');
}

function loadData() {
    const savedData = localStorage.getItem('tableData');
    if (savedData) {
        const data = JSON.parse(savedData);
        const tbody = document.getElementById('tableBody');
        const rows = tbody.getElementsByTagName('tr');
        
        // Cargar datos en las filas existentes
        for (let i = 0; i < Math.min(rows.length, data.length); i++) {
            const cells = rows[i].getElementsByTagName('td');
            cells[0].textContent = data[i].id;
            cells[1].textContent = data[i].nombre;
            cells[2].textContent = data[i].apellido;
        }
    }
}

function showMessage(message, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = message;
    messageDiv.className = 'message ' + type;
    messageDiv.style.display = 'block';
    
    // Ocultar mensaje después de 3 segundos
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 3000);
}
