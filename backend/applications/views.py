
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated, IsAdminUser

from .models import Application
from .serializers import (
    ApplicationSerializer,
    AdminApplicationSerializer
)


class ApplicationListCreateView(generics.ListCreateAPIView):

    serializer_class = ApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Application.objects.filter(
            user=self.request.user
        ).select_related(
            'franchise'
        ).order_by('-applied_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class AdminApplicationListView(generics.ListAPIView):

    serializer_class = AdminApplicationSerializer
    permission_classes = [IsAuthenticated, IsAdminUser]

    queryset = Application.objects.select_related(
        'user',
        'franchise'
    ).all().order_by('-applied_at')


class AdminApplicationUpdateView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = AdminApplicationSerializer
    permission_classes = [IsAuthenticated, IsAdminUser]

    queryset = Application.objects.select_related(
        'user',
        'franchise'
    )
