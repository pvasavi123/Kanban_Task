from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate, get_user_model
from .serializers import RegisterSerializer

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated

User = get_user_model()

# ---------------- REGISTER ---------------- #
@api_view(['POST'])
def register(request):
    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response({
            "message": "Registration successful"
        }, status=status.HTTP_201_CREATED)

    return Response({
        "message": "Registration failed",
        "errors": serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)


# ---------------- LOGIN (EMAIL BASED) ---------------- #
@api_view(['POST'])
def login(request):
    email = request.data.get('email')
    password = request.data.get('password')

    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({
            "message": "Invalid email or password"
        }, status=status.HTTP_401_UNAUTHORIZED)

    user = authenticate(username=user.username, password=password)

    if user is not None:
        token, _ = Token.objects.get_or_create(user=user)

        return Response({
            "message": "Login successful",
            "token": token.key,
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "name": user.name,
                "phone": user.phone
            }
        }, status=status.HTTP_200_OK)

    return Response({
        "message": "Invalid email or password"
    }, status=status.HTTP_401_UNAUTHORIZED)


from .models import Board, Task
from .serializers import BoardSerializer

# ---------------- BOARDS ---------------- #
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_boards(request):
    boards = Board.objects.filter(user=request.user)
    serializer = BoardSerializer(boards, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_board(request):
    serializer = BoardSerializer(data=request.data)

    if serializer.is_valid():
        board = serializer.save(user=request.user)

        # ✅ FIX: return fresh serialized data
        return Response(BoardSerializer(board).data, status=201)

    return Response(serializer.errors, status=400)

    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_board(request, board_id):
    try:
        board = Board.objects.get(id=board_id, user=request.user)
        serializer = BoardSerializer(board)
        return Response(serializer.data)
    except Board.DoesNotExist:
        return Response({"error": "Board not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_board(request, board_id):
    try:
        board = Board.objects.get(id=board_id, user=request.user)
        board.delete()
        return Response({"message": "Board deleted successfully"}, status=status.HTTP_200_OK)
    except Board.DoesNotExist:
        return Response({"error": "Board not found"}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    user_boards = Board.objects.filter(user=request.user)
    user_tasks = Task.objects.filter(board__in=user_boards)
    
    total_boards = user_boards.count()
    total_tasks = user_tasks.count()
    in_progress = user_tasks.filter(status='progress').count()
    completed = user_tasks.filter(status='done').count()

    return Response({
        "total_boards": total_boards,
        "total_tasks": total_tasks,
        "in_progress_tasks": in_progress,
        "completed_tasks": completed
    })

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from .models import Task
from .serializers import TaskSerializer


# ✅ CREATE TASK
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_task(request):
    print("Request data:", request.data)  # Debug print
    
    # Verify the board belongs to the user
    board_id = request.data.get('board')
    if board_id:
        try:
            board = Board.objects.get(id=board_id, user=request.user)
        except Board.DoesNotExist:
            return Response({"error": "Board not found"}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = TaskSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    else:
        print("Serializer errors:", serializer.errors)  # Debug print
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ✅ GET TASKS BY BOARD
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_board_tasks(request, board_id):
    # First verify the board belongs to the user
    try:
        board = Board.objects.get(id=board_id, user=request.user)
        tasks = Task.objects.filter(board=board)
        serializer = TaskSerializer(tasks, many=True)
        return Response(serializer.data)
    except Board.DoesNotExist:
        return Response({"error": "Board not found"}, status=status.HTTP_404_NOT_FOUND)


# ✅ UPDATE TASK
@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_task(request, task_id):
    try:
        task = Task.objects.get(id=task_id, board__user=request.user)
    except Task.DoesNotExist:
        return Response({"error": "Task not found"}, status=404)

    serializer = TaskSerializer(task, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors)


# ✅ DELETE TASK
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_task(request, task_id):
    try:
        task = Task.objects.get(id=task_id, board__user=request.user)
    except Task.DoesNotExist:
        return Response({"error": "Task not found"}, status=404)

    task.delete()
    return Response({"message": "Deleted"})


# ✅ UPDATE STATUS (DRAG & DROP)
@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_task_status(request, task_id):
    try:
        task = Task.objects.get(id=task_id, board__user=request.user)
    except Task.DoesNotExist:
        return Response({"error": "Task not found"}, status=404)

    status_val = request.data.get('status')

    if status_val not in ['todo', 'progress', 'done']:
        return Response({"error": "Invalid status"}, status=400)

    task.status = status_val
    task.save()

    return Response({"message": "Status Updated"})