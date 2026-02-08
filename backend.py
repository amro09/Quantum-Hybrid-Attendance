"""
Quantum-Optimized Hybrid Attendance System Backend
Flask API with ML and Quantum Simulation
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from datetime import datetime
import json

app = Flask(__name__)
CORS(app)


state = {
    'school': None,
    'students': [],
    'historical_data': [],
    'feedback': []
}



class AttendancePredictor:
    """Simple ML predictor using decision tree logic"""
    
    def __init__(self):
        self.weights = {
            'distance': -0.3,
            'risk': -0.5,
            'internet_excellent': 0.3,
            'internet_good': 0.2,
            'internet_fair': 0.0,
            'internet_poor': -0.4,
            'transport_yes': 0.4,
            'transport_no': -0.5,
            'transport_sometimes': 0.0,
            'priority_urgent': 0.6,
            'priority_high': 0.4,
            'priority_normal': 0.0,
            'preference_physical': 0.2,
            'preference_online': -0.2,
            'preference_flexible': 0.0
        }
    
    def predict(self, student):
        """Predict attendance for a student"""
        score = 0.0
        

        score += self.weights['distance'] * student['distance']
        

        score += self.weights['risk'] * student['riskLevel']
        

        internet_key = f"internet_{student['internetQuality']}"
        score += self.weights.get(internet_key, 0)
        

        transport_key = f"transport_{student['transport']}"
        score += self.weights.get(transport_key, 0)
        

        priority_key = f"priority_{student['priority']}"
        score += self.weights.get(priority_key, 0)
        

        pref_key = f"preference_{student['preference']}"
        score += self.weights.get(pref_key, 0)
        

        assignment = 'physical' if score > 0 else 'online'
        confidence = min(100, abs(score) * 20 + 50)
        
        return {
            'studentId': student['id'],
            'assignment': assignment,
            'confidence': round(confidence, 2),
            'score': round(score, 2)
        }
    
    def train(self, feedback_data):
        """Update weights based on feedback"""
        if not feedback_data:
            return
        

        learning_rate = 0.1
        for feedback in feedback_data:
            if feedback['satisfaction'] < 3:

                for key in self.weights:
                    self.weights[key] *= (1 - learning_rate * 0.1)


class QuantumOptimizer:
    """QUBO-based quantum optimization simulator"""
    
    def __init__(self):
        self.cost_weights = {
            'distance': 2.0,
            'risk': 5.0,
            'energy': 3.0,
            'priority': -10.0,  
            'fairness': 4.0,
            'internet': 3.0,
            'transport': 4.0
        }
        self.iterations = []
    
    def formulate_qubo(self, students, school):
        """Convert problem to QUBO formulation"""
        n = len(students)
        Q = np.zeros((n, n))
        

        for i, student in enumerate(students):
            cost = 0.0
            

            cost += self.cost_weights['distance'] * student['distance']
            

            cost += self.cost_weights['risk'] * student['riskLevel']
            

            if student['priority'] == 'urgent':
                cost += self.cost_weights['priority'] * 1.5
            elif student['priority'] == 'high':
                cost += self.cost_weights['priority']
            

            internet_costs = {
                'excellent': -2.0,
                'good': -1.0,
                'fair': 1.0,
                'poor': 3.0
            }
            cost += internet_costs.get(student['internetQuality'], 0)
            

            transport_costs = {
                'yes': -2.0,
                'no': 4.0,
                'sometimes': 1.0
            }
            cost += transport_costs.get(student['transport'], 0)
            
            Q[i, i] = cost
        

        capacity_penalty = 20.0
        for i in range(n):
            for j in range(i + 1, n):
                Q[i, j] = capacity_penalty / n
        
        return Q
    
    def qaoa_simulation(self, Q, p=3):
        """Simulate QAOA circuit with p layers"""
        n = Q.shape[0]
        self.iterations = []
        

        state = np.random.rand(n)
        

        for layer in range(p):

            gamma = np.pi / (2 * (layer + 1))
            state = state * np.exp(-1j * gamma * np.diag(Q))
            

            beta = np.pi / (4 * (layer + 1))
            state = np.cos(beta) * state + 1j * np.sin(beta) * np.random.rand(n)
            

            current_assignment = (np.abs(state) > 0.5).astype(int)
            energy = self.evaluate_solution(current_assignment, Q)
            self.iterations.append({
                'layer': layer + 1,
                'energy': energy,
                'assignment': current_assignment.tolist()
            })
        

        final_state = (np.abs(state) > 0.5).astype(int)
        return final_state
    
    def evaluate_solution(self, x, Q):
        """Evaluate QUBO energy for solution x"""
        return x.T @ Q @ x
    
    def optimize(self, students, school):
        """Main optimization routine"""
        Q = self.formulate_qubo(students, school)
        

        raw_solution = self.qaoa_simulation(Q, p=3)
        

        assignments = self.post_process(raw_solution, students, school)
        
        return assignments
    
    def post_process(self, solution, students, school):
        """Enforce capacity and other hard constraints"""
        capacity = school['classroomCapacity']
        

        scores = []
        for i, student in enumerate(students):
            score = 0.0
            

            if solution[i] == 1:
                score += 10.0
            

            score -= student['distance'] * 0.5
            score -= student['riskLevel'] * 2.0
            
            if student['priority'] == 'urgent':
                score += 15.0
            elif student['priority'] == 'high':
                score += 10.0
            
            internet_scores = {
                'excellent': -5.0,
                'good': -3.0,
                'fair': 2.0,
                'poor': 8.0
            }
            score += internet_scores.get(student['internetQuality'], 0)
            
            if student['transport'] == 'no':
                score -= 10.0
            elif student['transport'] == 'yes':
                score += 5.0
            
            scores.append({
                'index': i,
                'student': student,
                'score': score
            })
        

        scores.sort(key=lambda x: x['score'], reverse=True)
        

        assignments = []
        physical_count = 0
        
        for item in scores:
            student = item['student']
            if physical_count < capacity and item['score'] > 0:
                assignment = 'physical'
                physical_count += 1
            else:
                assignment = 'online'
            
            assignments.append({
                'studentId': student['id'],
                'assignment': assignment,
                'score': round(item['score'], 2)
            })
        
        return assignments
    
    def update_weights(self, feedback_data):
        """Adjust cost function weights based on feedback"""
        if not feedback_data:
            return
        
        avg_satisfaction = np.mean([f['satisfaction'] for f in feedback_data])
        
        if avg_satisfaction < 3.0:
            # Increase priority weight if low satisfaction
            self.cost_weights['priority'] *= 1.1
            self.cost_weights['risk'] *= 1.05



ml_predictor = AttendancePredictor()
quantum_optimizer = QuantumOptimizer()

@app.route('/api/configure-school', methods=['POST'])
def configure_school():
    """Save school configuration"""
    data = request.json
    state['school'] = data
    return jsonify({'status': 'success', 'school': data})

@app.route('/api/add-student', methods=['POST'])
def add_student():
    """Add a student"""
    student = request.json
    state['students'].append(student)
    return jsonify({'status': 'success', 'student': student})

@app.route('/api/students', methods=['GET'])
def get_students():
    """Get all students"""
    return jsonify({'students': state['students']})

@app.route('/api/optimize', methods=['POST'])
def optimize():
    """Run optimization"""
    if not state['school'] or not state['students']:
        return jsonify({'error': 'School and students required'}), 400
    

    ml_predictions = [ml_predictor.predict(s) for s in state['students']]
    ml_metrics = calculate_metrics(ml_predictions, state['students'], state['school'])
    

    quantum_assignments = quantum_optimizer.optimize(state['students'], state['school'])
    quantum_metrics = calculate_metrics(quantum_assignments, state['students'], state['school'])
    

    state['historical_data'].append({
        'timestamp': datetime.now().isoformat(),
        'ml': ml_predictions,
        'quantum': quantum_assignments
    })
    
    return jsonify({
        'ml': {
            'predictions': ml_predictions,
            'metrics': ml_metrics
        },
        'quantum': {
            'assignments': quantum_assignments,
            'metrics': quantum_metrics,
            'iterations': quantum_optimizer.iterations
        }
    })

@app.route('/api/feedback', methods=['POST'])
def submit_feedback():
    """Submit feedback"""
    feedback = request.json
    state['feedback'].append(feedback)
    return jsonify({'status': 'success'})

@app.route('/api/retrain', methods=['POST'])
def retrain_models():
    """Retrain models with feedback"""
    ml_predictor.train(state['feedback'])
    quantum_optimizer.update_weights(state['feedback'])
    
    return jsonify({
        'status': 'success',
        'ml_weights': ml_predictor.weights,
        'quantum_weights': quantum_optimizer.cost_weights
    })

@app.route('/api/reset', methods=['POST'])
def reset_state():
    """Reset all data"""
    state['school'] = None
    state['students'] = []
    state['historical_data'] = []
    state['feedback'] = []
    return jsonify({'status': 'reset'})



def calculate_metrics(assignments, students, school):
    """Calculate performance metrics"""
    physical_students = sum(1 for a in assignments if a['assignment'] == 'physical')
    online_students = sum(1 for a in assignments if a['assignment'] == 'online')
    

    travel_saved = sum(
        s['distance'] * 2  
        for s in students
        if any(a['studentId'] == s['id'] and a['assignment'] == 'online' for a in assignments)
    )
    

    energy_used = physical_students * 2.5  
    

    priority_students = [s for s in students if s['priority'] in ['high', 'urgent']]
    if priority_students:
        priority_physical = sum(
            1 for s in priority_students
            if any(a['studentId'] == s['id'] and a['assignment'] == 'physical' for a in assignments)
        )
        priority_coverage = (priority_physical / len(priority_students)) * 100
    else:
        priority_coverage = 100.0
    
    return {
        'physicalStudents': physical_students,
        'onlineStudents': online_students,
        'travelSaved': round(travel_saved, 2),
        'energyUsed': round(energy_used, 2),
        'priorityCoverage': round(priority_coverage, 2)
    }



if __name__ == '__main__':
    print("Starting Quantum Hybrid Attendance System Backend...")
    print("Server running on http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
