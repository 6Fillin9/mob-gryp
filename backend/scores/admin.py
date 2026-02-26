from django.contrib import admin
from .models import Score

@admin.register(Score)
class ScoreAdmin(admin.ModelAdmin):
    list_display = ('user', 'total_score', 'games_played', 'games_won', 'best_time')
    ordering = ('-total_score',)
