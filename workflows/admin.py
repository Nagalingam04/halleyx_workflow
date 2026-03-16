from django.contrib import admin
from .models import Workflow, Step, Rule

admin.site.register(Workflow)
admin.site.register(Step)
admin.site.register(Rule)

# Register your models here.
