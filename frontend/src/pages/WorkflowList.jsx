import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

function WorkflowList() {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWorkflows = async () => {
    try {
      const res = await api.get("/workflows/");
      setWorkflows(res.data);
    } catch (err) {
      console.error("Error fetching workflows", err);
    } finally {
      setLoading(false);
    }
  };

  const deleteWorkflow = async (id) => {
    try {
      await api.delete(`/workflows/${id}/`);
      fetchWorkflows();
    } catch (err) {
      console.error("Error deleting workflow", err);
    }
  };

  useEffect(() => {
    fetchWorkflows();
  }, []);

  if (loading) return <p>Loading workflows...</p>;

  return (
    <div>
      <div style={{ marginBottom: "20px" }}>
        <Link to="/workflows/new">
          <button>Create Workflow</button>
        </Link>
      </div>

      <div className="card table-wrapper">
      <table border="1" cellPadding="10" cellSpacing="0" width="100%">
        <thead>
          <tr>
            <th>Workflow_ID</th>
            <th>Name</th>
            <th>Version</th>
            <th>Active</th>
            <th>Created By</th>
            <th>Steps</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {workflows.map((workflow) => (
            <tr key={workflow.id}>
              <td>{workflow.id}</td>
              <td>{workflow.name}</td>
              <td>{workflow.version}</td>
              <td>{workflow.is_active ? "Yes" : "No"}</td>
              <td>{workflow.created_by_username || "Anonymous"}</td>
              <td>{workflow.steps_count}</td>
              <td>
                <Link to={`/workflows/${workflow.id}/edit`}>
                  <button>Edit</button>
                </Link>{" "}
                <Link to={`/workflows/${workflow.id}/execute`}>
                  <button>Execute</button>
                </Link>{" "}
                <button onClick={() => deleteWorkflow(workflow.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}

export default WorkflowList;