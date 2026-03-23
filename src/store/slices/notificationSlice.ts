import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'transaction' | 'security' | 'system';
    timestamp: string;
    read: boolean;
    data?: any;
}

interface NotificationState {
    items: Notification[];
    unreadCount: number;
}

const initialState: NotificationState = {
    items: [
        {
            id: '1',
            title: 'Welcome to PayTag',
            message: 'Take a look at your dashboard to see your revenue trends.',
            type: 'system',
            timestamp: new Date().toISOString(),
            read: false,
        }
    ],
    unreadCount: 1,
};

const notificationSlice = createSlice({
    name: 'notifications',
    initialState,
    reducers: {
        addNotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'timestamp' | 'read'>>) => {
            const newNotif: Notification = {
                ...action.payload,
                id: Math.random().toString(36).substring(7),
                timestamp: new Date().toISOString(),
                read: false,
            };
            state.items.unshift(newNotif);
            state.unreadCount += 1;
        },
        markAsRead: (state, action: PayloadAction<string>) => {
            const notif = state.items.find(i => i.id === action.payload);
            if (notif && !notif.read) {
                notif.read = true;
                state.unreadCount = Math.max(0, state.unreadCount - 1);
            }
        },
        markAllAsRead: (state) => {
            state.items.forEach(i => i.read = true);
            state.unreadCount = 0;
        },
        clearNotifications: (state) => {
            state.items = [];
            state.unreadCount = 0;
        },
    },
});

export const { addNotification, markAsRead, markAllAsRead, clearNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
