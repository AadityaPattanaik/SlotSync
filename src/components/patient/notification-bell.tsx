"use client";

import { useEffect, useState, useRef } from "react";
import { Bell, Check, Trash2, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getNotificationsAction, markNotificationAsReadAction, markAllNotificationsAsReadAction } from "@/server/notification-actions";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

export function NotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const fetchNotifications = async () => {
    try {
      const { notifications: data } = await getNotificationsAction();
      setNotifications(data || []);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000); // 10 seconds polling
    return () => clearInterval(interval);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    const result = await markNotificationAsReadAction(id);
    if (result.success) {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    }
  };

  const handleMarkAllAsRead = async (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    const result = await markAllNotificationsAsReadAction();
    if (result.success) {
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="icon"
        className="relative rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-950">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </Button>

      {isOpen && (
        <Card className="absolute right-0 mt-2 w-80 sm:w-96 max-h-[85vh] overflow-hidden flex flex-col shadow-2xl border-slate-200 dark:border-slate-800 z-50 bg-white dark:bg-slate-950 origin-top-right animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 shrink-0">
            <h3 className="font-semibold text-slate-900 dark:text-white">Notifications</h3>
            {unreadCount > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 text-xs font-medium text-teal-600 dark:text-teal-400 hover:text-teal-700 hover:bg-teal-50 dark:hover:bg-teal-950/30 px-2"
                onClick={handleMarkAllAsRead}
              >
                Mark all as read
              </Button>
            )}
          </div>
          
          <div className="overflow-y-auto overflow-x-hidden p-0 m-0 custom-scrollbar flex-1">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                <div className="h-12 w-12 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center mb-3">
                  <Check className="h-6 w-6 text-slate-400 dark:text-slate-500" />
                </div>
                <p className="font-medium text-slate-900 dark:text-white">You're all caught up</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">No new notifications right now.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {notifications.map((notification) => (
                  <div 
                    key={notification.id} 
                    className={`relative flex flex-col p-4 transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/50 ${!notification.isRead ? 'bg-teal-50/30 dark:bg-teal-900/10' : ''}`}
                    onClick={() => {
                      if (!notification.isRead) handleMarkAsRead(notification.id);
                    }}
                  >
                    {!notification.isRead && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-teal-500 dark:bg-teal-400"></div>
                    )}
                    
                    <div className="flex justify-between items-start mb-1 gap-2">
                      <h4 className={`text-sm font-semibold ${!notification.isRead ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                        {notification.title}
                      </h4>
                      <span className="text-[10px] whitespace-nowrap text-slate-400 dark:text-slate-500 font-medium shrink-0 pt-0.5">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    
                    <p className={`text-sm mb-3 ${!notification.isRead ? 'text-slate-700 dark:text-slate-300' : 'text-slate-500 dark:text-slate-400'}`}>
                      {notification.message}
                    </p>
                    
                    <div className="flex items-center justify-between mt-1">
                      {notification.actionUrl && (
                        <Link 
                          href={notification.actionUrl} 
                          onClick={() => {
                            if (!notification.isRead) handleMarkAsRead(notification.id);
                            setIsOpen(false);
                          }}
                          className="inline-flex items-center text-xs font-semibold text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors bg-teal-50 dark:bg-teal-950/30 px-3 py-1.5 rounded-md"
                        >
                          <CalendarClock className="h-3.5 w-3.5 mr-1.5" />
                          View Slot
                        </Link>
                      )}
                      
                      {!notification.isRead && !notification.actionUrl && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => handleMarkAsRead(notification.id, e)}
                          className="h-7 text-xs text-slate-500 hover:text-slate-700 ml-auto px-2"
                        >
                          Mark read
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
