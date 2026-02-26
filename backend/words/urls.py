from django.urls import path
from .views import RandomWordView, WordListView, WordDetailView, GameSessionListCreateView, GameSessionDetailView

urlpatterns = [
    path('words/random/', RandomWordView.as_view(), name='random-word'),
    path('words/', WordListView.as_view(), name='word-list'),
    path('words/<int:pk>/', WordDetailView.as_view(), name='word-detail'),
    path('game/sessions/', GameSessionListCreateView.as_view(), name='session-list'),
    path('game/sessions/<int:pk>/', GameSessionDetailView.as_view(), name='session-detail'),
]
