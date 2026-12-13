"""Run explicitly after building the frontend with VITE_MOCKS=false."""
import os
import subprocess

from django.conf import settings
from django.test import LiveServerTestCase

from .models import GameSession, User


class BrowserTest(LiveServerTestCase):
    host = "127.0.0.1"

    def test_real_api(self):
        subprocess.run(
            ["node", "smoke-api.ts"],
            cwd=settings.BASE_DIR.parent / "frontend",
            env={**os.environ, "TEST_API_URL": self.live_server_url},
            check=True,
            timeout=100,
        )
        self.assertEqual(User.objects.get().name, "Анна")
        self.assertFalse(GameSession.objects.exists())
