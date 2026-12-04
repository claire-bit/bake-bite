from django.urls import path

from .views import MyOrdersView, OrderCreateView, OrderDetailView

urlpatterns = [
    path("", OrderCreateView.as_view()),
    path("mine/", MyOrdersView.as_view()),
    path("<int:pk>/", OrderDetailView.as_view()),
]
