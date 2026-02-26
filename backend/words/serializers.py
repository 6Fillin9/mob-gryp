from rest_framework import serializers
from .models import Word, GameSession


class WordSerializer(serializers.ModelSerializer):
    class Meta:
        model = Word
        fields = ('id', 'word', 'language', 'difficulty', 'hint')


class GameSessionSerializer(serializers.ModelSerializer):
    word_text = serializers.CharField(source='word.word', read_only=True)

    class Meta:
        model = GameSession
        fields = ('id', 'word', 'word_text', 'completed', 'time_taken', 'score', 'created_at')
        read_only_fields = ('id', 'created_at', 'word_text')


class GameSessionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = GameSession
        fields = ('word', 'completed', 'time_taken', 'score')

    def create(self, validated_data):
        session = GameSession.objects.create(
            user=self.context['request'].user,
            **validated_data
        )
        # Update score record
        from scores.models import Score
        score_record, _ = Score.objects.get_or_create(user=self.context['request'].user)
        score_record.games_played += 1
        if validated_data.get('completed'):
            score_record.games_won += 1
            score_record.total_score += validated_data.get('score', 0)
            time_taken = validated_data.get('time_taken', 0)
            if score_record.best_time == 0 or time_taken < score_record.best_time:
                score_record.best_time = time_taken
        score_record.save()
        return session
