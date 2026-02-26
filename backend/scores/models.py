from django.db import models
from django.contrib.auth.models import User


class Score(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='score')
    total_score = models.IntegerField(default=0)
    games_played = models.IntegerField(default=0)
    games_won = models.IntegerField(default=0)
    best_time = models.IntegerField(default=0)

    def __str__(self):
        return f"{self.user.username}: {self.total_score} pts"
