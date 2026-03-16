from django.urls import path
from .views import (
    WorkflowListCreateView,
    WorkflowDetailView,
    StepListCreateView,
    StepDetailView,
    RuleListCreateView,
    RuleDetailView,
)

urlpatterns = [
    path("workflows/", WorkflowListCreateView.as_view(), name="workflow-list-create"),
    path("workflows/<uuid:pk>/", WorkflowDetailView.as_view(), name="workflow-detail"),
    path("workflows/<uuid:workflow_id>/steps/", StepListCreateView.as_view(), name="step-list-create"),
    path("steps/<uuid:pk>/", StepDetailView.as_view(), name="step-detail"),
    path("steps/<uuid:step_id>/rules/", RuleListCreateView.as_view(), name="rule-list-create"),
    path("rules/<uuid:pk>/", RuleDetailView.as_view(), name="rule-detail"),
]