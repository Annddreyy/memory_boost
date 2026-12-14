from rest_framework import serializers


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(max_length=128, trim_whitespace=False, write_only=True)


class RegistrationSerializer(LoginSerializer):
    name = serializers.CharField(max_length=50)
    password = serializers.CharField(
        min_length=8, max_length=128, trim_whitespace=False, write_only=True,
    )


class SettingsSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=50)
    dark = serializers.BooleanField()
    notify = serializers.BooleanField()


class ResultSerializer(serializers.Serializer):
    game = serializers.IntegerField(min_value=0, max_value=32767)
    level = serializers.IntegerField(min_value=1, max_value=10)
    accuracy = serializers.IntegerField(min_value=0, max_value=100)
    errors = serializers.IntegerField(min_value=0, max_value=2_147_483_647)
    seconds = serializers.DecimalField(
        max_digits=10, decimal_places=3, min_value=0, max_value=2_147_483,
    )
    startedAt = serializers.IntegerField(
        source="started_at", min_value=0, max_value=253_402_300_799_000, required=False,
    )


class PasswordSerializer(serializers.Serializer):
    password = serializers.CharField(max_length=128, trim_whitespace=False, write_only=True)


class ChangePasswordSerializer(PasswordSerializer):
    newPassword = serializers.CharField(min_length=8, max_length=128, trim_whitespace=False, write_only=True)

    def validate(self, attrs):
        if attrs["newPassword"] == attrs["password"]:
            raise serializers.ValidationError("Новый пароль должен отличаться от текущего")
        return attrs


class ReportSerializer(serializers.Serializer):
    message = serializers.CharField(max_length=2000)
