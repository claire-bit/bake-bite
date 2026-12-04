from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    LoginView,
    MeView,
    RegisterView,
    ResendVerificationView,
    VerifyEmailView,
    AdminCustomerListView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("refresh/", TokenRefreshView.as_view(), name="refresh"),
    path("me/", MeView.as_view(), name="me"),
    path(
        "admin/customers/",
        AdminCustomerListView.as_view(),
        name="admin-customers",
    ),
    path(
        "resend-verification/",
        ResendVerificationView.as_view(),
        name="resend-verification",
    ),
    path(
        "verify/<uidb64>/<token>/",
        VerifyEmailView.as_view(),
        name="verify",
    ),
]