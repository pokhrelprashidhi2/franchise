
from rest_framework import generics
from rest_framework.permissions import IsAdminUser

from .models import Franchise
from .serializers import FranchiseSerializer


# Public API: show only active franchises
class FranchiseListView(generics.ListAPIView):
    serializer_class = FranchiseSerializer

    def get_queryset(self):
        return Franchise.objects.filter(is_active=True)


# Admin API: view all franchises and add new ones
class AdminFranchiseListCreateView(generics.ListCreateAPIView):
    queryset = Franchise.objects.all().order_by('-created_at')
    serializer_class = FranchiseSerializer
    permission_classes = [IsAdminUser]


# Admin API: edit, activate/deactivate, or delete a franchise
class AdminFranchiseDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Franchise.objects.all()
    serializer_class = FranchiseSerializer
    permission_classes = [IsAdminUser]
