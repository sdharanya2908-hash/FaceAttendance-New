from flask import Flask, jsonify, request, render_template_string
from flask_cors import CORS
import sqlite3
import datetime
import os

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing for React backend connection

# Define Database Setup
DB_FILE = "auraface.db"

def init_db():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    # Create Students table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS students (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            roll_no TEXT NOT NULL UNIQUE,
            department TEXT NOT NULL,
            student_mobile TEXT,
            parent_mobile TEXT,
            attendance_percentage INTEGER DEFAULT 100
        )
    ''')
    # Create Attendance Logs table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS attendance_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id TEXT,
            date TEXT,
            status TEXT,
            hour TEXT,
            operator TEXT,
            match_method TEXT,
            FOREIGN KEY (student_id) REFERENCES students(id)
        )
    ''')
    
    # Check if empty, insert default seed students
    cursor.execute("SELECT COUNT(*) FROM students")
    if cursor.fetchone()[0] == 0:
        default_students = [
            ("s1", "Aravind Swaminathan", "21CS001", "CSE", "9876543210", "8056387019", 92),
            ("s2", "Divya Bharathi", "21EC042", "ECE", "9876543211", "9043224321", 68), # Deficient
            ("s3", "Karthik Raja", "21IT105", "IT", "9876543212", "7056234810", 88),
            ("s4", "Meera Krishnan", "21EE201", "EEE", "9876543213", "9123456789", 74), # Deficient
            ("s5", "Sanjay Kumar", "21ME078", "MECH", "9876543214", "8823561085", 81)
        ]
        cursor.executemany("""
            INSERT INTO students (id, name, roll_no, department, student_mobile, parent_mobile, attendance_percentage)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, default_students)
        
        # Add some initial mock logs to create historical data
        default_logs = [
            ("s1", "2026-05-30", "present", "Hour 1", "Dr. Rajesh", "CCTV Face Capture"),
            ("s2", "2026-05-30", "absent", "Hour 1", "Dr. Rajesh", "CCTV Face Capture"),
            ("s3", "2026-05-30", "present", "Hour 1", "Dr. Rajesh", "CCTV Face Capture"),
            ("s4", "2026-05-30", "absent", "Hour 1", "Dr. Rajesh", "CCTV Face Capture"),
            ("s5", "2026-05-30", "present", "Hour 1", "Dr. Rajesh", "CCTV Face Capture"),
        ]
        cursor.executemany("""
            INSERT INTO attendance_logs (student_id, date, status, hour, operator, match_method)
            VALUES (?, ?, ?, ?, ?, ?)
        """, default_logs)
        
    conn.commit()
    conn.close()

# API: Retrieve Students Directory
@app.route('/api/students', methods=['GET'])
def get_students():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM students")
    rows = cursor.fetchall()
    
    students_list = []
    for r in rows:
        # Get individual logs
        cursor.execute("SELECT * FROM attendance_logs WHERE student_id = ?", (r['id'],))
        logs = cursor.fetchall()
        history = {}
        for log in logs:
            history[log['date']] = log['status']
            
        students_list.append({
            "id": r['id'],
            "name": r['name'],
            "rollNo": r['roll_no'],
            "department": r['department'],
            "studentMobile": r['student_mobile'],
            "parentMobile": r['parent_mobile'],
            "attendanceHistory": history
        })
    conn.close()
    return jsonify(students_list)

# API: Submit Attendance Record
@app.route('/api/attendance/mark', methods=['POST'])
def mark_attendance():
    data = request.json
    student_id = data.get('studentId')
    status = data.get('status')
    date_str = data.get('date', datetime.date.today().strftime('%Y-%m-%d'))
    hour = data.get('hour', 'Hour 1')
    operator = data.get('operator', 'Default Professor')
    match_method = data.get('matchMethod', 'Manual Input')
    
    if not student_id or not status:
        return jsonify({"error": "Missing studentId or status fields"}), 400
        
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    
    # Check if a log for this student and date already exists
    cursor.execute("SELECT id FROM attendance_logs WHERE student_id = ? AND date = ?", (student_id, date_str))
    existing_row = cursor.fetchone()
    
    if existing_row:
        cursor.execute("""
            UPDATE attendance_logs 
            SET status = ?, hour = ?, operator = ?, match_method = ?
            WHERE id = ?
        """, (status, hour, operator, match_method, existing_row[0]))
    else:
        cursor.execute("""
            INSERT INTO attendance_logs (student_id, date, status, hour, operator, match_method)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (student_id, date_str, status, hour, operator, match_method))
        
    # Recalculate average percentage dynamically for this student
    cursor.execute("SELECT status FROM attendance_logs WHERE student_id = ?", (student_id,))
    all_logs = cursor.fetchall()
    total = len(all_logs)
    present = sum(1 for log in all_logs if log[0] == 'present')
    percentage = int((present / total) * 100) if total > 0 else 100
    
    cursor.execute("UPDATE students SET attendance_percentage = ? WHERE id = ?", (percentage, student_id))
    
    conn.commit()
    conn.close()
    
    return jsonify({
        "status": "success",
        "message": f"Attendance registered for {student_id} as {status}",
        "newPercentage": percentage
    })

# API: System Analytics
@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    # Average overall class performance ratio
    cursor.execute("SELECT AVG(attendance_percentage) FROM students")
    avg_perf = cursor.fetchone()[0] or 100.0
    
    # Deficient student count (< 75%)
    cursor.execute("SELECT COUNT(*) FROM students WHERE attendance_percentage < 75")
    deficient_count = cursor.fetchone()[0]
    
    conn.close()
    return jsonify({
        "overallAverage": round(avg_perf, 2),
        "deficientCount": deficient_count
    })

if __name__ == '__main__':
    init_db()
    # Run the Python back-end service on port 5000 inside localized dev modes
    print("AuraFace Python Backend Services initialized.")
    app.run(host="0.0.0.0", port=5000, debug=True)
