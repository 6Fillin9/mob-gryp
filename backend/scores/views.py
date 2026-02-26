from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Score
from .serializers import ScoreSerializer


class LeaderboardView(generics.ListAPIView):
    serializer_class = ScoreSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Score.objects.order_by('-total_score')[:50]


class MyScoreView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        score, _ = Score.objects.get_or_create(user=request.user)
        return Response(ScoreSerializer(score).data)
