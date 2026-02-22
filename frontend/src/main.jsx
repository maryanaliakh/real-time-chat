import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom';
import { UserProvider } from "./context/UserContext";
import App from './App.jsx'
import './App.css'
import { io } from 'socket.io-client';

export const socketServerUser = io('http://localhost:1111');
export const socketServerChat = io('http://localhost:2222');

createRoot(document.getElementById('root')).render(
    <BrowserRouter>
        <UserProvider socketServerUser={socketServerUser} socketServerChat={socketServerChat}>
            <App socketServerUser={socketServerUser} socketServerChat={socketServerChat} />
        </UserProvider>
    </BrowserRouter>
)

