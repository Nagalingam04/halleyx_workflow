from django.contrib import admin
from .models import Execution, ExecutionLog

admin.site.register(Execution)
admin.site.register(ExecutionLog)

# Register your models here.
