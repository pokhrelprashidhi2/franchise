
from django.urls import path

from .views import (
    FranchiseListView,
    AdminFranchiseListCreateView,
    AdminFranchiseDetailView,
)

urlpatterns = [
    # Public
    path('', FranchiseListView.as_view(), name='franchise-list'),

    # Admin management
    path(
        'admin/',
        AdminFranchiseListCreateView.as_view(),
        name='admin-franchise-list-create'
    ),

    path(
        'admin/<int:pk>/',
        AdminFranchiseDetailView.as_view(),
        name='admin-franchise-detail'
    ),
]
