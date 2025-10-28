import { useCreateNotification } from '@entities/Notification';
import { Button } from '@shared/ui';

export const TestNotifications = () => {
  const { mutate: createNotification, isPending } = useCreateNotification();

  const handleTestNotification = () => {
    createNotification({
      type: 'info',
      title: 'Test Notification',
      message: 'This is a test notification to check if the system works!',
    });
  };

  return (
    <div className="flex gap-2 p-4 border rounded-lg">
      <Button
        onClick={handleTestNotification}
        disabled={isPending}
        variant="outline"
        size="sm"
      >
        {isPending ? 'Creating...' : 'Test Notification'}
      </Button>
      <p className="text-sm text-muted-foreground">
        Click to create a test notification
      </p>
    </div>
  );
};