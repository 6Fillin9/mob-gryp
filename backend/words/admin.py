from django.contrib import admin
from .models import Word, GameSession

@admin.register(Word)
class WordAdmin(admin.ModelAdmin):
    list_display = ('word', 'language', 'difficulty', 'hint')
    list_filter = ('language', 'difficulty')
    search_fields = ('word',)

@admin.register(GameSession)
class GameSessionAdmin(admin.ModelAdmin):
    list_display = ('user', 'word', 'completed', 'time_taken', 'score', 'created_at')
    list_filter = ('completed',)
