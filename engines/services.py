import re
from django.utils import timezone
from workflows.models import Step, Rule, Workflow
from executions.models import Execution, ExecutionLog


ALLOWED_TYPES = {"string": str, "number": (int, float), "boolean": bool}
MAX_ITERATIONS = 20


def create_log(execution, message, step=None, status="", rule_condition="", selected_next_step=""):
    return ExecutionLog.objects.create(
        execution=execution,
        step=step,
        message=message,
        status=status,
        rule_condition=rule_condition,
        selected_next_step=selected_next_step,
    )


def validate_input_schema(schema, data):
    errors = {}

    for field, config in schema.items():
        required = config.get("required", False)
        field_type = config.get("type")

        if required and field not in data:
            errors[field] = "This field is required."
            continue

        if field in data:
            value = data[field]

            if field_type == "string" and not isinstance(value, str):
                errors[field] = "Must be a string."
            elif field_type == "number" and not isinstance(value, (int, float)):
                errors[field] = "Must be a number."
            elif field_type == "boolean" and not isinstance(value, bool):
                errors[field] = "Must be a boolean."

            allowed_values = config.get("allowed_values")
            if allowed_values and value not in allowed_values:
                errors[field] = f"Must be one of {allowed_values}."

    return errors


def safe_eval_condition(condition, context):
    condition = condition.strip()

    expr = (
        condition
        .replace("&&", " and ")
        .replace("||", " or ")
        .replace("true", "True")
        .replace("false", "False")
    )

    allowed_pattern = r"^[a-zA-Z0-9_ <>=!&|().'\"-]+$"
    if not re.match(allowed_pattern, expr):
        raise ValueError("Invalid characters in condition.")

    return eval(expr, {"__builtins__": {}}, context)


def evaluate_rules(step, context, execution):
    rules = step.rules.all().order_by("priority")
    default_rule = None

    for rule in rules:
        if rule.condition == "DEFAULT":
            default_rule = rule
            continue

        

        try:
            matched = safe_eval_condition(rule.condition, context)
            create_log(
                execution=execution,
                step=step,
                message=f"Evaluated rule: {rule.condition} => {matched}",
                status="rule_evaluated",
                rule_condition=rule.condition,
            )

            if matched:
                create_log(
                    execution=execution,
                    step=step,
                    message=f"Matched rule: {rule.condition}",
                    status="rule_matched",
                    rule_condition=rule.condition,
                    selected_next_step=rule.next_step.name if rule.next_step else "END",
                )
                return rule.next_step

        except Exception as e:
            create_log(
                execution=execution,
                step=step,
                message=f"Rule evaluation failed: {rule.condition} | Error: {str(e)}",
                status="rule_error",
                rule_condition=rule.condition,
            )

    if default_rule:
        create_log(
            execution=execution,
            step=step,
            message="No rule matched. Using DEFAULT rule.",
            status="default_rule",
            rule_condition="DEFAULT",
            selected_next_step=default_rule.next_step.name if default_rule.next_step else "END",
        )
        return default_rule.next_step

    create_log(
        execution=execution,
        step=step,
        message="No matching rule found and no DEFAULT rule present. Workflow will terminate.",
        status="no_rule_match",
    )
    return None


def execute_step(step, execution):
    create_log(
        execution=execution,
        step=step,
        message=f"Entered step: {step.name}",
        status="step_started",
    )

    if step.step_type == "task":
        create_log(
            execution=execution,
            step=step,
            message="Task executed successfully.",
            status="task_executed",
        )

    elif step.step_type == "approval":
        create_log(
            execution=execution,
            step=step,
            message="Approval simulated successfully.",
            status="approval_simulated",
        )

    elif step.step_type == "notification":
        recipient = step.metadata.get("recipient", "unknown")
        create_log(
            execution=execution,
            step=step,
            message=f"Notification simulated to {recipient}.",
            status="notification_simulated",
        )

    else:
        raise ValueError(f"Unsupported step type: {step.step_type}")


def run_workflow(workflow, data, user = None):

    schema_errors = validate_input_schema(workflow.input_schema, data)
    if schema_errors:
        return None, schema_errors

    start_step = workflow.steps.filter(is_start=True).first()
    if not start_step:
        return None, {"start_step": "No start step defined for this workflow."}

    execution = Execution.objects.create(
        workflow=workflow,
        workflow_version=workflow.version,
        status="in_progress",
        data=data,
        current_step=start_step,
        triggered_by= user if user.is_authenticated else None,
    )

    
    
    create_log(
        execution=execution,
        message=f"Execution started for workflow '{workflow.name}'",
        status="execution_started",
    )

    current_step = start_step
    iteration_count = 0

    try:
        while current_step:
            iteration_count += 1

            if iteration_count > MAX_ITERATIONS:
                execution.status = "failed"
                execution.ended_at = timezone.now()
                execution.save()
                create_log(
                    execution=execution,
                    step=current_step,
                    message="Max iterations exceeded. Possible loop detected.",
                    status="loop_protection",
                )
                return execution, None

            execution.current_step = current_step
            execution.save(update_fields=["current_step", "updated_at"])

            execute_step(current_step, execution)
            next_step = evaluate_rules(current_step, data, execution)
            current_step = next_step

        execution.status = "completed"
        execution.current_step = None
        execution.ended_at = timezone.now()
        execution.save(update_fields=["status", "current_step", "ended_at", "updated_at"])

        create_log(
            execution=execution,
            message="Workflow execution completed successfully.",
            status="execution_completed",
        )

    except Exception as e:
        execution.status = "failed"
        execution.ended_at = timezone.now()
        execution.save(update_fields=["status", "ended_at", "updated_at"])

        create_log(
            execution=execution,
            step=current_step,
            message=f"Execution failed: {str(e)}",
            status="execution_failed",
        )

    return execution, None