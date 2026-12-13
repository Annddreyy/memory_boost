from .models import Achievement, Game, GameSession, User, UserAchievement


def create_user(**data):
    return User.objects.create_user(**data)


def lock_user(user):
    return User.objects.select_for_update().get(pk=user.pk)


def update_settings(user, name, dark, notify):
    user.name, user.dark, user.notify = name, dark, notify
    user.save(update_fields=["name", "dark", "notify"])


def active_games():
    return Game.objects.filter(is_active=True).order_by("id")


def history(user):
    return GameSession.objects.filter(user=user)


def create_session(user, **values):
    return GameSession.objects.create(user=user, **values)


def delete_session(user, session_id):
    count, _ = history(user).filter(pk=session_id).delete()
    return bool(count)


def achievements():
    return Achievement.objects.order_by("id")


def awards(user):
    return UserAchievement.objects.filter(user=user).select_related("achievement")


def award(user, achievement, session):
    UserAchievement.objects.update_or_create(
        user=user,
        achievement=achievement,
        defaults={"session": session, "awarded_at": session.finished_at},
    )
