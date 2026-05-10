import { Layout } from "@/components/layout";
import { useListNotifications, useMarkAllRead, useMarkNotificationRead } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingDown, Package, Target, Bell, Loader2, CheckCheck } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getListNotificationsQueryKey, getGetUnreadCountQueryKey } from "@workspace/api-client-react";

export default function Notifications() {
  const { data: notifications, isLoading } = useListNotifications();
  const markAllRead = useMarkAllRead();
  const markRead = useMarkNotificationRead();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleMarkAllRead = () => {
    markAllRead.mutate(undefined, {
      onSuccess: () => {
        toast({ title: "Done", description: "All notifications marked as read." });
        queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetUnreadCountQueryKey() });
      }
    });
  };

  const handleMarkRead = (id: number) => {
    markRead.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetUnreadCountQueryKey() });
      }
    });
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "price_drop": return <TrendingDown className="h-5 w-5 text-emerald-500" />;
      case "back_in_stock": return <Package className="h-5 w-5 text-blue-500" />;
      case "target_reached": return <Target className="h-5 w-5 text-primary animate-pulse" />;
      default: return <Bell className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

  return (
    <Layout>
      <div className="flex flex-col gap-6 max-w-3xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-bold tracking-tight">Alerts</h1>
            <p className="text-muted-foreground">Your price drops and availability updates.</p>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={handleMarkAllRead} disabled={markAllRead.isPending} data-testid="button-mark-all-read">
              <CheckCheck className="h-4 w-4 mr-2" />
              Mark all read
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : notifications && notifications.length > 0 ? (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <Card 
                key={notification.id} 
                className={`overflow-hidden transition-colors ${!notification.isRead ? 'bg-primary/5 border-primary/20' : 'bg-card'}`}
                data-testid={`notification-${notification.id}`}
              >
                <CardContent className="p-0">
                  <div className="flex items-start p-4 gap-4">
                    <div className={`mt-1 h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${!notification.isRead ? 'bg-primary/10' : 'bg-muted'}`}>
                      {getIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className={`text-sm font-medium ${!notification.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
                          {notification.productTitle || "Product Alert"}
                        </h3>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatDistanceToNow(parseISO(notification.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <p className={`text-sm ${!notification.isRead ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                        {notification.message}
                      </p>
                    </div>
                    {!notification.isRead && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="shrink-0 text-xs" 
                        onClick={() => handleMarkRead(notification.id)}
                        disabled={markRead.isPending}
                      >
                        Mark read
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-card rounded-xl border border-dashed">
            <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <h3 className="text-xl font-serif font-bold tracking-tight mb-2">All caught up</h3>
            <p className="text-muted-foreground">You have no new alerts. We'll notify you when targets are hit.</p>
          </div>
        )}
      </div>
    </Layout>
  );
}