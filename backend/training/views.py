from django.contrib.auth import login, logout, update_session_auth_hash
from django.db import transaction
from django.http import JsonResponse
from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView, exception_handler

from . import repositories, services
from .models import BugReport
from .serializers import ChangePasswordSerializer, PasswordSerializer, ReportSerializer
from .serializers import LoginSerializer, RegistrationSerializer, ResultSerializer, SettingsSerializer


def api_exception(exc, context):
    if isinstance(exc, services.ServiceError):
        return Response({"message": str(exc)}, status=exc.status)
    response = exception_handler(exc, context)
    if response is not None:
        data = response.data
        if isinstance(data, dict):
            data = next(iter(data.values()), "Неверный запрос")
        if isinstance(data, list):
            data = data[0]
        response.data = {"message": str(data)}
    return response


def csrf_failure(request, reason=""):
    return JsonResponse({"message": "Обновите страницу и повторите запрос."}, status=403)


def validated(serializer_class, request):
    serializer = serializer_class(data=request.data)
    serializer.is_valid(raise_exception=True)
    return serializer.validated_data


@method_decorator(never_cache, name="dispatch")
class ProfileView(APIView):
    permission_classes = [AllowAny]

    @method_decorator(ensure_csrf_cookie)
    def get(self, request):
        return JsonResponse(services.profile(request.user), safe=False)


@method_decorator(csrf_protect, name="dispatch")
class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        user = services.sign_in(**validated(LoginSerializer, request))
        login(request, user)
        return Response(services.profile(user))


@method_decorator(csrf_protect, name="dispatch")
class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        user = services.register(**validated(RegistrationSerializer, request))
        login(request, user)
        return Response(services.profile(user), status=201)


class LogoutView(APIView):
    def post(self, request):
        logout(request)
        return JsonResponse(None, safe=False)


class SettingsView(APIView):
    def post(self, request):
        services.update_settings(request.user, **validated(SettingsSerializer, request))
        return JsonResponse(services.profile(request.user), safe=False)


class SessionsView(APIView):
    def post(self, request):
        services.record_result(request.user, **validated(ResultSerializer, request))
        return Response(services.profile(request.user), status=201)


class SessionDetailView(APIView):
    def delete(self, request, session_id):
        services.remove_result(request.user, session_id)
        return JsonResponse(services.profile(request.user), safe=False)


class HealthView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"status": "ok"})


def verified_user(request, password):
    user = repositories.lock_user(request.user)
    if not user.check_password(password):
        raise services.ServiceError("Неверный текущий пароль")
    return user


class PasswordView(APIView):
    @transaction.atomic
    def post(self, request):
        data = validated(ChangePasswordSerializer, request)
        user = verified_user(request, data["password"])
        user.set_password(data["newPassword"])
        user.save(update_fields=["password"])
        update_session_auth_hash(request, user)
        return Response(services.profile(user))


class DeleteAccountView(APIView):
    @transaction.atomic
    def post(self, request):
        user = verified_user(request, validated(PasswordSerializer, request)["password"])
        logout(request)
        user.delete()
        return JsonResponse(None, safe=False)


class ReportView(APIView):
    def post(self, request):
        BugReport.objects.create(user=request.user, **validated(ReportSerializer, request))
        return Response(services.profile(request.user), status=201)
