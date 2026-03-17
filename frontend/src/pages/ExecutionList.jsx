import { useEffect, useState } from "react";
import api from "../api/axios";

function ExecutionList() {
  const [executions, setExecutions] = useState([]);
  const [selectedExecution, setSelectedExecution] = useState(null);

  const fetchExecutions = async () => {
    try {
      const res = await api.get("/executions/");
      setExecutions(res.data);
    } catch (err) {
      console.error("Error fetching executions", err);
    }
  };

  const viewExecution = async (id) => {
    try {
      const res = await api.get(`/executions/${id}/`);
      setSelectedExecution(res.data);
    } catch (err) {
      console.error("Error fetching execution detail", err);
    }
  };

  useEffect(() => {
    fetchExecutions();
  }, []);

  return (
    <div>
      <h2>Execution Audit Log</h2>

      <table border="1" cellPadding="10" cellSpacing="0" width="100%">
        <thead>
          <tr>
            <th>Workflow</th>
            <th>Status</th>
            <th>Version</th>
            <th>Retries</th>
            <th>Started</th>
            <th>Ended</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {executions.map((execution) => (
            <tr key={execution.id}>
              <td>{execution.workflow_name}</td>
              <td>{execution.status}</td>
              <td>{execution.workflow_version}</td>
              <td>{execution.retries}</td>
              <td>{execution.started_at}</td>
              <td>{execution.ended_at || "-"}</td>
              <td>
                <button onClick={() => viewExecution(execution.id)}>View Logs</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedExecution && (
        <div style={{ marginTop: "30px" }}>
          <h3>Execution Logs</h3>
          <ul>
            {selectedExecution.logs.map((log) => (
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

export default ExecutionList;