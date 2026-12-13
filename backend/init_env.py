"""Create local secrets once, without overwriting existing settings."""
import secrets
from pathlib import Path

root = Path(__file__).resolve().parent.parent
template = (root / ".env.example").read_text(encoding="utf-8")
for name in ("DJANGO_SECRET_KEY", "POSTGRES_PASSWORD"):
    template = template.replace(f"{name}=\n", f"{name}={secrets.token_urlsafe(48)}\n")
with (root / ".env").open("x", encoding="utf-8") as target:
    target.write(template)
