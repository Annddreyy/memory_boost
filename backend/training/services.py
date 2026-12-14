from datetime import datetime, timezone

from django.contrib.auth import authenticate
from django.db import IntegrityError, transaction

from . import repositories as repo

MIN_LEVEL = 1
MAX_LEVEL = 10
RAISE_ACCURACY = 85
LOWER_ACCURACY = 60
FAST_MS = 5_000
SLOW_MS = 12_000
MS_PER_SECOND = 1_000


class ServiceError(Exception):
    def __init__(self, message, status=400):
        super().__init__(message)
        self.status = status


def register(**data):
    try:
        with transaction.atomic():
            user = repo.create_user(**data)
    except IntegrityError as error:
        if getattr(error.__cause__, "sqlstate", None) != "23505":
            raise
        raise ServiceError("Этот адрес уже занят", 409) from error
    return user


def sign_in(email, password):
    user = authenticate(username=email.lower(), password=password)
    if not user:
        raise ServiceError("Проверьте почту и пароль", 401)
    return user


def next_level(game, previous):
    if not previous:
        return game.base_level
    if previous.accuracy >= RAISE_ACCURACY and previous.reaction_ms <= FAST_MS:
        return min(MAX_LEVEL, previous.level + 1)
    if previous.accuracy < LOWER_ACCURACY or previous.reaction_ms > SLOW_MS:
        return max(MIN_LEVEL, previous.level - 1)
    return previous.level


def refresh_awards(user):
    sessions = list(repo.history(user).select_related("game").reverse())
    earned = {a.achievement_id: a for a in repo.awards(user)}
    for achievement in repo.achievements():
        previous = earned.get(achievement.pk)
        matching = [s for s in sessions if (not achievement.requires_perfect or not s.errors)
                    and (not achievement.game_category or s.game.category == achievement.game_category)]
        if len(matching) >= achievement.required_sessions:
            session = matching[achievement.required_sessions - 1]
            if not previous or previous.session_id != session.pk:
                repo.award(user, achievement, session)
        elif previous:
            previous.delete()


@transaction.atomic
def record_result(user, game, level, seconds, accuracy, errors, started_at=None):
    user = repo.lock_user(user)
    selected = repo.active_games().filter(pk=game).first()
    if not selected:
        raise ServiceError("Игра недоступна", 404)
    previous = repo.history(user).filter(game=selected).first()
    if level != next_level(selected, previous):
        raise ServiceError("Уровень изменился. Обновите страницу и начните игру заново.", 409)
    now = datetime.now(timezone.utc)
    started = datetime.fromtimestamp(started_at / MS_PER_SECOND, timezone.utc) if started_at else now
    repo.create_session(
        user, game=selected, level=level, reaction_ms=round(seconds * MS_PER_SECOND),
        accuracy=accuracy, errors=errors, started_at=min(started, now), finished_at=now,
    )
    refresh_awards(user)


@transaction.atomic
def remove_result(user, session_id):
    user = repo.lock_user(user)
    if not repo.delete_session(user, session_id):
        raise ServiceError("Результат не найден", 404)
    refresh_awards(user)


def update_settings(user, **data):
    repo.update_settings(user, **data)


def timestamp(value):
    return int(value.timestamp() * MS_PER_SECOND)


def profile(user):
    if not user.is_authenticated:
        return None
    sessions = list(repo.history(user))
    dates = {a.achievement_id: timestamp(a.awarded_at) for a in repo.awards(user)}
    latest = {}
    for session in sessions:
        latest.setdefault(session.game_id, session)
    return {
        "name": user.name,
        "email": user.email,
        "dark": user.dark,
        "notify": user.notify,
        "games": [
            {"id": game.id, "category": game.get_category_display(), "title": game.title,
             "description": game.description, "level": next_level(game, latest.get(game.id))}
            for game in repo.active_games()
        ],
        "history": [
            {"id": session.id, "game": session.game_id, "level": session.level,
             "date": timestamp(session.finished_at), "startedAt": timestamp(session.started_at),
             "errors": session.errors, "accuracy": session.accuracy,
             "seconds": session.reaction_ms / MS_PER_SECOND}
            for session in sessions
        ],
        "badges": [
            {"title": a.title, "description": a.description, "date": dates.get(a.pk),
             "category": a.get_game_category_display() if a.game_category else
                         ("Точность" if a.requires_perfect else "Регулярность")}
            for a in repo.achievements()
        ],
        "achievements": [
            {"code": award.achievement.code, "title": award.achievement.title,
             "date": timestamp(award.awarded_at)}
            for award in repo.awards(user)
        ],
    }
