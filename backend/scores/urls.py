from django.urls import path
from .views import LeaderboardView, MyScoreView

urlpatterns = [
    path('scores/', LeaderboardView.as_view(), name='leaderboard'),
    path('scores/me/', MyScoreView.as_view(), name='my-score'),
]
