from rest_framework import serializers
from .models import Workflow, Step, Rule


class RuleSerializer(serializers.ModelSerializer):
    next_step_name = serializers.CharField(source="next_step.name", read_only=True)

    class Meta:
        model = Rule
        fields = [
            "id",
            "step",
            "condition",
            "next_step",
            "next_step_name",
            "priority",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "step"]


class StepSerializer(serializers.ModelSerializer):
    rules = RuleSerializer(many=True, read_only=True)

    class Meta:
        model = Step
        fields = [
            "id",
            "workflow",
            "name",
            "step_type",
            "order",
            "metadata",
            "is_start",
            "rules",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "workflow"]

    def validate(self, attrs):
        workflow = self.instance.workflow if self.instance else self.context.get("workflow")
        is_start = attrs.get("is_start", self.instance.is_start if self.instance else False)

        if workflow and is_start:
            qs = Step.objects.filter(workflow=workflow, is_start=True)
            if self.instance:
                qs = qs.exclude(id=self.instance.id)
            if qs.exists():
                raise serializers.ValidationError({"is_start": "Only one start step is allowed per workflow."})

        return attrs


class WorkflowSerializer(serializers.ModelSerializer):
    steps_count = serializers.IntegerField(source="steps.count", read_only=True)
    created_by_username = serializers.CharField(source="created_by.username", read_only=True)
    
    
    class Meta:
        model = Workflow
        fields = [
            "id",
            "name",
            "description",
            "version",
            "is_active",
            "input_schema",
            "steps_count",
            "created_by",
            "created_by_username",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "version", "created_at", "updated_at"]


class WorkflowDetailSerializer(serializers.ModelSerializer):
    steps = StepSerializer(many=True, read_only=True)
    created_by_username = serializers.CharField(source="created_by.username", read_only=True)

    class Meta:
        model = Workflow
        fields = [
            "id",
            "name",
            "description",
            "version",
            "is_active",
            "input_schema",
            "created_by",
            "created_by_username",
            "steps",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "version", "created_at", "updated_at"]