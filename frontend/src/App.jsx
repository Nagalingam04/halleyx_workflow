import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { useState } from "react";
import WorkflowList from "./pages/WorkflowList";
import WorkflowEditor from "./pages/WorkflowEditor";
import ExecuteWorkflow from "./pages/ExecuteWorkflow";
import ExecutionList from "./pages/ExecutionList";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem("token")
  );
  return (
    <BrowserRouter>
      <div style={{ padding: "20px", fontFamily: "Arial" }}>
        <h1>Workflow Engine</h1>
        
        {isAuthenticated && (
        <nav style={{ marginBottom: "20px" }}>
          <Link to="/" style={{ marginRight: "15px" }}>Workflows</Link>
          <Link to="/executions">Executions</Link>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              window.location.href = "/login";
              setIsAuthenticated(false);

            }}
          >
            Logout
          </button>
        </nav>
        )}

        <Routes>
          <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <WorkflowList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/workflows/new"
            element={
              <ProtectedRoute>
                <WorkflowEditor />
              </ProtectedRoute>
            }
          />

          <Route
            path="/workflows/:id/edit"
            element={
              <ProtectedRoute>
                <WorkflowEditor />
              </ProtectedRoute>
            }
          />

          <Route
            path="/workflows/:id/execute"
            element={
              <ProtectedRoute>
                <ExecuteWorkflow />
              </ProtectedRoute>
            }
          />

          <Route
            path="/executions"
            element={
              <ProtectedRoute>
                <ExecutionList />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;