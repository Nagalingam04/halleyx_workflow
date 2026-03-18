import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";

function WorkflowEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editingStepId, setEditingStepId] = useState(null);
  const [editStepData, setEditStepData] = useState({});

  const [editingRuleId, setEditingRuleId] = useState(null);
  const [editRuleData, setEditRuleData] = useState({});

  const [workflow, setWorkflow] = useState({
    name: "",
    description: "",
    input_schema: "{}",
  });

  const [steps, setSteps] = useState([]);
  const [newStep, setNewStep] = useState({
    name: "",
    step_type: "task",
    order: 1,
    metadata: "{}",
    is_start: false,
  });

  const updateStep = async (stepId) => {
    try {
      await api.put(`/steps/${stepId}/`, {
        ...editStepData,
        metadata: JSON.parse(editStepData.metadata),
      });

      setEditingStepId(null);
      fetchWorkflow();
    } catch (err) {
      console.error("Error updating step", err);
    }
  };

  const updateRule = async (ruleId) => {
    try {
      await api.put(`/rules/${ruleId}/`, {
        ...editRuleData,
        priority: Number(editRuleData.priority),
        next_step:
          editRuleData.next_step === "null"
            ? null
            : editRuleData.next_step,
      });

      setEditingRuleId(null);
      fetchWorkflow();
    } catch (err) {
      console.error("Error updating rule", err);
    }
  };
    
  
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
        created_by_username: res.data.created_by_username,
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
  <div className="container">
    <div className="card">
      <h2>{id ? "Edit Workflow" : "Create Workflow"}</h2>

      <p style={{ opacity: 0.7 }}>
        Created By: {workflow.created_by_username || "Anonymous"}
      </p>

      <form onSubmit={handleWorkflowSubmit}>
        <input
          className="input"
          placeholder="Workflow Name"
          value={workflow.name}
          onChange={(e) =>
            setWorkflow({ ...workflow, name: e.target.value })
          }
        />

        <textarea
          className="input"
          placeholder="Description"
          rows="3"
          value={workflow.description}
          onChange={(e) =>
            setWorkflow({ ...workflow, description: e.target.value })
          }
        />

        <textarea
          className="input"
          placeholder="Input Schema (JSON)"
          rows="8"
          value={workflow.input_schema}
          onChange={(e) =>
            setWorkflow({ ...workflow, input_schema: e.target.value })
          }
        />

        <button type="submit" style={{ marginTop: "10px" }}>
          Save Workflow
        </button>
      </form>
    </div>

    {id && (
      <>
        {/* Add Step */}
        <div className="card">
          <h3>Add Step</h3>

          <form onSubmit={addStep}>
            <input
              className="input"
              placeholder="Step Name"
              value={newStep.name}
              onChange={(e) =>
                setNewStep({ ...newStep, name: e.target.value })
              }
            />

            <select
              className="input"
              value={newStep.step_type}
              onChange={(e) =>
                setNewStep({ ...newStep, step_type: e.target.value })
              }
            >
              <option value="task">Task</option>
              <option value="approval">Approval</option>
              <option value="notification">Notification</option>
            </select>

            <input
              className="input"
              type="number"
              placeholder="Order"
              value={newStep.order}
              onChange={(e) =>
                setNewStep({ ...newStep, order: e.target.value })
              }
            />

            <label style={{ marginTop: "10px" }}>
              <input
                type="checkbox"
                checked={newStep.is_start}
                onChange={(e) =>
                  setNewStep({
                    ...newStep,
                    is_start: e.target.checked,
                  })
                }
              />{" "}
              Start Step
            </label>

            <textarea
              className="input"
              placeholder="Metadata JSON"
              rows="4"
              value={newStep.metadata}
              onChange={(e) =>
                setNewStep({ ...newStep, metadata: e.target.value })
              }
            />

            <button type="submit" style={{ marginTop: "10px" }}>
              Add Step
            </button>
          </form>
        </div>

        <div>
          <h3 style={{ marginBottom: "10px" }}>Steps & Rules</h3>

          {steps.map((step) => (
            <div className="card step-card" key={step.id}>
              {editingStepId === step.id ? (
              <>
                <input
                  className="input"
                  value={editStepData.name}
                  onChange={(e) =>
                    setEditStepData({ ...editStepData, name: e.target.value })
                  }
                />

                <select
                  className="input"
                  value={editStepData.step_type}
                  onChange={(e) =>
                    setEditStepData({ ...editStepData, step_type: e.target.value })
                  }
                >
                  <option value="task">Task</option>
                  <option value="approval">Approval</option>
                  <option value="notification">Notification</option>
                </select>

                <textarea
                  className="input"
                  value={editStepData.metadata}
                  onChange={(e) =>
                    setEditStepData({ ...editStepData, metadata: e.target.value })
                  }
                />

                <button onClick={() => updateStep(step.id)}>Save</button>
                <button onClick={() => setEditingStepId(null)}>Cancel</button>
              </>
            ) : (
              <>
                <h4>{step.name}</h4>

                <button
                  onClick={() => {
                    setEditingStepId(step.id);
                    setEditStepData({
                      name: step.name,
                      step_type: step.step_type,
                      metadata: JSON.stringify(step.metadata, null, 2),
                    });
                  }}
                >
                  Edit Step
                </button>
              </>
            )}
              
              {/* <h4>{step.name}</h4> */}

              <p>
                <strong>Type:</strong> {step.step_type} |{" "}
                <strong>Order:</strong> {step.order}
              </p>

              <p>
                <strong>Start:</strong>{" "}
                {step.is_start ? "Yes" : "No"}
              </p>

              <h5 style={{ marginTop: "10px" }}>Rules</h5>

              {(rulesByStep[step.id] || []).map((rule) => (
                <div key={rule.id} className="rule-item">
                  {editingRuleId === rule.id ? (
                    <>
                      <input
                        className="input"
                        value={editRuleData.condition}
                        onChange={(e) =>
                          setEditRuleData({
                            ...editRuleData,
                            condition: e.target.value,
                          })
                        }
                      />

                      <input
                        className="input"
                        type="number"
                        value={editRuleData.priority}
                        onChange={(e) =>
                          setEditRuleData({
                            ...editRuleData,
                            priority: e.target.value,
                          })
                        }
                      />

                      <select
                        className="input"
                        value={editRuleData.next_step || ""}
                        onChange={(e) =>
                          setEditRuleData({
                            ...editRuleData,
                            next_step: e.target.value,
                          })
                        }
                      >
                        <option value="">Next Step</option>
                        {steps.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                        <option value="null">END</option>
                      </select>

                      <button onClick={() => updateRule(rule.id)}>Save</button>
                      <button onClick={() => setEditingRuleId(null)}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <strong>P{rule.priority}</strong> — {rule.condition} →{" "}
                      {rule.next_step_name || "END"}

                      <button
                        onClick={() => {
                          setEditingRuleId(rule.id);
                          setEditRuleData({
                            condition: rule.condition,
                            priority: rule.priority,
                            next_step: rule.next_step,
                          });
                        }}
                        style={{ marginLeft: "10px" }}
                      >
                        Edit
                      </button>
                    </>
                  )}
                </div>
              ))}
                            
              {/* {(rulesByStep[step.id] || []).map((rule) => (
                <div key={rule.id} className="rule-item">
                  <strong>P{rule.priority}</strong> —{" "}
                  {rule.condition} →{" "}
                  {rule.next_step_name || "END"}
                </div>
              ))} */}

              <div style={{ marginTop: "15px" }}>
                <input
                  className="input"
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
                />

                <input
                  className="input"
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
                />

                <select
                  className="input"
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
                >
                  <option value="">Select next step</option>
                  {steps.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                  <option value="null">END</option>
                </select>

                <button
                  onClick={() => addRule(step.id)}
                  style={{ marginTop: "8px" }}
                >
                  Add Rule
                </button>
              </div>
            </div>
          ))}
        </div>
      </>
    )}
  </div>
);

}

export default WorkflowEditor;