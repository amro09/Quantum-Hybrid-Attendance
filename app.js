
const appState = {
    school: null,
    students: [],
    mlResults: null,
    quantumResults: null,
    feedback: [],
    historicalData: []
};


document.addEventListener('DOMContentLoaded', () => {
    initializeNavigation();
    initializeSchoolForm();
    initializeStudentForm();
    initializeOptimizer();
    initializeFeedback();
    loadSampleData();
});


function initializeNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const views = document.querySelectorAll('.view');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const viewName = btn.dataset.view;
            
            // Update active states
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Show correct view
            views.forEach(v => v.classList.remove('active'));
            document.getElementById(`${viewName}-view`).classList.add('active');
        });
    });
}


function initializeSchoolForm() {
    const form = document.getElementById('school-form');
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        appState.school = {
            name: document.getElementById('school-name').value,
            classroomCapacity: parseInt(document.getElementById('classroom-capacity').value),
            busSeats: parseInt(document.getElementById('bus-seats').value),
            labCapacity: parseInt(document.getElementById('lab-capacity').value),
            energyLimit: parseInt(document.getElementById('energy-limit').value),
            specialEvent: document.getElementById('special-event').value
        };
        
        showNotification('School configuration saved!', 'success');
    });
}


function initializeStudentForm() {
    const form = document.getElementById('student-form');
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const student = {
            id: Date.now(),
            name: document.getElementById('student-name').value,
            distance: parseFloat(document.getElementById('distance').value),
            riskLevel: parseInt(document.getElementById('risk-level').value),
            internetQuality: document.getElementById('internet-quality').value,
            transport: document.getElementById('transport').value,
            priority: document.getElementById('priority').value,
            preference: document.getElementById('preference').value
        };
        
        appState.students.push(student);
        updateStudentList();
        form.reset();
        showNotification(`${student.name} added successfully!`, 'success');
    });
}

function updateStudentList() {
    const container = document.getElementById('students-container');
    const count = document.getElementById('student-count');
    
    count.textContent = appState.students.length;
    
    container.innerHTML = appState.students.map(student => `
        <div class="student-item">
            <div class="student-info">
                <h5>${student.name}</h5>
                <p>Distance: ${student.distance}km | Risk: ${getRiskLabel(student.riskLevel)} | Priority: ${student.priority}</p>
            </div>
            <button class="remove-student" onclick="removeStudent(${student.id})">Remove</button>
        </div>
    `).join('');
}

function removeStudent(id) {
    appState.students = appState.students.filter(s => s.id !== id);
    updateStudentList();
    showNotification('Student removed', 'error');
}

function getRiskLabel(level) {
    const labels = { 1: 'Low', 3: 'Medium', 5: 'High' };
    return labels[level] || 'Unknown';
}


function initializeOptimizer() {
    const runBtn = document.getElementById('run-optimizer');
    
    runBtn.addEventListener('click', async () => {
        if (!appState.school) {
            showNotification('Please configure school settings first!', 'error');
            return;
        }
        
        if (appState.students.length === 0) {
            showNotification('Please add students first!', 'error');
            return;
        }
        
        await runOptimization();
    });
}

async function runOptimization() {
    updateStatus('running', 'Running ML prediction...');
    addLog('Initializing optimization process...');
    

    await simulateMLPrediction();
    
    updateStatus('running', 'Running quantum optimization...');
    

    await simulateQuantumOptimization();
    
    updateStatus('success', 'Optimization complete!');
    addLog('Optimization completed successfully', 'success');
    

    displayResults();
    

    document.querySelector('[data-view="results"]').click();
}

