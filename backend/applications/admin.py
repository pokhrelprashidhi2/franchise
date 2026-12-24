
from django.contrib import admin
from .models import Application


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = (
        'full_name',
        'franchise',
        'email',
        'phone',
        'investment_budget',
        'status',
        'applied_at',
    )

    list_filter = ('status', 'applied_at')
    search_fields = ('full_name', 'email', 'franchise__name')
