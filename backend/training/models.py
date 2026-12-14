from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models
from django.db.models import Q
from django.utils import timezone


class UserManager(BaseUserManager):
    def create_user(self, email, password, **fields):
        user = self.model(email=email.strip().lower(), **fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password, **fields):
        return self.create_user(email, password, is_staff=True, is_superuser=True, **fields)


class User(AbstractUser):
    username = None
    first_name = None
    last_name = None
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=50)
    dark = models.BooleanField(default=False)
    notify = models.BooleanField(default=False)

    objects = UserManager()
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    def get_full_name(self):
        return self.name

    def get_short_name(self):
        return self.name


class Game(models.Model):
    class Category(models.TextChoices):
        MEMORY = "memory", "Память"
        ATTENTION = "attention", "Внимание"
        LOGIC = "logic", "Логика"

    # These identifiers are part of the Vue game registry, including id 0.
    id = models.PositiveSmallIntegerField(primary_key=True)
    code = models.SlugField(unique=True)
    title = models.CharField(max_length=150)
    category = models.CharField(max_length=16, choices=Category.choices)
    description = models.TextField()
    base_level = models.PositiveSmallIntegerField(default=1)
    is_active = models.BooleanField(default=True)

    class Meta:
        constraints = [
            models.CheckConstraint(condition=Q(base_level__range=(1, 10)), name="valid_base_level")
        ]


class GameSession(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    game = models.ForeignKey(Game, on_delete=models.PROTECT)
    started_at = models.DateTimeField(default=timezone.now)
    finished_at = models.DateTimeField(default=timezone.now)
    level = models.PositiveSmallIntegerField()
    accuracy = models.PositiveSmallIntegerField()
    reaction_ms = models.PositiveIntegerField()
    errors = models.PositiveIntegerField()

    class Meta:
        ordering = ["-finished_at", "-id"]
        indexes = [
            models.Index(fields=["user", "-finished_at"]),
            models.Index(fields=["user", "game", "-finished_at"]),
        ]
        constraints = [
            models.CheckConstraint(condition=Q(level__range=(1, 10)), name="valid_session_level"),
            models.CheckConstraint(condition=Q(accuracy__lte=100), name="valid_accuracy"),
            models.CheckConstraint(condition=Q(started_at__lte=models.F("finished_at")), name="valid_duration"),
        ]


class Achievement(models.Model):
    code = models.SlugField(unique=True)
    title = models.CharField(max_length=150)
    description = models.TextField()
    game_category = models.CharField(max_length=16, choices=Game.Category.choices, blank=True)
    required_sessions = models.PositiveSmallIntegerField(default=1)
    requires_perfect = models.BooleanField(default=False)


class UserAchievement(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    achievement = models.ForeignKey(Achievement, on_delete=models.CASCADE)
    session = models.ForeignKey(GameSession, on_delete=models.CASCADE)
    awarded_at = models.DateTimeField()

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["user", "achievement"], name="unique_user_achievement")
        ]


class BugReport(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    message = models.TextField(max_length=2000)
    created_at = models.DateTimeField(auto_now_add=True)