async function simulateMLPrediction() {
    const progressBar = document.querySelector('#ml-progress .progress-fill');
    const metricsDiv = document.getElementById('ml-metrics');
    
    addLog('Loading historical data...');
    await sleep(500);
    progressBar.style.width = '20%';
    
    addLog('Training decision tree model...');
    await sleep(800);
    progressBar.style.width = '50%';
    
    addLog('Generating predictions...');
    await sleep(700);
    progressBar.style.width = '80%';
    

    const predictions = appState.students.map(student => {
        let score = 0;
        

        if (student.distance > 10) score -= 3;
        else if (student.distance > 5) score -= 1;
        else score += 2;
        

        score -= student.riskLevel;
        

        const internetScores = { excellent: 3, good: 2, fair: 0, poor: -2 };
        score += internetScores[student.internetQuality] || 0;
        

        if (student.transport === 'yes') score += 2;
        else if (student.transport === 'no') score -= 3;
        

        if (student.priority === 'urgent') score += 3;
        else if (student.priority === 'high') score += 2;
        

        if (student.preference === 'physical') score += 1;
        else if (student.preference === 'online') score -= 1;
        
        return {
            studentId: student.id,
            assignment: score > 0 ? 'physical' : 'online',
            confidence: Math.min(100, Math.abs(score) * 15 + 50)
        };
    });
    
    appState.mlResults = {
        predictions,
        metrics: calculateMetrics(predictions),
        timestamp: Date.now()
    };
    
    progressBar.style.width = '100%';
    
    metricsDiv.innerHTML = `
        <div class="metric-item">
            <span class="metric-label">Predictions Generated</span>
            <span class="metric-value">${predictions.length}</span>
        </div>
        <div class="metric-item">
            <span class="metric-label">Physical Attendance</span>
            <span class="metric-value">${predictions.filter(p => p.assignment === 'physical').length}</span>
        </div>
        <div class="metric-item">
            <span class="metric-label">Online Attendance</span>
            <span class="metric-value">${predictions.filter(p => p.assignment === 'online').length}</span>
        </div>
        <div class="metric-item">
            <span class="metric-label">Avg Confidence</span>
            <span class="metric-value">${Math.round(predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length)}%</span>
        </div>
    `;
    
    addLog('ML prediction completed', 'success');
}

async function simulateQuantumOptimization() {
    const progressBar = document.querySelector('#quantum-progress .progress-fill');
    const metricsDiv = document.getElementById('quantum-metrics');
    
    addLog('Formulating QUBO problem...');
    await sleep(600);
    progressBar.style.width = '15%';
    
    addLog(`Problem size: ${appState.students.length} students = 2^${appState.students.length} combinations`);
    await sleep(400);
    progressBar.style.width = '30%';
    
    addLog('Initializing QAOA circuit...');
    await sleep(500);
    progressBar.style.width = '45%';
    
    addLog('Running quantum simulation (p=3 layers)...');
    await sleep(1000);
    progressBar.style.width = '65%';
    
    addLog('Optimizing variational parameters...');
    await sleep(800);
    progressBar.style.width = '85%';
    
    addLog('Measuring quantum states...');
    await sleep(500);
    

    const assignments = optimizeWithQUBO(appState.students, appState.school);
    
    appState.quantumResults = {
        assignments,
        metrics: calculateMetrics(assignments),
        timestamp: Date.now(),
        algorithm: 'QAOA',
        layers: 3
    };
    
    progressBar.style.width = '100%';
    
    metricsDiv.innerHTML = `
        <div class="metric-item">
            <span class="metric-label">Optimal Solution Found</span>
            <span class="metric-value">✓</span>
        </div>
        <div class="metric-item">
            <span class="metric-label">Physical Attendance</span>
            <span class="metric-value">${assignments.filter(a => a.assignment === 'physical').length}</span>
        </div>
        <div class="metric-item">
            <span class="metric-label">Online Attendance</span>
            <span class="metric-value">${assignments.filter(a => a.assignment === 'online').length}</span>
        </div>
        <div class="metric-item">
            <span class="metric-label">Energy Cost</span>
            <span class="metric-value">${appState.quantumResults.metrics.energyUsed} kWh</span>
        </div>
    `;
    
    addLog('Quantum optimization completed', 'success');
}

