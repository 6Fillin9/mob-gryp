from django.db import models
from django.contrib.auth.models import User


class GameSettings(models.Model):
    LANGUAGE_CHOICES = [
        ('ru', 'Russian'),
        ('en', 'English'),
        ('both', 'Both'),
    ]
    DIFFICULTY_CHOICES = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
        ('all', 'All'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='game_settings')
    language = models.CharField(max_length=4, choices=LANGUAGE_CHOICES, default='both')
    difficulty = models.CharField(max_length=6, choices=DIFFICULTY_CHOICES, default='all')
    time_limit = models.IntegerField(default=60)
    sound_enabled = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.user.username}'s settings"
