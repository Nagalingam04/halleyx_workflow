import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import WorkflowList from "./pages/WorkflowList";
import WorkflowEditor from "./pages/WorkflowEditor";
import ExecuteWorkflow from "./pages/ExecuteWorkflow";
import ExecutionList from "./pages/ExecutionList";

function App() {
  return (
    <BrowserRouter>
      <div style={{ padding: "20px", fontFamily: "Arial" }}>
        <h1>Workflow Engine</h1>

        <nav style={{ marginBottom: "20px" }}>
          <Link to="/" style={{ marginRight: "15px" }}>Workflows</Link>
          <Link to="/executions">Executions</Link>
        </nav>

        <Routes>
          <Route path="/" element={<WorkflowList />} />
          <Route path="/workflows/new" element={<WorkflowEditor />} />
          <Route path="/workflows/:id/edit" element={<WorkflowEditor />} />
          <Route path="/workflows/:id/execute" element={<ExecuteWorkflow />} />
          <Route path="/executions" element={<ExecutionList />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;