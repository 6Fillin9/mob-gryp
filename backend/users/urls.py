from django.urls import path
from .views import RegisterView, LoginView, GameSettingsView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('settings/', GameSettingsView.as_view(), name='settings'),
]
