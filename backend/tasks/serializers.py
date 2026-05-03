from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Board, Task

User = get_user_model()


# ---------------- REGISTER ---------------- #
class RegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'phone', 'name']
        extra_kwargs = {
            'password': {'write_only': True}
        }

    def create(self, validated_data):
        # IMPORTANT: use email as username internally
        validated_data['username'] = validated_data['email']

        return User.objects.create_user(**validated_data)


# ---------------- LOGIN ---------------- #
class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()

    def validate(self, data):
        email = data.get("email")
        password = data.get("password")

        if not email or not password:
            raise serializers.ValidationError({
                "message": "Email and password required"
            })

        return data


# ---------------- TASK ---------------- #
class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = ['id', 'title', 'description', 'status', 'priority', 'due_date', 'board', 'created_at', 'updated_at']


# ---------------- BOARD ---------------- #
class BoardSerializer(serializers.ModelSerializer):
    tasks = TaskSerializer(many=True, read_only=True)

    class Meta:
        model = Board
        fields = ['id', 'name', 'user', 'tasks']
        read_only_fields = ['user']   # ✅ FIX