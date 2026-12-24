
from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)


def home(request):
    return JsonResponse({
        "message": "Welcome to Franchise Nepal API!",
        "status": "success"
    })


urlpatterns = [
    path('admin/', admin.site.urls),

    # API Home
    path('api/', home),

    # Franchise API
    path('api/franchises/', include('franchises.urls')),

    # User Registration API
    path('api/users/', include('users.urls')),

    # JWT Authentication
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Franchise Applications API
    path('api/applications/', include('applications.urls')),
]
