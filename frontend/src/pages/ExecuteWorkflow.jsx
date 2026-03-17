import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";

function ExecuteWorkflow() {
  const { id } = useParams();

  const [workflow, setWorkflow] = useState(null);
  const [inputData, setInputData] = useState("{}");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorkflow();
  }, [id]);

  const fetchWorkflow = async () => {
    try {
      const res = await api.get(`/workflows/${id}/`);
      setWorkflow(res.data);

      // generate sample input from schema
      const schema = res.data.input_schema || {};
      const sample = {};

      Object.keys(schema).forEach((key) => {
        const type = schema[key].type;

        if (type === "string") sample[key] = "sample_text";
        else if (type === "number") sample[key] = 0;
        else if (type === "boolean") sample[key] = true;
        else sample[key] = null;
      });

      setInputData(JSON.stringify(sample, null, 2));
    } catch (err) {
      console.error("Error fetching workflow", err);
    } finally {
      setLoading(false);
    }
  };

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

  if (loading) return <p>Loading workflow...</p>;

  return (
  <div className="container">
    <h2 style={{ marginBottom: "15px" }}>Execute Workflow</h2>

    {/* Workflow Info */}
    <div className="card">
      <h3>{workflow.name}</h3>
      <p style={{ opacity: 0.7 }}>{workflow.description}</p>
    </div>

    {/* Input Schema */}
    <div className="card">
      <h3>Expected Input</h3>

      <div className="schema-grid">
        {Object.entries(workflow.input_schema || {}).map(([key, value]) => (
          <div className="schema-item" key={key}>
            <strong>{key}</strong>
            <span className="schema-type">{value.type}</span>
            {value.required && (
              <span className="required-badge">required</span>
            )}
          </div>
        ))}
      </div>
    </div>

    {/* Input JSON */}
    <div className="card">
      <h3>Input Data</h3>

      <p style={{ opacity: 0.6 }}>
        Modify the JSON input below and run the workflow.
      </p>

      <textarea
        className="input"
        rows="10"
        value={inputData}
        onChange={(e) => setInputData(e.target.value)}
      />

      <div style={{ marginTop: "10px" }}>
        <button onClick={runWorkflow}>
          Run Workflow 🚀
        </button>
      </div>
    </div>

    {/* Result */}
    {result && (
      <div className="card">
        <h3>Execution Result</h3>

        <p>
          <strong>Status:</strong>{" "}
          <span
            className={
              result.status === "completed"
                ? "badge badge-success"
                : result.status === "failed"
                ? "badge badge-failed"
                : "badge badge-progress"
            }
          >
            {result.status}
          </span>
        </p>

        <p>
          <strong>Workflow:</strong> {result.workflow_name}
        </p>
      </div>
    )}

    {/* Logs */}
    {result && (
      <div className="card">
        <h3>Execution Logs</h3>

        <div className="logs-container">
          {result.logs.map((log) => (
            <div className={`log-item ${log.status}`} key={log.id}>
              <div className="log-header">
                <span className="log-status">
                  [{log.status}]
                </span>

                {log.step_name && (
                  <span className="log-step">
                    {log.step_name}
                  </span>
                )}
              </div>

              <div className="log-message">
                {log.message}
              </div>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);


  // return (
  //   <div>
  //     <h2>Execute Workflow</h2>

  //     {/* Workflow Info */}
  //     <div style={{ marginBottom: "20px" }}>
  //       <p><strong>Name:</strong> {workflow.name}</p>
  //       <p><strong>Description:</strong> {workflow.description}</p>
  //     </div>

  //     {/* Input Schema */}
  //     <div style={{ marginBottom: "20px" }}>
  //       <h3>Expected Input Fields</h3>
  //       <ul>
  //         {Object.entries(workflow.input_schema || {}).map(([key, value]) => (
  //           <li key={key}>
  //             <strong>{key}</strong> ({value.type})
  //             {value.required ? " - required" : ""}
  //           </li>
  //         ))}
  //       </ul>
  //     </div>

  //     {/* Input JSON */}
  //     <div>
  //       <h3>Input Data (JSON)</h3>
  //       <textarea
  //         rows="10"
  //         style={{ width: "500px" }}
  //         value={inputData}
  //         onChange={(e) => setInputData(e.target.value)}
  //       />
  //     </div>

  //     <button onClick={runWorkflow} style={{ marginTop: "10px" }}>
  //       Run Workflow
  //     </button>

  //     {/* Result */}
  //     {result && (
  //       <div style={{ marginTop: "30px" }}>
  //         <h3>Execution Result</h3>
  //         <p><strong>Status:</strong> {result.status}</p>
  //         <p><strong>Workflow:</strong> {result.workflow_name}</p>

  //         <h4>Logs</h4>
  //         <ul>
  //           {result.logs.map((log) => (
  //             <li key={log.id}>
  //               [{log.status}]{" "}
  //               {log.step_name ? `${log.step_name} - ` : ""}
  //               {log.message}
  //             </li>
  //           ))}
  //         </ul>
  //       </div>
  //     )}
  //   </div>
  // );
}

export default ExecuteWorkflow;