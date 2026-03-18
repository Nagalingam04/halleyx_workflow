# Dynamic Workflow Automation Engine

##  Overview

The **Dynamic Workflow Automation Engine** is a full-stack application that allows users to design, configure, and execute workflows with dynamic rule-based decision-making.

It enables:

* Workflow creation with multiple steps
* Conditional branching using rules
* Execution with custom input data
* Detailed execution logs
* Retry mechanism for failed workflows
* User-based tracking and audit logs

This system simulates real-world automation scenarios like **expense approval, leave management, order processing, and support ticket handling**.

---

## Features

###  Workflow Management

* Create, update, delete workflows
* Versioning support
* Dynamic JSON-based input schema

###  Step Management

* Supports:

  * Task
  * Approval
  * Notification
* Step ordering (editable)
* Metadata configuration

###  Rule Engine

* Priority-based rule evaluation
* Supports:

  * Comparison: `==, !=, <, >, <=, >=`
  * Logical: `&&, ||`
  * String functions: `contains`, `startsWith`, `endsWith`
* DEFAULT rule fallback
* Error logging for invalid conditions

###  Execution Engine

* Executes workflows step-by-step
* Logs:

  * Step execution
  * Rule evaluation
  * Errors
* Retry failed executions

###  Authentication

* JWT-based login system
* Protected routes
* Tracks:

  * Workflow creator
  * Execution user

###  Audit Logs

* Tracks all executions
* Includes:

  * Status
  * User
  * Timestamps
  * Retry count

###  Frontend UI

* Dark theme with gradient background
* Responsive design (mobile + desktop)
* Workflow editor (steps + rules)
* Execution dashboard with logs
* Inline editing for steps and rules

---

##  Tech Stack

### Backend

* Django
* Django REST Framework
* SQLite

### Frontend

* ReactJS
* Axios
* Custom CSS

---

##  Project Structure

```id="s2w7eh"
project-root/
│
├── config/            # Django project settings
├── workflows/         # Workflow module
├── steps/             # Step management
├── rules/             # Rule engine
├── executions/        # Execution & logs
├── engines/           # Workflow execution logic
├── frontend/          # React frontend
├── manage.py
├── db.sqlite3
├── requirements.txt
```

---

## Setup Instructions

### 1. Clone Repository

```bash id="n4r0e2"
git clone <your-repo-url>
cd project-root
```

---

##  2. Backend Setup

```bash id="9nh5ls"
# Create virtual environment
python -m venv env

# Activate
source env/bin/activate   # Linux/Mac
env\Scripts\activate      # Windows

# Install dependencies
pip install -r requirements.txt

# Create admin user
python manage.py createsuperuser

# Run server
python manage.py runserver
```

Backend runs at:

```
http://127.0.0.1:8000/
```

---

##  3. Frontend Setup

```bash id="9y4sl0"
cd frontend

npm install
npm run dev
```

Frontend runs at:

```
http://localhost:5173/
```

---

##  Authentication

* JWT-based authentication
* Token sent via headers:

```
Authorization: Bearer <token>
```

---

##  API Endpoints

### Workflows

* `POST /workflows/`
* `GET /workflows/`
* `GET /workflows/:id/`
* `PUT /workflows/:id/`
* `DELETE /workflows/:id/`

### Steps

* `POST /workflows/:id/steps/`
* `PUT /steps/:id/`
* `DELETE /steps/:id/`

### Rules

* `POST /steps/:id/rules/`
* `PUT /rules/:id/`
* `DELETE /rules/:id/`

### Execution

* `POST /workflows/:id/execute/`
* `GET /executions/:id/`
* `POST /executions/:id/retry/`
* `POST /executions/:id/cancel/`

---

##  Sample Workflows

### Expense Approval

```json id="sh1pxx"
{
  "amount": 200,
  "country": "US",
  "priority": "High"
}
```

---

### Leave Approval

```json id="4f8b48"
{
  "employee_name": "John",
  "leave_days": 2,
  "leave_type": "Casual",
  "is_urgent": false
}
```

---

---

### Support Ticket Handling

```json id="3j3jhu"
{
  "issue_type": "Login Issue",
  "priority": "Medium",
  "is_vip_customer": false
}
```

---

## 📊 Execution Logs Example

```
[execution_started]
[step_started] Manager Approval
[rule_evaluated] amount > 100 → True
[rule_matched] Finance Notification
[execution_completed]
```

---

##  Retry Mechanism

* Retry creates a new execution
* Previous logs are preserved
* Retry count is tracked

---

##  Design Highlights

* Modular architecture (workflow, step, rule, execution)
* Dynamic rule engine
* Full audit logging
* User tracking
* Extensible system

---

##  Future Enhancements

* Drag-and-drop workflow builder
* Real-time execution updates
* Role-based approvals
* Email/Slack integration
* Visual workflow graph

---

## 🎥 Demo

video Link: https://drive.google.com/file/d/1jiSzWzkPGaXhfLQQ7z6_i5HEpnQQx-BX/view?usp=sharing

* Workflow creation
* Step & rule configuration
* Execution
* Logs and retry

---

---

##  Conclusion

This project demonstrates:

* Full-stack development
* Workflow automation design
* Rule engine implementation
* Clean UI/UX
* Scalable architecture

---

 Feel free to explore and enhance the system!