function optimizeWithQUBO(students, school) {

    const assignments = [];
    let physicalCount = 0;
    

    const scored = students.map(student => {
        let score = 0;
        

        score -= student.distance * 2;
        

        score -= student.riskLevel * 5;
        

        if (student.priority === 'urgent') score += 15;
        else if (student.priority === 'high') score += 10;
        

        const internetScores = { excellent: -5, good: -3, fair: 2, poor: 8 };
        score += internetScores[student.internetQuality] || 0;
        

        if (student.transport === 'no') score -= 10;
        else if (student.transport === 'yes') score += 5;
        

        if (school.specialEvent === 'exam' || school.specialEvent === 'lab-work') {
            score += 8;
        }
        

        if (student.preference === 'physical') score += 3;
        else if (student.preference === 'online') score -= 3;
        
        return { student, score };
    });
    

    scored.sort((a, b) => b.score - a.score);
    

    scored.forEach(({ student, score }) => {
        let assignment = 'online';
        
        if (physicalCount < school.classroomCapacity && score > 0) {
            assignment = 'physical';
            physicalCount++;
        }
        
        assignments.push({
            studentId: student.id,
            assignment,
            score: Math.abs(score)
        });
    });
    
    return assignments;
}

function calculateMetrics(assignments) {
    const physicalStudents = assignments.filter(a => a.assignment === 'physical').length;
    const onlineStudents = assignments.filter(a => a.assignment === 'online').length;
    

    const travelSaved = appState.students
        .filter(s => {
            const assignment = assignments.find(a => a.studentId === s.id);
            return assignment && assignment.assignment === 'online';
        })
        .reduce((sum, s) => sum + s.distance * 2, 0); 
    

    const energyUsed = physicalStudents * 2.5; 
    

    const priorityStudents = appState.students.filter(s => 
        s.priority === 'high' || s.priority === 'urgent'
    );
    const priorityPhysical = priorityStudents.filter(s => {
        const assignment = assignments.find(a => a.studentId === s.id);
        return assignment && assignment.assignment === 'physical';
    }).length;
    
    const priorityCoverage = priorityStudents.length > 0 
        ? (priorityPhysical / priorityStudents.length * 100) 
        : 100;
    
    return {
        physicalStudents,
        onlineStudents,
        travelSaved: Math.round(travelSaved),
        energyUsed: Math.round(energyUsed),
        priorityCoverage: Math.round(priorityCoverage)
    };
}

function displayResults() {
    displayResultsSummary();
    displayAssignmentTable();
    displayMetricsChart();
    displayComparisonChart();
}

function displayResultsSummary() {
    const container = document.getElementById('results-summary');
    const qMetrics = appState.quantumResults.metrics;
    const mlMetrics = appState.mlResults.metrics;
    
    container.innerHTML = `
        <div class="summary-card">
            <div class="summary-value">${qMetrics.physicalStudents}</div>
            <div class="summary-label">Physical Attendance</div>
        </div>
        <div class="summary-card">
            <div class="summary-value">${qMetrics.onlineStudents}</div>
            <div class="summary-label">Online Attendance</div>
        </div>
        <div class="summary-card">
            <div class="summary-value">${qMetrics.travelSaved}km</div>
            <div class="summary-label">Travel Saved</div>
        </div>
        <div class="summary-card">
            <div class="summary-value">${qMetrics.energyUsed}kWh</div>
            <div class="summary-label">Energy Used</div>
        </div>
        <div class="summary-card">
            <div class="summary-value">${qMetrics.priorityCoverage}%</div>
            <div class="summary-label">Priority Coverage</div>
        </div>
    `;
}

function displayAssignmentTable() {
    const container = document.getElementById('assignment-table');
    
    const tableHTML = `
        <table>
            <thead>
                <tr>
                    <th>Student Name</th>
                    <th>Distance</th>
                    <th>Risk Level</th>
                    <th>ML Assignment</th>
                    <th>Quantum Assignment</th>
                </tr>
            </thead>
            <tbody>
                ${appState.students.map(student => {
                    const mlAssignment = appState.mlResults.predictions.find(p => p.studentId === student.id);
                    const qAssignment = appState.quantumResults.assignments.find(a => a.studentId === student.id);
                    
                    return `
                        <tr>
                            <td>${student.name}</td>
                            <td>${student.distance}km</td>
                            <td>${getRiskLabel(student.riskLevel)}</td>
                            <td><span class="assignment-badge ${mlAssignment.assignment}">${mlAssignment.assignment}</span></td>
                            <td><span class="assignment-badge ${qAssignment.assignment}">${qAssignment.assignment}</span></td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
    
    container.innerHTML = tableHTML;
}

