// Initialize data array to store time and velocity values
let dataPoints = [];

// Initialize Chart.js
const ctx = document.getElementById('velocityChart').getContext('2d');
let velocityChart = new Chart(ctx, {
    type: 'line',
    data: {
        datasets: [{
            label: 'Velocity (m/s)',
            data: [],
            borderColor: '#4e73df',
            backgroundColor: 'rgba(78, 115, 223, 0.1)',
            borderWidth: 2,
            pointBackgroundColor: '#4e73df',
            pointRadius: 6,
            pointHoverRadius: 8,
            fill: true,
            tension: 0.3,
            pointHitRadius: 10
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            title: {
                display: true,
                text: 'Speed vs Time Graph',
                font: {
                    size: 18,
                    weight: 'bold'
                },
                padding: {
                    top: 10,
                    bottom: 20
                }
            },
        },
        interaction: {
            intersect: false,
            mode: 'index',
            axis: 'x'
        },
        layout: {
            padding: {
                left: 20,
                right: 20,
                top: 20,
                bottom: 20
            }
        },
        scales: {
            x: {
                type: 'linear',
                position: {y: 0},  // Posiciona el eje X en y=0
                title: {
                    display: true,
                    text: 'Time / s',
                    font: {
                        weight: 'bold',
                        size: 14
                    }
                },
                grid: {
                    display: true,
                    color: 'rgba(0, 0, 0, 0.05)'
                },
                ticks: {
                    stepSize: 1,
                    precision: 0
                },
                min: 0,
                max: 10,
                beginAtZero: true,
                suggestedMin: 0  // Asegura que el eje comience en 0
            },
            y: {
                title: {
                    display: true,
                    text: 'Speed / ms⁻¹',
                    font: {
                        weight: 'bold',
                        size: 14
                    }
                },
                grid: {
                    display: true,
                    color: 'rgba(0, 0, 0, 0.05)'
                },
                min: 0,
                max: 10,
                beginAtZero: true,
                suggestedMin: 0,  // Asegura que el eje comience en 0
                ticks: {
                    stepSize: 0.1,
                    precision: 1
                }
            }
        },
        plugins: {
            tooltip: {
                callbacks: {
                    label: function(context) {
                        return `(${context.parsed.x}, ${context.parsed.y})`;
                    },
                    title: function(context) {
                        return `Coordenadas`;
                    }
                },
                displayColors: false,
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleFont: {
                    size: 14,
                    weight: 'bold'
                },
                bodyFont: {
                    size: 14
                },
                padding: 10,
                cornerRadius: 4
            },
            legend: {
                position: 'top',
                labels: {
                    font: {
                        size: 14
                    }
                }
            }
        },
        onClick: (e) => {
            // Add point on graph click if needed
            // const canvasPosition = getCanvasPosition(e);
            // const graphPoint = getGraphPoint(canvasPosition);
            // addDataPoint(graphPoint.x, graphPoint.y);
        }
    }
});

// DOM Elements
const timeInput = document.getElementById('time');
const velocityInput = document.getElementById('velocity');
const addPointBtn = document.getElementById('addPoint');
const clearAllBtn = document.getElementById('clearAll');
const dataTable = document.getElementById('dataTable');

// Add data point from form
function addDataPoint(time, velocity) {
    // Validate inputs
    if (time === '' || velocity === '') {
        alert('Please enter both time and velocity values');
        return;
    }

    time = parseFloat(time);
    velocity = parseFloat(velocity);

    // Add to dataPoints array
    dataPoints.push({ x: time, y: velocity });
    
    // Sort by time
    dataPoints.sort((a, b) => a.x - b.x);
    
    // Update chart
    updateChart();
    
    // Update table
    updateTable();
    
    // Clear form
    timeInput.value = '';
    velocityInput.value = '';
    timeInput.focus();
}

// Update chart with current data
function updateChart() {
    velocityChart.data.datasets[0].data = dataPoints;
    
    // Adjust y-axis to show a bit more space
    if (dataPoints.length > 0) {
        const velocities = dataPoints.map(p => p.y);
        const maxVelocity = Math.max(...velocities);
        const minVelocity = Math.min(...velocities);
        const padding = Math.max(1, (maxVelocity - minVelocity) * 0.2);
        
        velocityChart.options.scales.y.min = Math.min(0, minVelocity) - padding;
        velocityChart.options.scales.y.max = maxVelocity + padding;
    }
    
    velocityChart.update();
}

// Update data table
function updateTable() {
    // Clear table
    dataTable.innerHTML = '';
    
    // Add rows for each data point
    dataPoints.forEach((point, index) => {
        const row = document.createElement('tr');
        row.className = 'new-point';
        
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${point.x.toFixed(2)}</td>
            <td>${point.y.toFixed(2)}</td>
            <td>
                <button class="btn btn-sm btn-outline-danger delete-btn" data-index="${index}">
                    <i class="bi bi-trash"></i> Delete
                </button>
            </td>
        `;
        
        dataTable.appendChild(row);
    });
    
    // Add event listeners to delete buttons
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.closest('.delete-btn').dataset.index);
            dataPoints.splice(index, 1);
            updateChart();
            updateTable();
        });
    });
}

// Event Listeners
addPointBtn.addEventListener('click', () => {
    addDataPoint(timeInput.value, velocityInput.value);
});

// Add point on Enter key
[timeInput, velocityInput].forEach(input => {
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addDataPoint(timeInput.value, velocityInput.value);
        }
    });
});

clearAllBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all data points?')) {
        dataPoints = [];
        updateChart();
        updateTable();
    }
});

// Initialize with zero values
function addSampleData() {
    // Add a single data point at (0, 0)
    addDataPoint(0, 0);
}

// Initialize with sample data
addSampleData();
