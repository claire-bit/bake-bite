import logging

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.db import transaction
from django.utils.encoding import force_bytes, force_str
from django.utils.html import escape
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import (
    EmailTokenObtainPairSerializer,
    RegisterSerializer,
    UserSerializer,
)

User = get_user_model()
logger = logging.getLogger(__name__)


def send_verification_email(user):
    frontend = getattr(settings, "FRONTEND_URL", "http://localhost:5173").rstrip("/")
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    verify_url = f"{frontend}/verify/{uid}/{token}"
    name = user.first_name or "there"

    text = (
        f"Hi {name},\n\n"
        "Welcome to Bake & Bite! Click the link below to verify your email "
        "and activate your account:\n\n"
        f"{verify_url}\n\n"
        "If you didn't create this account, you can safely ignore this email."
    )
    html = f"""
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;
                border:1px solid #fbcfe8;border-radius:12px;color:#374151">
      <h2 style="color:#db2777;margin-top:0">Welcome to Bake &amp; Bite 🍰</h2>
      <p>Hi {escape(name)},</p>
      <p>Thanks for signing up! Please confirm your email address to activate your account.</p>
      <p style="text-align:center;margin:28px 0">
        <a href="{escape(verify_url)}"
           style="background:#db2777;color:#ffffff;text-decoration:none;font-weight:bold;
                  padding:12px 28px;border-radius:8px;display:inline-block">
          Verify my email
        </a>
      </p>
      <p style="font-size:13px;color:#6b7280">
        Button not working? Copy this link into your browser:<br>
        <span style="word-break:break-all">{escape(verify_url)}</span>
      </p>
      <p style="font-size:13px;color:#6b7280">
        If you didn't create this account, you can safely ignore this email.
      </p>
    </div>
    """

    send_mail(
        "Verify your Bake & Bite account",
        text,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        html_message=html,
        fail_silently=False,
    )


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # If the email can't be sent, the account is rolled back so they can simply retry.
        try:
            with transaction.atomic():
                user = serializer.save()
                send_verification_email(user)
        except OSError:  # smtplib.SMTPException and network errors both land here
            logger.exception("Could not send verification email")
            return Response(
                {"detail": "We couldn't send the verification email right now. Please try again in a moment."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return Response(
            {"detail": "Account created. Check your email to verify it."},
            status=status.HTTP_201_CREATED,
        )


class VerifyEmailView(generics.GenericAPIView):
    permission_classes = [AllowAny]

    def get(self, request, uidb64, token):
        try:
            uid = force_str(urlsafe_base64_decode(uidb64))
            user = User.objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            return Response({"error": "Invalid link"}, status=status.HTTP_400_BAD_REQUEST)

        if default_token_generator.check_token(user, token):
            if not user.is_active:
                user.is_active = True
                user.save(update_fields=["is_active"])
            return Response(
                {"message": "Email verified. You can now log in.", "email": user.email}
            )
        return Response(
            {"error": "Invalid or expired token"}, status=status.HTTP_400_BAD_REQUEST
        )


class ResendVerificationView(generics.GenericAPIView):
    """POST {email}. Same response whether or not the email exists (no account enumeration)."""

    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]

    def post(self, request):
        email = str(request.data.get("email", "")).strip().lower()
        user = User.objects.filter(email__iexact=email, is_active=False).first()
        if user:
            try:
                send_verification_email(user)
            except Exception:
                pass  # don't reveal mail failures; the user can try again
        return Response(
            {"detail": "If that account still needs verification, a new email has been sent."}
        )


class LoginView(TokenObtainPairView):
    serializer_class = EmailTokenObtainPairSerializer


class MeView(generics.RetrieveUpdateAPIView):
    """GET or PATCH the logged-in user's profile (for the navbar and account page)."""

    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user

class AdminCustomerListView(generics.ListAPIView):
    """
    Allows administrators to view registered customer accounts.
    Ordinary customers cannot access this endpoint.
    """

    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]
    pagination_class = None

    def get_queryset(self):
        return User.objects.filter(
            is_staff=False,
            is_superuser=False
        ).order_by("-date_joined")