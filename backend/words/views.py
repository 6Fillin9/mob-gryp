import random
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Word, GameSession
from .serializers import WordSerializer, GameSessionSerializer, GameSessionCreateSerializer
from users.models import GameSettings


class RandomWordView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            settings = request.user.game_settings
        except GameSettings.DoesNotExist:
            settings = GameSettings.objects.create(user=request.user)

        queryset = Word.objects.all()

        if settings.language != 'both':
            queryset = queryset.filter(language=settings.language)

        if settings.difficulty != 'all':
            queryset = queryset.filter(difficulty=settings.difficulty)

        if not queryset.exists():
            return Response({'error': 'No words found for current settings.'}, status=status.HTTP_404_NOT_FOUND)

        word = random.choice(queryset)
        return Response(WordSerializer(word).data)


class WordListView(generics.ListCreateAPIView):
    queryset = Word.objects.all()
    serializer_class = WordSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminUser()]
        return [IsAuthenticated()]


class WordDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Word.objects.all()
    serializer_class = WordSerializer
    permission_classes = [IsAdminUser]


class GameSessionListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return GameSessionCreateSerializer
        return GameSessionSerializer

    def get_queryset(self):
        return GameSession.objects.filter(user=self.request.user).order_by('-created_at')


class GameSessionDetailView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = GameSessionSerializer

    def get_queryset(self):
        return GameSession.objects.filter(user=self.request.user)

    def partial_update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return self.update(request, *args, **kwargs)
