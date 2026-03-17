import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

function WorkflowEditor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [workflow, setWorkflow] = useState({
    name: "",
    description: "",
    input_schema: "{\n  \"amount\": { \"type\": \"number\", \"required\": true }\n}"
  });

  const [steps, setSteps] = useState([]);
  const [newStep, setNewStep] = useState({
    name: "",
    step_type: "task",
    order: 1,
    metadata: "{}",
    is_start: false,
  });

  const [rulesByStep, setRulesByStep] = useState({});
  const [newRule, setNewRule] = useState({});

  useEffect(() => {
    if (id) fetchWorkflow();
  }, [id]);

  const fetchWorkflow = async () => {
    try {
      const res = await api.get(`/workflows/${id}/`);
      setWorkflow({
        name: res.data.name,
        description: res.data.description,
        input_schema: JSON.stringify(res.data.input_schema, null, 2),
      });
      setSteps(res.data.steps || []);

      const ruleMap = {};
      const draftRules = {};
      (res.data.steps || []).forEach((step) => {
        ruleMap[step.id] = step.rules || [];
        draftRules[step.id] = {
          condition: "",
          priority: 1,
          next_step: "",
        };
      });
      setRulesByStep(ruleMap);
      setNewRule(draftRules);
    } catch (err) {
      console.error("Error fetching workflow", err);
    }
  };

  const handleWorkflowSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: workflow.name,
        description: workflow.description,
        input_schema: JSON.parse(workflow.input_schema),
      };

      if (id) {
        await api.put(`/workflows/${id}/`, payload);
      } else {
        await api.post("/workflows/", payload);
      }

      navigate("/");
    } catch (err) {
      console.error("Error saving workflow", err);
      alert("Invalid workflow data");
    }
  };

  const addStep = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newStep,
        order: Number(newStep.order),
        metadata: JSON.parse(newStep.metadata),
      };

      await api.post(`/workflows/${id}/steps/`, payload);
      setNewStep({
        name: "",
        step_type: "task",
        order: 1,
        metadata: "{}",
        is_start: false,
      });
      fetchWorkflow();
    } catch (err) {
      console.error("Error adding step", err);
      alert("Invalid step data");
    }
  };

  const addRule = async (stepId) => {
    try {
      const rule = newRule[stepId];
      const payload = {
        condition: rule.condition,
        priority: Number(rule.priority),
        next_step: rule.next_step === "null" ? null : rule.next_step,
      };

      await api.post(`/steps/${stepId}/rules/`, payload);
      fetchWorkflow();
    } catch (err) {
      console.error("Error adding rule", err);
      alert("Invalid rule data");
    }
  };

  return (
    <div>
      <p>
        <strong>Created By:</strong> {workflow.created_by_username || "Anonymous"}
      </p>
      <h2>{id ? "Edit Workflow" : "Create Workflow"}</h2>

      <form onSubmit={handleWorkflowSubmit} style={{ marginBottom: "30px" }}>
        <div>
          <label>Name:</label><br />
          <input
            value={workflow.name}
            onChange={(e) => setWorkflow({ ...workflow, name: e.target.value })}
            style={{ width: "400px" }}
          />
        </div>

        <div style={{ marginTop: "10px" }}>
          <label>Description:</label><br />
          <textarea
            value={workflow.description}
            onChange={(e) => setWorkflow({ ...workflow, description: e.target.value })}
            rows="3"
            style={{ width: "400px" }}
          />
        </div>

        <div style={{ marginTop: "10px" }}>
          <label>Input Schema (JSON):</label><br />
          <textarea
            value={workflow.input_schema}
            onChange={(e) => setWorkflow({ ...workflow, input_schema: e.target.value })}
            rows="10"
            style={{ width: "500px" }}
          />
        </div>

        <button type="submit" style={{ marginTop: "10px" }}>
          Save Workflow
        </button>
      </form>

      {id && (
        <>
          <h3>Add Step</h3>
          <form onSubmit={addStep} style={{ marginBottom: "30px" }}>
            <input
              placeholder="Step name"
              value={newStep.name}
              onChange={(e) => setNewStep({ ...newStep, name: e.target.value })}
            />
            <select
              value={newStep.step_type}
              onChange={(e) => setNewStep({ ...newStep, step_type: e.target.value })}
            >
              <option value="task">task</option>
              <option value="approval">approval</option>
              <option value="notification">notification</option>
            </select>
            <input
              type="number"
              value={newStep.order}
              onChange={(e) => setNewStep({ ...newStep, order: e.target.value })}
              style={{ width: "70px" }}
            />
            <label>
              <input
                type="checkbox"
                checked={newStep.is_start}
                onChange={(e) => setNewStep({ ...newStep, is_start: e.target.checked })}
              />
              Start Step
            </label>
            <br /><br />
            <textarea
              placeholder="Metadata JSON"
              value={newStep.metadata}
              onChange={(e) => setNewStep({ ...newStep, metadata: e.target.value })}
              rows="4"
              style={{ width: "400px" }}
            />
            <br />
            <button type="submit">Add Step</button>
          </form>

          <h3>Steps and Rules</h3>
          {steps.map((step) => (
            <div
              key={step.id}
              style={{ border: "1px solid #ccc", padding: "15px", marginBottom: "20px" }}
            >
              <p><strong>{step.name}</strong> ({step.step_type})</p>
              <p>Order: {step.order} | Start: {step.is_start ? "Yes" : "No"}</p>

              <h4>Rules</h4>
              <ul>
                {(rulesByStep[step.id] || []).map((rule) => (
                  <li key={rule.id}>
                    Priority {rule.priority} - {rule.condition} → {rule.next_step_name || "END"}
                  </li>
                ))}
              </ul>

              <h5>Add Rule</h5>
              <input
                placeholder="Condition"
                value={newRule[step.id]?.condition || ""}
                onChange={(e) =>
                  setNewRule({
                    ...newRule,
                    [step.id]: {
                      ...newRule[step.id],
                      condition: e.target.value,
                    },
                  })
                }
                style={{ width: "300px" }}
              />
              <input
                type="number"
                placeholder="Priority"
                value={newRule[step.id]?.priority || 1}
                onChange={(e) =>
                  setNewRule({
                    ...newRule,
                    [step.id]: {
                      ...newRule[step.id],
                      priority: e.target.value,
                    },
                  })
                }
                style={{ width: "80px", marginLeft: "10px" }}
              />
              <select
                value={newRule[step.id]?.next_step || ""}
                onChange={(e) =>
                  setNewRule({
                    ...newRule,
                    [step.id]: {
                      ...newRule[step.id],
                      next_step: e.target.value,
                    },
                  })
                }
                style={{ marginLeft: "10px" }}
              >
                <option value="">Select next step</option>
                {steps.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
                <option value="null">END</option>
              </select>
              <button onClick={() => addRule(step.id)} style={{ marginLeft: "10px" }}>
                Add Rule
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default WorkflowEditor;