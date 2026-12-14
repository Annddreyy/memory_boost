from django.test import TestCase
from rest_framework.test import APIClient

from .models import BugReport, GameSession, User, UserAchievement

ACCOUNT = {"email": "Anna@example.org", "name": "Анна", "password": "test-password"}
RESULT = {"game": 0, "accuracy": 100, "seconds": 2.57, "level": 1, "errors": 0}


class ApiTests(TestCase):
    def setUp(self):
        self.client = APIClient(enforce_csrf_checks=True)
        response = self.client.get("/api/profile")
        self.assertIsNone(response.json())

    def send(self, path, body=None, method="post", expected=200):
        response = getattr(self.client, method)(
            "/api/" + path, body, format="json",
            HTTP_X_CSRFTOKEN=self.client.cookies["csrftoken"].value,
        )
        self.assertEqual(response.status_code, expected, response.content)
        return response.json()

    def register(self):
        return self.send("register", ACCOUNT, expected=201)

    def test_csrf_and_anonymous_access(self):
        self.assertEqual(self.client.post("/api/register", ACCOUNT, format="json").status_code, 403)
        self.assertEqual(self.client.post("/api/login", ACCOUNT, format="json").status_code, 403)
        self.send("sessions", RESULT, expected=403)
        self.register()
        self.assertEqual(self.client.post("/api/sessions", RESULT, format="json").status_code, 403)

    def test_profile_and_settings(self):
        profile = self.register()
        self.assertEqual(len(profile["games"]), 9)
        self.assertEqual(profile["email"], ACCOUNT["email"].lower())
        self.assertTrue(User.objects.get().check_password(ACCOUNT["password"]))
        self.assertNotIn("password", profile)
        self.send("settings", {"name": "Аня", "dark": True, "notify": False})
        self.assertIsNone(self.send("logout"))
        self.assertIsNone(self.client.get("/api/profile").json())
        self.send("register", dict(ACCOUNT, email="anna@example.org"), expected=409)
        self.send("login", dict(ACCOUNT, password="incorrect"), expected=401)
        self.assertTrue(self.send("login", ACCOUNT)["dark"])

    def test_adaptation_and_removal(self):
        self.register()
        first = self.send("sessions", RESULT, expected=201)
        self.assertEqual(first["games"][0]["level"], 2)
        self.assertEqual(first["games"][1]["level"], 1)
        self.assertEqual(first["history"][0]["seconds"], RESULT["seconds"])
        self.assertEqual(len(first["achievements"]), 2)
        self.send("sessions", RESULT, expected=409)
        second = self.send("sessions", dict(RESULT, level=2, seconds=13), expected=201)
        self.assertEqual(second["games"][0]["level"], 1)
        for item in second["history"]:
            profile = self.send(f"sessions/{item['id']}", method="delete")
        self.assertEqual(profile["achievements"], [])
        self.assertEqual(profile["history"], [])

    def test_private_history(self):
        self.register()
        session = self.send("sessions", RESULT, expected=201)["history"][0]
        self.send("logout")
        another = self.send("register", dict(ACCOUNT, email="other@example.org"), expected=201)
        self.assertEqual(another["history"], [])
        self.send(f"sessions/{session['id']}", method="delete", expected=404)
        self.send("logout")
        self.assertEqual(self.send("login", ACCOUNT)["history"], [session])

    def test_validation(self):
        self.register()
        for invalid in ({"seconds": -1}, {"accuracy": 101}, {"errors": -1}, {"level": 11}):
            self.send("sessions", RESULT | invalid, expected=400)
        self.send("sessions", dict(RESULT, game=99), expected=404)
        self.assertEqual(self.client.get("/api/profile").json()["history"], [])

    def test_all_games_and_level_cap(self):
        profile = self.register()
        for game in profile["games"]:
            self.send("sessions", dict(RESULT, game=game["id"]), expected=201)
        for level in range(2, 11):
            result = self.send("sessions", dict(RESULT, level=level), expected=201)
        self.assertEqual(result["games"][0]["level"], 10)
        self.assertEqual(len(result["badges"]), 23)
        self.assertEqual(len(result["achievements"]), 12)

    def test_account(self):
        self.send("reports", {"message": "Ошибка"}, expected=403)
        self.register()
        self.send("reports", {"message": " "}, expected=400)
        self.send("reports", {"message": "Ошибка"}, expected=201)
        self.assertEqual(BugReport.objects.get().message, "Ошибка")
        self.send("sessions", RESULT, expected=201)
        change = {"password": ACCOUNT["password"], "newPassword": "new-password"}
        self.send("password", dict(change, password="bad"), expected=400)
        self.send("password", change)
        self.assertTrue(self.client.get("/api/profile").json())
        self.send("delete-account", change, expected=400)
        self.send("logout")
        self.send("login", ACCOUNT, expected=401)
        self.send("login", dict(ACCOUNT, password=change["newPassword"]))
        self.send("delete-account", {"password": change["newPassword"]})
        self.assertIsNone(self.client.get("/api/profile").json())
        for model in [User, GameSession, UserAchievement, BugReport]:
            self.assertFalse(model.objects.exists())

    def test_earlier_session_removed(self):
        self.register()
        for game in [0, 3, 6]:
            result = self.send("sessions", dict(RESULT, game=game), expected=201)
        self.assertEqual(len(result["achievements"]), 5)
        result = self.send(f"sessions/{result['history'][-1]['id']}", method="delete")
        self.assertEqual(len(result["achievements"]), 2)
