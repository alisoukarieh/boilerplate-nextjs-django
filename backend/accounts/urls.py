from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import GoogleAuthView, UserInfoView


urlpatterns = [
    path("google/", GoogleAuthView.as_view(), name="google-auth"),
    path("refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("user/", UserInfoView.as_view(), name="user-info"),
]
