import React, {useEffect, useState} from 'react';
import Message from "../Message/Message.jsx";
import icon from "../../assets/logo.png";
import iconlogout from "../../assets/icon-logout.png";
import {useNavigate} from "react-router-dom";
import profile from "../../assets/profile2.png"

function Chat({currentUser, logout, socketServerChat, room, loadingUser, setRoom}) {
    const [messageList, setMessageList] = useState([]);
    const [onlineUsersList, setOnlineUsersList] = useState([]);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true)
    const activeRoom = room || localStorage.getItem("chatRoom");

    useEffect(() => {
        if (!activeRoom) return;

        const savedMessages = localStorage.getItem(`messages-${activeRoom}`);
        if (savedMessages) {
            setMessageList(JSON.parse(savedMessages));
        }
    }, [activeRoom]);

    useEffect(() => {
        if (!activeRoom) return;

        localStorage.setItem(
            `messages-${activeRoom}`,
            JSON.stringify(messageList)
        );
    }, [messageList, activeRoom]);

    useEffect(() => {
        if (!socketServerChat) return;

        const handleReceiveMessage = (data) => {
            setMessageList(prev => [...prev, data]);
        };

        socketServerChat.on("receive-message", handleReceiveMessage);

        return () => {
            socketServerChat.off("receive-message", handleReceiveMessage);
        };
    }, [socketServerChat]);

    useEffect(() => {
        if (!socketServerChat || !currentUser) return;
        if (!activeRoom) return;
        console.log(activeRoom)

        const handleOnlineUsers = (onlineUsersInRoom) => {
            setOnlineUsersList(onlineUsersInRoom);
            setLoading(false);
        };

        socketServerChat.on("online-users", handleOnlineUsers);


        const joinRoom = () => {
            socketServerChat.emit("join-room", {
                    token: currentUser.token,
                room: activeRoom,
                id: currentUser.id,
                name: currentUser.name,
                img: currentUser.img
            });
            localStorage.setItem("chatRoom", activeRoom);
        };

        if (socketServerChat.connected) {
            joinRoom();
        }

        socketServerChat.on("connect", joinRoom);

        return () => {
            socketServerChat.off("online-users", handleOnlineUsers);
            socketServerChat.off("connect", joinRoom);
        };
    }, [socketServerChat, currentUser, room]);


    if (loadingUser || !currentUser) {
        return <h1>Loading...</h1>;
    }

    const exitChat = () => {
        if (socketServerChat && activeRoom) {
            socketServerChat.emit("leave-room", { room: activeRoom, token: currentUser.token });
            localStorage.removeItem(`messages-${activeRoom}`);
        }

        setMessageList([]);
        setRoom('');
        localStorage.removeItem("chatRoom");
        navigate('/profile');
    }

    return (
        <div className="chat-wrapper">
            <div className="chat-container">

                <div className="header-chat-page">
                    <h1 className="logo">
                        <img src={icon} width={50} alt="LiveRooms icon" />
                        LiveRooms
                    </h1>
                    <button className="profile-btn" onClick={exitChat}>
                        <img src={profile} alt="Profile" className="profile-icon" />
                        Profile
                    </button>
                    <button className="logout-btn" onClick={() => logout()}>
                        <img src={iconlogout} alt="Logout" className="logout-icon" />
                        Log out
                    </button>
                </div>

                <div className="chat-body">
                    <div className="users">
                        <p style={{marginBottom: "30px"}}>ONLINE users</p>
                        {!loading? (onlineUsersList.map(user => (
                            <div key={user.id} className="user-item">
                                <img className="photo" src={user.img} alt={user.name}/>
                                <h3>{user.name}</h3>
                            </div>
                        ))) : <h1>Loading</h1>}
                    </div>

                    <div className="messages-wrapper">
                        <div className="room-header">
                            <h3>{room}</h3>
                            <button className="button-exit" onClick={exitChat}>Exit</button>
                        </div>
                        <div className="messages">
                            {messageList.map((msg, index) => {
                                return (
                                    <div className="message-item" key={msg.author + "-" + index}>
                                        <img className="photo" src={msg.img} alt={msg.name} />
                                        <div className="message-bubble">
                                            <h3>{msg.name}</h3>
                                            <p>{msg.message}</p>
                                        </div>
                                        <span>{msg.time}</span>
                                    </div>
                                );
                            })}
                            <Message currentUser={currentUser} socketServerChat={socketServerChat} room={activeRoom} setMessageList={setMessageList}/>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )

}

export default Chat;
