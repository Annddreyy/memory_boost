from django.db import migrations

# Code, title, description, threshold, perfect games only, game category.
BADGES = [
    ('warmup', 'Разминка', 'Завершить 3 игры', 3, False, ''),
    ('marathon', 'Марафон', 'Завершить 25 игр', 25, False, ''),
    ('habit', 'Сила привычки', 'Завершить 50 игр', 50, False, ''),
    ('hundred', 'Сотня', 'Завершить 100 игр', 100, False, ''),
    ('perfect_3', 'Тройная точность', 'Завершить 3 игры без ошибок', 3, True, ''),
    ('perfect_5', 'Твёрдая пятёрка', 'Завершить 5 игр без ошибок', 5, True, ''),
    ('perfect_10', 'Снайпер', 'Завершить 10 игр без ошибок', 10, True, ''),
    ('perfect_25', 'Ювелир', 'Завершить 25 игр без ошибок', 25, True, ''),
    ('memory3', 'Верный след', 'Завершить 3 игры', 3, False, 'memory'),
    ('memory10', 'Архивариус', 'Завершить 10 игр', 10, False, 'memory'),
    ('memory25', 'Хранитель памяти', 'Завершить 25 игр', 25, False, 'memory'),
    ('memory5', 'Фотопамять', 'Завершить 5 игр без ошибок', 5, True, 'memory'),
    ('attention3', 'В фокусе', 'Завершить 3 игры', 3, False, 'attention'),
    ('attention10', 'Наблюдатель', 'Завершить 10 игр', 10, False, 'attention'),
    ('attention25', 'Орлиный глаз', 'Завершить 25 игр', 25, False, 'attention'),
    ('attention5', 'Полная концентрация', 'Завершить 5 игр без ошибок', 5, True, 'attention'),
    ('logic3', 'Зацепка', 'Завершить 3 игры', 3, False, 'logic'),
    ('logic10', 'Аналитик', 'Завершить 10 игр', 10, False, 'logic'),
    ('logic25', 'Стратег', 'Завершить 25 игр', 25, False, 'logic'),
    ('logic5', 'Дедукция', 'Завершить 5 игр без ошибок', 5, True, 'logic'),
]


def seed(apps, schema_editor):
    db = schema_editor.connection.alias
    badge = apps.get_model("training", "Achievement")
    sessions = apps.get_model("training", "GameSession").objects.using(db)
    awards = apps.get_model("training", "UserAchievement").objects.using(db)
    catalog = badge.objects.using(db).bulk_create([
        badge(code=c, title=t, description=d, required_sessions=n,
              requires_perfect=p, game_category=g)
        for c, t, d, n, p, g in BADGES
    ])
    for uid in sessions.order_by().values_list("user_id", flat=True).distinct().iterator():
        history = list(sessions.filter(user_id=uid).select_related("game").order_by("finished_at", "id"))
        for a in catalog:
            matches = [s for s in history if (not a.requires_perfect or not s.errors)
                       and (not a.game_category or s.game.category == a.game_category)]
            if len(matches) >= a.required_sessions:
                s = matches[a.required_sessions - 1]
                awards.create(user_id=uid, achievement=a, session=s, awarded_at=s.finished_at)


def revert(apps, schema_editor):
    apps.get_model("training", "Achievement").objects.using(schema_editor.connection.alias).filter(
        code__in=[row[0] for row in BADGES]
    ).delete()


class Migration(migrations.Migration):
    dependencies = [("training", "0003_categories_reports")]
    operations = [migrations.RunPython(seed, revert)]
