
from django.urls import path

from .views import (
    ApplicationListCreateView,
    AdminApplicationListView,
    AdminApplicationUpdateView
)

urlpatterns = [
    path(
        '',
        ApplicationListCreateView.as_view(),
        name='application-list'
    ),

    path(
        'admin/',
        AdminApplicationListView.as_view(),
        name='admin-application-list'
    ),

    path(
        'admin/<int:pk>/',
        AdminApplicationUpdateView.as_view(),
        name='admin-application-update'
    ),
]
