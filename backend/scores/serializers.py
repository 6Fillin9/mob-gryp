from rest_framework import serializers
from .models import Score


class ScoreSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Score
        fields = ('id', 'username', 'total_score', 'games_played', 'games_won', 'best_time')
