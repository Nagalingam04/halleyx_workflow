import { useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";

function ExecuteWorkflow() {
  const { id } = useParams();
  const [inputData, setInputData] = useState(`{
  "amount": 200,
  "country": "US",
  "priority": "High"
}`);
  const [result, setResult] = useState(null);

  const runWorkflow = async () => {
    try {
      const payload = {
        data: JSON.parse(inputData),
      };

      const res = await api.post(`/workflows/${id}/execute/`, payload);
      setResult(res.data);
    } catch (err) {
      console.error("Execution failed", err);
      alert("Execution failed. Check input JSON.");
    }
  };

  return (
    <div>
      <h2>Execute Workflow</h2>

      <textarea
        rows="10"
        style={{ width: "500px" }}
        value={inputData}
        onChange={(e) => setInputData(e.target.value)}
      />
      <br />
      <button onClick={runWorkflow} style={{ marginTop: "10px" }}>
        Run Workflow
      </button>

      {result && (
        <div style={{ marginTop: "30px" }}>
          <h3>Execution Result</h3>
          <p><strong>Status:</strong> {result.status}</p>
          <p><strong>Workflow:</strong> {result.workflow_name}</p>

          <h4>Logs</h4>
          <ul>
            {result.logs.map((log) => (
              <li key={log.id}>
                [{log.status}] {log.step_name ? `${log.step_name} - ` : ""}
                {log.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default ExecuteWorkflow;