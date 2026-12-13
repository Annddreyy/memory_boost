from django.db import migrations

GAMES = [
    (0, "memory_cards", "Парные карточки", "memory", "Найдите все пары одинаковых картинок."),
    (1, "math_chain", "Цепочка чисел", "attention", "Решите цепочку примеров в уме."),
    (2, "logic_quest", "Логический квест", "logic", "Разгадайте загадки с помощью подсказок."),
    (3, "missing", "Что исчезло?", "memory", "Запомните картинки и найдите пропавшую."),
    (4, "code", "Точный код", "attention", "Найдите точную копию кода среди похожих."),
    (5, "series", "Числовой ряд", "logic", "Найдите шаг ряда и продолжите его."),
    (6, "order", "Запомни порядок", "memory", "Вспомните, какая картинка стояла на указанном месте."),
    (7, "arrows", "Счёт стрелок", "attention", "Сосчитайте стрелки заданного направления."),
    (8, "week", "Дни недели", "logic", "Определите день недели до или после заданной даты."),
]
BADGES = [
    ("first", "Первый шаг", "Завершить тренировку", 1, False),
    ("perfect", "Без промаха", "Завершить игру без ошибок", 1, True),
    ("consistent", "Постоянство", "Пройти 10 тренировок", 10, False),
]


def seed(apps, schema_editor):
    database = schema_editor.connection.alias
    game = apps.get_model("training", "Game")
    badge = apps.get_model("training", "Achievement")
    game.objects.using(database).bulk_create([
        game(id=pk, code=code, title=title, category=category, description=description)
        for pk, code, title, category, description in GAMES
    ])
    badge.objects.using(database).bulk_create([
        badge(code=code, title=title, description=description,
              required_sessions=count, requires_perfect=perfect)
        for code, title, description, count, perfect in BADGES
    ])


def revert(apps, schema_editor):
    database = schema_editor.connection.alias
    apps.get_model("training", "Game").objects.using(database).filter(
        code__in=[game[1] for game in GAMES]
    ).delete()
    apps.get_model("training", "Achievement").objects.using(database).filter(
        code__in=[badge[0] for badge in BADGES]
    ).delete()


class Migration(migrations.Migration):
    dependencies = [("training", "0001_initial")]
    operations = [migrations.RunPython(seed, revert)]
