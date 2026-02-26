from django.core.management.base import BaseCommand
from words.models import Word


WORDS = [
    # Russian — easy (3-4 letters)
    {'word': 'кот', 'language': 'ru', 'difficulty': 'easy', 'hint': 'Домашнее животное'},
    {'word': 'дом', 'language': 'ru', 'difficulty': 'easy', 'hint': 'Место где живут люди'},
    {'word': 'лес', 'language': 'ru', 'difficulty': 'easy', 'hint': 'Где растут деревья'},
    {'word': 'мир', 'language': 'ru', 'difficulty': 'easy', 'hint': 'Противоположность войны'},
    {'word': 'сон', 'language': 'ru', 'difficulty': 'easy', 'hint': 'Когда закрываем глаза ночью'},
    {'word': 'луна', 'language': 'ru', 'difficulty': 'easy', 'hint': 'Ночное светило'},
    {'word': 'река', 'language': 'ru', 'difficulty': 'easy', 'hint': 'Течёт к морю'},
    # Russian — medium (5-6 letters)
    {'word': 'книга', 'language': 'ru', 'difficulty': 'medium', 'hint': 'Читают перед сном'},
    {'word': 'школа', 'language': 'ru', 'difficulty': 'medium', 'hint': 'Место учёбы'},
    {'word': 'птица', 'language': 'ru', 'difficulty': 'medium', 'hint': 'Умеет летать'},
    {'word': 'замок', 'language': 'ru', 'difficulty': 'medium', 'hint': 'Крепость или устройство на двери'},
    {'word': 'небо', 'language': 'ru', 'difficulty': 'medium', 'hint': 'Над нами голубое'},
    {'word': 'солнце', 'language': 'ru', 'difficulty': 'medium', 'hint': 'Греет и светит'},
    {'word': 'ветер', 'language': 'ru', 'difficulty': 'medium', 'hint': 'Движение воздуха'},
    # Russian — hard (7+ letters)
    {'word': 'радость', 'language': 'ru', 'difficulty': 'hard', 'hint': 'Положительная эмоция'},
    {'word': 'свобода', 'language': 'ru', 'difficulty': 'hard', 'hint': 'Отсутствие ограничений'},
    {'word': 'музыка', 'language': 'ru', 'difficulty': 'hard', 'hint': 'Искусство звуков'},
    {'word': 'природа', 'language': 'ru', 'difficulty': 'hard', 'hint': 'Всё вокруг нас'},
    {'word': 'дружба', 'language': 'ru', 'difficulty': 'hard', 'hint': 'Связь между друзьями'},
    {'word': 'память', 'language': 'ru', 'difficulty': 'hard', 'hint': 'Хранит прошлое'},
    {'word': 'мечта', 'language': 'ru', 'difficulty': 'hard', 'hint': 'То чего очень хочешь'},
    # English — easy (3-4 letters)
    {'word': 'cat', 'language': 'en', 'difficulty': 'easy', 'hint': 'Furry pet that meows'},
    {'word': 'dog', 'language': 'en', 'difficulty': 'easy', 'hint': "Man's best friend"},
    {'word': 'sun', 'language': 'en', 'difficulty': 'easy', 'hint': 'Star at centre of solar system'},
    {'word': 'sky', 'language': 'en', 'difficulty': 'easy', 'hint': 'Above the clouds'},
    {'word': 'sea', 'language': 'en', 'difficulty': 'easy', 'hint': 'Large body of salt water'},
    {'word': 'tree', 'language': 'en', 'difficulty': 'easy', 'hint': 'Has roots, trunk and leaves'},
    {'word': 'fire', 'language': 'en', 'difficulty': 'easy', 'hint': 'Hot and bright, burns things'},
    # English — medium (5-6 letters)
    {'word': 'music', 'language': 'en', 'difficulty': 'medium', 'hint': 'Art of sound and rhythm'},
    {'word': 'dream', 'language': 'en', 'difficulty': 'medium', 'hint': 'Happens while sleeping'},
    {'word': 'smile', 'language': 'en', 'difficulty': 'medium', 'hint': 'Happy expression on face'},
    {'word': 'water', 'language': 'en', 'difficulty': 'medium', 'hint': 'Essential for life, H2O'},
    {'word': 'cloud', 'language': 'en', 'difficulty': 'medium', 'hint': 'Floats in the sky'},
    {'word': 'light', 'language': 'en', 'difficulty': 'medium', 'hint': 'Opposite of darkness'},
    {'word': 'stone', 'language': 'en', 'difficulty': 'medium', 'hint': 'Hard natural mineral'},
    # English — hard (7+ letters)
    {'word': 'journey', 'language': 'en', 'difficulty': 'hard', 'hint': 'Long travel or trip'},
    {'word': 'freedom', 'language': 'en', 'difficulty': 'hard', 'hint': 'State of being free'},
    {'word': 'crystal', 'language': 'en', 'difficulty': 'hard', 'hint': 'Clear mineral structure'},
    {'word': 'silence', 'language': 'en', 'difficulty': 'hard', 'hint': 'Complete absence of sound'},
    {'word': 'shadows', 'language': 'en', 'difficulty': 'hard', 'hint': 'Dark area blocked from light'},
    {'word': 'mystery', 'language': 'en', 'difficulty': 'hard', 'hint': 'Something unknown or secret'},
    {'word': 'harmony', 'language': 'en', 'difficulty': 'hard', 'hint': 'Pleasing arrangement of parts'},
]


class Command(BaseCommand):
    help = 'Seed the database with initial words'

    def handle(self, *args, **options):
        created = 0
        for word_data in WORDS:
            _, was_created = Word.objects.get_or_create(
                word=word_data['word'],
                language=word_data['language'],
                defaults={
                    'difficulty': word_data['difficulty'],
                    'hint': word_data['hint'],
                }
            )
            if was_created:
                created += 1
        self.stdout.write(self.style.SUCCESS(f'Successfully seeded {created} new words ({len(WORDS)} total checked).'))
