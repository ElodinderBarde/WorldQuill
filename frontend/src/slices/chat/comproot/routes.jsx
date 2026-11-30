import ChatJoinPage from '../ui/ChatJoinPage.jsx';
import ChatManagerPage from '../ui/ChatManagerPage.jsx';

// The chat of the players is outside the app layout and without login (see comproot/App.jsx).
export const chatPublicRoutes = [
    { path: '/chat', element: <ChatJoinPage /> },
];

export const chatRoutes = [
    { path: '/chat-manager', element: <ChatManagerPage /> },
];
