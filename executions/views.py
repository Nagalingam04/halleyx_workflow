from django.utils import timezone
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from workflows.models import Workflow
from .models import Execution
from .serializers import ExecutionSerializer, ExecutionDetailSerializer
from engines.services import run_workflow, create_log, execute_step, evaluate_rules

class ClearExecutionsView(APIView):

    def delete(self, request):
        Execution.objects.all().delete()
        return Response({"message": "All executions deleted"})


class ExecutionListView(generics.ListAPIView):
    queryset = Execution.objects.select_related("workflow", "current_step").all().order_by("-created_at")
    serializer_class = ExecutionSerializer


class ExecutionDetailView(generics.RetrieveAPIView):
    queryset = Execution.objects.select_related("workflow", "current_step").prefetch_related("logs")
    serializer_class = ExecutionDetailSerializer


class ExecuteWorkflowView(APIView):
    def post(self, request, workflow_id):
        try:
            workflow = Workflow.objects.get(id=workflow_id)
        except Workflow.DoesNotExist:
            return Response({"error": "Workflow not found."}, status=status.HTTP_404_NOT_FOUND)

        data = request.data.get("data", {})
        execution, errors = run_workflow(workflow, data, request.user)

        if errors:
            return Response({"errors": errors}, status=status.HTTP_400_BAD_REQUEST)

        serializer = ExecutionDetailSerializer(execution)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class CancelExecutionView(APIView):
    def post(self, request, pk):
        try:
            execution = Execution.objects.get(id=pk)
        except Execution.DoesNotExist:
            return Response({"error": "Execution not found."}, status=status.HTTP_404_NOT_FOUND)

        if execution.status in ["completed", "failed", "canceled"]:
            return Response(
                {"error": f"Cannot cancel execution with status '{execution.status}'."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        execution.status = "canceled"
        execution.ended_at = timezone.now()
        execution.save(update_fields=["status", "ended_at", "updated_at"])

        create_log(
            execution=execution,
            message="Execution was canceled by user.",
            status="execution_canceled",
        )

        return Response({"message": "Execution canceled successfully."}, status=status.HTTP_200_OK)

# class RetryExecutionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        execution = Execution.objects.get(id=pk)

        # increment retry count
        execution.retries += 1
        execution.status = "in_progress"
        execution.save()

        # clear old logs (optional but clean)
        execution.logs.all().delete()

        # rerun workflow
        new_execution, errors = run_workflow(
            execution.workflow,
            execution.data,
            request.user
        )

        return Response({
            "message": "Retry successful",
            "execution_id": new_execution.id
        })
class RetryExecutionView(APIView):
    def post(self, request, pk):
        try:
            execution = Execution.objects.get(id=pk)
        except Execution.DoesNotExist:
            return Response({"error": "Execution not found."}, status=status.HTTP_404_NOT_FOUND)

        if execution.status != "failed":
            return Response(
                {"error": "Only failed executions can be retried."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not execution.current_step:
            return Response(
                {"error": "No failed step available to retry."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        execution.status = "in_progress"
        execution.retries += 1
        execution.save(update_fields=["status", "retries", "updated_at"])

        create_log(
            execution=execution,
            step=execution.current_step,
            message="Retry initiated for failed step.",
            status="retry_started",
        )

        try:
            current_step = execution.current_step
            execute_step(current_step, execution)
            next_step = evaluate_rules(current_step, execution.data, execution)

            while next_step:
                execution.current_step = next_step
                execution.save(update_fields=["current_step", "updated_at"])
                execute_step(next_step, execution)
                next_step = evaluate_rules(next_step, execution.data, execution)

            execution.status = "completed"
            execution.current_step = None
            execution.ended_at = timezone.now()
            execution.save(update_fields=["status", "current_step", "ended_at", "updated_at"])

            create_log(
                execution=execution,
                message="Execution completed successfully after retry.",
                status="execution_completed",
            )

        except Exception as e:
            execution.status = "failed"
            execution.ended_at = timezone.now()
            execution.save(update_fields=["status", "ended_at", "updated_at"])

            create_log(
                execution=execution,
                step=execution.current_step,
                message=f"Retry failed: {str(e)}",
                status="retry_failed",
            )

        serializer = ExecutionDetailSerializer(execution)
        return Response(serializer.data, status=status.HTTP_200_OK)