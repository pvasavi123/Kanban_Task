from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from tasks.models import Board

User = get_user_model()

class Command(BaseCommand):
    help = 'Fix boards without user assignment'

    def handle(self, *args, **options):
        # Get all boards without users
        boards_without_user = Board.objects.filter(user__isnull=True)
        self.stdout.write(f'Found {boards_without_user.count()} boards without user assignment')
        
        # Get the first user (or create one if none exists)
        user = User.objects.first()
        if not user:
            self.stdout.write(self.style.ERROR('No users found. Please create a user first.'))
            return
            
        self.stdout.write(f'Assigning boards to user: {user.email} (ID: {user.id})')
        
        # Assign all boards without user to this user
        for board in boards_without_user:
            board.user = user
            board.save()
            self.stdout.write(f'Assigned board "{board.name}" (ID: {board.id}) to user {user.email}')
        
        self.stdout.write(self.style.SUCCESS(f'Successfully assigned {boards_without_user.count()} boards to user {user.email}'))
