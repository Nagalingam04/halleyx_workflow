from rest_framework import serializers
from .models import Execution, ExecutionLog


class ExecutionLogSerializer(serializers.ModelSerializer):
    step_name = serializers.CharField(source="step.name", read_only=True)

    class Meta:
        model = ExecutionLog
        fields = [
            "id",
            "step",
            "step_name",
            "message",
            "status",
            "rule_condition",
            "selected_next_step",
            "created_at",
        ]


class ExecutionSerializer(serializers.ModelSerializer):
    workflow_name = serializers.CharField(source="workflow.name", read_only=True)
    current_step_name = serializers.CharField(source="current_step.name", read_only=True)
    triggered_by_username = serializers.CharField(
        source="triggered_by.username", read_only=True
    )
    
    
    class Meta:
        model = Execution
        fields = [
            "id",
            "workflow",
            "workflow_name",
            "workflow_version",
            "status",
            "data",
            "current_step",
            "current_step_name",
            "retries",
            "triggered_by",
            "triggered_by_username",
            "started_at",
            "ended_at",
            "created_at",
            "updated_at",
        ]


class ExecutionDetailSerializer(serializers.ModelSerializer):
    workflow_name = serializers.CharField(source="workflow.name", read_only=True)
    current_step_name = serializers.CharField(source="current_step.name", read_only=True)
    logs = ExecutionLogSerializer(many=True, read_only=True)
    triggered_by_username = serializers.CharField(
        source="triggered_by.username", read_only=True
    )

    class Meta:
        model = Execution
        fields = [
            "id",
            "workflow",
            "workflow_name",
            "workflow_version",
            "status",
            "data",
            "current_step",
            "current_step_name",
            "retries",
            "triggered_by",
            "triggered_by_username",
            "started_at",
            "ended_at",
            "created_at",
            "updated_at",
            "logs",
        ]