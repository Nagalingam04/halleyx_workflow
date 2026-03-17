from django.urls import path
from .views import (
    ExecutionListView,
    ExecutionDetailView,
    ExecuteWorkflowView,
    CancelExecutionView,
    RetryExecutionView,
    ClearExecutionsView
)

urlpatterns = [
    path("executions/", ExecutionListView.as_view(), name="execution-list"),
    path("executions/<uuid:pk>/", ExecutionDetailView.as_view(), name="execution-detail"),
    path("workflows/<uuid:workflow_id>/execute/", ExecuteWorkflowView.as_view(), name="workflow-execute"),
    path("executions/<uuid:pk>/cancel/", CancelExecutionView.as_view(), name="execution-cancel"),
    path("executions/<uuid:pk>/retry/", RetryExecutionView.as_view(), name="execution-retry"),
    path("executions/clear/", ClearExecutionsView.as_view()),
]