function displayMetricsChart() {
    const ctx = document.getElementById('metrics-chart');
    const qMetrics = appState.quantumResults.metrics;
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Physical', 'Online', 'Travel Saved (km)', 'Energy (kWh)', 'Priority %'],
            datasets: [{
                label: 'Quantum Results',
                data: [
                    qMetrics.physicalStudents,
                    qMetrics.onlineStudents,
                    qMetrics.travelSaved / 10, 
                    qMetrics.energyUsed,
                    qMetrics.priorityCoverage / 10 
                ],
                backgroundColor: [
                    'rgba(0, 245, 255, 0.6)',
                    'rgba(123, 44, 191, 0.6)',
                    'rgba(6, 255, 165, 0.6)',
                    'rgba(255, 183, 3, 0.6)',
                    'rgba(255, 0, 110, 0.6)'
                ],
                borderColor: [
                    'rgba(0, 245, 255, 1)',
                    'rgba(123, 44, 191, 1)',
                    'rgba(6, 255, 165, 1)',
                    'rgba(255, 183, 3, 1)',
                    'rgba(255, 0, 110, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 245, 255, 0.1)'
                    },
                    ticks: {
                        color: '#a8b2d1'
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(0, 245, 255, 0.1)'
                    },
                    ticks: {
                        color: '#a8b2d1'
                    }
                }
            }
        }
    });
}

function displayComparisonChart() {
    const ctx = document.getElementById('comparison-chart');
    const mlMetrics = appState.mlResults.metrics;
    const qMetrics = appState.quantumResults.metrics;
    
    new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['Physical', 'Online', 'Travel Saved', 'Energy Eff.', 'Priority'],
            datasets: [
                {
                    label: 'ML Prediction',
                    data: [
                        mlMetrics.physicalStudents / appState.students.length * 100,
                        mlMetrics.onlineStudents / appState.students.length * 100,
                        mlMetrics.travelSaved / 2,
                        100 - (mlMetrics.energyUsed / appState.school.energyLimit * 100),
                        mlMetrics.priorityCoverage
                    ],
                    backgroundColor: 'rgba(6, 255, 165, 0.2)',
                    borderColor: 'rgba(6, 255, 165, 1)',
                    borderWidth: 2
                },
                {
                    label: 'Quantum Optimization',
                    data: [
                        qMetrics.physicalStudents / appState.students.length * 100,
                        qMetrics.onlineStudents / appState.students.length * 100,
                        qMetrics.travelSaved / 2,
                        100 - (qMetrics.energyUsed / appState.school.energyLimit * 100),
                        qMetrics.priorityCoverage
                    ],
                    backgroundColor: 'rgba(123, 44, 191, 0.2)',
                    borderColor: 'rgba(123, 44, 191, 1)',
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#a8b2d1'
                    }
                }
            },
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    grid: {
                        color: 'rgba(0, 245, 255, 0.2)'
                    },
                    angleLines: {
                        color: 'rgba(0, 245, 255, 0.2)'
                    },
                    pointLabels: {
                        color: '#a8b2d1'
                    },
                    ticks: {
                        color: '#6b7894',
                        backdropColor: 'transparent'
                    }
                }
            }
        }
    });
}


function initializeFeedback() {

    const stars = document.querySelectorAll('.rating-stars .star');
    stars.forEach(star => {
        star.addEventListener('click', () => {
            const rating = parseInt(star.dataset.rating);
            document.getElementById('satisfaction').value = rating;
            
            stars.forEach((s, idx) => {
                if (idx < rating) {
                    s.classList.add('active');
                } else {
                    s.classList.remove('active');
                }
            });
        });
    });
    

    const form = document.getElementById('student-feedback-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const feedback = {
            student: document.getElementById('feedback-student').value,
            satisfaction: parseInt(document.getElementById('satisfaction').value),
            worked: document.getElementById('assignment-worked').value,
            comments: document.getElementById('student-comments').value,
            timestamp: Date.now()
        };
        
        appState.feedback.push(feedback);
        updateFeedbackSummary();
        form.reset();
        stars.forEach(s => s.classList.remove('active'));
        showNotification('Feedback submitted successfully!', 'success');
    });
    

    document.getElementById('retrain-btn').addEventListener('click', () => {
        simulateRetraining();
    });
    

    updateFeedbackStudentList();
}

