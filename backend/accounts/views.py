from django.conf import settings
from django.contrib.auth import get_user_model
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken


class GoogleAuthView(APIView):
    """Exchange a Google ID token for JWT credentials."""

    authentication_classes: tuple = ()
    permission_classes: tuple = ()

    def post(self, request):
        token = request.data.get("token")
        if not token:
            return Response(
                {"detail": "Token is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not settings.GOOGLE_CLIENT_ID:
            return Response(
                {"detail": "Google authentication is not configured."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        try:
            id_info = id_token.verify_oauth2_token(
                token,
                google_requests.Request(),
                settings.GOOGLE_CLIENT_ID,
            )
            if id_info.get("iss") not in {
                "accounts.google.com",
                "https://accounts.google.com",
            }:
                raise ValueError("Wrong issuer.")
        except Exception:  # noqa: BLE001 - surface a generic error to clients
            return Response(
                {"detail": "Invalid Google token."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        email = id_info.get("email")
        if not email:
            return Response(
                {"detail": "Google account email not available."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        User = get_user_model()
        user, _ = User.objects.get_or_create(
            email=email,
            defaults={
                "username": email,
                "first_name": id_info.get("given_name", ""),
                "last_name": id_info.get("family_name", ""),
            },
        )

        # Update the user's profile information with the latest data.
        update_fields = []
        if id_info.get("given_name") and user.first_name != id_info.get("given_name"):
            user.first_name = id_info["given_name"]
            update_fields.append("first_name")
        if id_info.get("family_name") and user.last_name != id_info.get("family_name"):
            user.last_name = id_info["family_name"]
            update_fields.append("last_name")
        if update_fields:
            user.save(update_fields=update_fields)

        refresh = RefreshToken.for_user(user)
        access_token = refresh.access_token

        return Response(
            {
                "access": str(access_token),
                "refresh": str(refresh),
                "user": {
                    "id": user.id,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                },
            }
        )


class UserInfoView(APIView):
    """Return authenticated user information."""

    permission_classes = (IsAuthenticated,)

    def get(self, request):
        user = request.user
        return Response(
            {
                "id": user.id,
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name,
            }
        )
