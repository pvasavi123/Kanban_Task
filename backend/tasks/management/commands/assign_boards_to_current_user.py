from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from tasks.models import Board

User = get_user_model()

class Command(BaseCommand):
    help = 'Assign all boards to current user (l@gmail.com)'

    def handle(self, *args, **options):
        # Get the current user (l@gmail.com, ID: 9)
        try:
            current_user = User.objects.get(email='l@gmail.com')
            self.stdout.write(f'Found current user: {current_user.email} (ID: {current_user.id})')
        except User.DoesNotExist:
            self.stdout.write(self.style.ERROR('User l@gmail.com not found'))
            return
        
        # Get all boards (regardless of current owner)
        all_boards = Board.objects.all()
        self.stdout.write(f'Found {all_boards.count()} total boards in database')
        
        # Show current ownership
        for user in User.objects.all():
            user_boards = Board.objects.filter(user=user)
            if user_boards.exists():
                self.stdout.write(f'User {user.email} (ID: {user.id}) owns {user_boards.count()} boards')
                for board in user_boards:
                    self.stdout.write(f'  - {board.name} (ID: {board.id})')
        
        # Assign all boards to current user
        assigned_count = 0
        for board in all_boards:
            if board.user != current_user:
                old_owner = board.user.email if board.user else 'None'
                board.user = current_user
                board.save()
                self.stdout.write(f'Assigned board "{board.name}" from {old_owner} to {current_user.email}')
                assigned_count += 1
        
        self.stdout.write(self.style.SUCCESS(f'Successfully assigned {assigned_count} boards to {current_user.email}'))
        
        # Verify the assignment
        current_user_boards = Board.objects.filter(user=current_user)
        self.stdout.write(f'User {current_user.email} now has {current_user_boards.count()} boards')
