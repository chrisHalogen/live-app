# backend/core/urls.py
from django.contrib import admin
from django.urls import path
from api.views import get_livekit_token

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/get-livekit-token', get_livekit_token),
]
