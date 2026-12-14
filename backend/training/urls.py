from django.urls import path

from . import views

urlpatterns = [
    path("password", views.PasswordView.as_view()),
    path("delete-account", views.DeleteAccountView.as_view()),
    path("reports", views.ReportView.as_view()),
    path("health", views.HealthView.as_view()),
    path("profile", views.ProfileView.as_view()),
    path("register", views.RegisterView.as_view()),
    path("login", views.LoginView.as_view()),
    path("logout", views.LogoutView.as_view()),
    path("settings", views.SettingsView.as_view()),
    path("sessions", views.SessionsView.as_view()),
    path("sessions/<int:session_id>", views.SessionDetailView.as_view()),
]
