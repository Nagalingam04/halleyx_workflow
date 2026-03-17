from rest_framework import generics, status
from rest_framework.response import Response
from .models import Workflow, Step, Rule
from rest_framework.permissions import IsAuthenticated
from .serializers import (
    WorkflowSerializer,
    WorkflowDetailSerializer,
    StepSerializer,
    RuleSerializer,
)


class WorkflowListCreateView(generics.ListCreateAPIView):
    queryset = Workflow.objects.all().order_by("-created_at")
    serializer_class = WorkflowSerializer

    def perform_create(self, serializer):
        serializer.save(
            created_by=self.request.user if self.request.user.is_authenticated else None
        )

class WorkflowDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Workflow.objects.all()

    def get_serializer_class(self):
        if self.request.method == "GET":
            return WorkflowDetailSerializer
        return WorkflowSerializer

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        data = request.data.copy()
        data["version"] = instance.version + 1
        serializer = WorkflowSerializer(instance, data=data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save(version=instance.version + 1)
        return Response(serializer.data)


class StepListCreateView(generics.ListCreateAPIView):
    serializer_class = StepSerializer

    def get_queryset(self):
        return Step.objects.filter(workflow_id=self.kwargs["workflow_id"]).order_by("order", "created_at")

    def create(self, request, *args, **kwargs):
        workflow = Workflow.objects.get(id=self.kwargs["workflow_id"])
        serializer = self.get_serializer(data=request.data, context={"workflow": workflow})
        serializer.is_valid(raise_exception=True)
        serializer.save(workflow=workflow)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class StepDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Step.objects.all()
    serializer_class = StepSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        if self.get_object():
            context["workflow"] = self.get_object().workflow
        return context


class RuleListCreateView(generics.ListCreateAPIView):
    serializer_class = RuleSerializer

    def get_queryset(self):
        return Rule.objects.filter(step_id=self.kwargs["step_id"]).order_by("priority", "created_at")

    def create(self, request, *args, **kwargs):
        step = Step.objects.get(id=self.kwargs["step_id"])
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        condition = serializer.validated_data["condition"]
        if condition == "DEFAULT":
            if Rule.objects.filter(step=step, condition="DEFAULT").exists():
                return Response(
                    {"error": "Only one DEFAULT rule is allowed per step."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        next_step = serializer.validated_data.get("next_step")
        if next_step and next_step.workflow_id != step.workflow_id:
            return Response(
                {"error": "Next step must belong to the same workflow."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer.save(step=step)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class RuleDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Rule.objects.all()
    serializer_class = RuleSerializer

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        condition = serializer.validated_data.get("condition", instance.condition)
        if condition == "DEFAULT":
            qs = Rule.objects.filter(step=instance.step, condition="DEFAULT").exclude(id=instance.id)
            if qs.exists():
                return Response(
                    {"error": "Only one DEFAULT rule is allowed per step."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        next_step = serializer.validated_data.get("next_step", instance.next_step)
        if next_step and next_step.workflow_id != instance.step.workflow_id:
            return Response(
                {"error": "Next step must belong to the same workflow."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer.save()
        return Response(serializer.data)