from django.urls import path
from .views import (
    register, login,
    get_boards, create_board, get_board, delete_board,
    dashboard_stats,
    create_task,
    get_board_tasks,
    update_task,
    delete_task,
    update_task_status
)

urlpatterns = [
 
    path('register/', register),
    path('login/', login),
    path('boards/', get_boards),
    path('boards/create/', create_board),
    path('boards/<int:board_id>/', get_board),
    path('boards/delete/<int:board_id>/', delete_board),
    path('dashboard/stats/', dashboard_stats),
    path('tasks/create/', create_task),

    path('tasks/board/<int:board_id>/', get_board_tasks),

    path('tasks/update/<int:task_id>/', update_task),

    path('tasks/delete/<int:task_id>/', delete_task),

    path('tasks/update-status/<int:task_id>/', update_task_status),
]