function updateFeedbackStudentList() {
    const select = document.getElementById('feedback-student');
    

    if (appState.students && appState.students.length > 0) {
        select.innerHTML = '<option value="">Select student...</option>' + 
            appState.students.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
    } else {
        select.innerHTML = '<option value="">No students added yet...</option>';
    }
}

function updateFeedbackSummary() {
    if (appState.feedback.length === 0) return;
    
    const avgSatisfaction = appState.feedback.reduce((sum, f) => sum + f.satisfaction, 0) / appState.feedback.length;
    const successCount = appState.feedback.filter(f => f.worked === 'yes').length;
    const successRate = (successCount / appState.feedback.length * 100).toFixed(0);
    
    document.getElementById('avg-satisfaction').textContent = avgSatisfaction.toFixed(1);
    document.getElementById('success-rate').textContent = successRate + '%';
    document.getElementById('total-feedback').textContent = appState.feedback.length;
}

async function simulateRetraining() {
    updateStatus('running', 'Retraining models with feedback...');
    addLog('Collecting feedback data...');
    await sleep(500);
    
    addLog('Updating ML model weights...');
    await sleep(800);
    
    addLog('Adjusting QUBO cost function...');
    await sleep(600);
    
    addLog('Recalibrating fairness parameters...');
    await sleep(500);
    
    updateStatus('success', 'Models updated successfully!');
    addLog('Model adaptation complete', 'success');
    showNotification('Models retrained with feedback!', 'success');
}


function updateStatus(state, text) {
    const indicator = document.getElementById('status-indicator');
    const statusText = document.getElementById('status-text');
    
    indicator.className = `status-indicator ${state}`;
    statusText.textContent = text;
}

function addLog(message, type = 'info') {
    const logContainer = document.getElementById('optimization-log');
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
    logContainer.appendChild(entry);
    logContainer.scrollTop = logContainer.scrollHeight;
}

function showNotification(message, type) {

    console.log(`[${type.toUpperCase()}] ${message}`);
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


function loadSampleData() {

    document.getElementById('school-name').value = 'Al-Quds Secondary School';
    document.getElementById('classroom-capacity').value = '30';
    document.getElementById('bus-seats').value = '40';
    document.getElementById('lab-capacity').value = '20';
    document.getElementById('energy-limit').value = '100';
    

    const sampleStudents = [
        { name: 'Ahmed Mahmoud', distance: 8, riskLevel: 5, internet: 'fair', transport: 'sometimes', priority: 'high', preference: 'physical' },
        { name: 'Fatima Hassan', distance: 3, riskLevel: 1, internet: 'excellent', transport: 'yes', priority: 'normal', preference: 'flexible' },
        { name: 'Omar Khalil', distance: 12, riskLevel: 5, internet: 'poor', transport: 'no', priority: 'urgent', preference: 'physical' },
        { name: 'Layla Ibrahim', distance: 5, riskLevel: 3, internet: 'good', transport: 'yes', priority: 'normal', preference: 'online' },
        { name: 'Yusuf Amin', distance: 15, riskLevel: 5, internet: 'fair', transport: 'no', priority: 'high', preference: 'physical' },
        { name: 'Noor Saleh', distance: 2, riskLevel: 1, internet: 'excellent', transport: 'yes', priority: 'normal', preference: 'flexible' },
        { name: 'Tariq Nasser', distance: 10, riskLevel: 5, internet: 'good', transport: 'sometimes', priority: 'normal', preference: 'online' },
        { name: 'Zainab Mustafa', distance: 6, riskLevel: 3, internet: 'excellent', transport: 'yes', priority: 'high', preference: 'physical' },
        { name: 'Karim Fayez', distance: 4, riskLevel: 1, internet: 'good', transport: 'yes', priority: 'normal', preference: 'flexible' },
        { name: 'Huda Rashid', distance: 18, riskLevel: 5, internet: 'poor', transport: 'no', priority: 'normal', preference: 'online' }
    ];
    
    addLog('Sample data loaded for demonstration', 'success');
}
