from django.db import models
from django.contrib.auth.models import User


class Word(models.Model):
    LANGUAGE_CHOICES = [
        ('ru', 'Russian'),
        ('en', 'English'),
    ]
    DIFFICULTY_CHOICES = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
    ]

    word = models.CharField(max_length=50)
    language = models.CharField(max_length=2, choices=LANGUAGE_CHOICES)
    difficulty = models.CharField(max_length=6, choices=DIFFICULTY_CHOICES)
    hint = models.CharField(max_length=200, blank=True)

    def __str__(self):
        return f"{self.word} ({self.language}, {self.difficulty})"


class GameSession(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sessions')
    word = models.ForeignKey(Word, on_delete=models.CASCADE)
    completed = models.BooleanField(default=False)
    time_taken = models.IntegerField(default=0)
    score = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.word.word} ({'won' if self.completed else 'lost'})"
