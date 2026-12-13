import React, {useEffect, useState} from 'react';

function Message({currentUser, socketServerChat, room, setMessageList}) {
    const [message, setMessage] = useState("")


    // useEffect(() => {
    //     const handleReceive = (data) => {
    //         setMessageList((list) => [...list, data]);
    //     };
    //
    //     socketServerChat.on("receive-message", handleReceive);
    //
    //     return () => {
    //         socketServerChat.off("receive-message", handleReceive);
    //     };
    // }, [socketServerChat]);

    const handleSubmit = async(e) => {
        e.preventDefault()

        if (message !== "") {
            const messageData = {
                token: currentUser.token,
                room: room,
                userId: currentUser.id,
                name: currentUser.name,
                img: currentUser.img,
                message: message,
                time:
                    new Date().getHours() +
                    ":" +
                    new Date().getMinutes()
            }

            socketServerChat.emit("send-message", messageData);
            setMessage("")
        }
    }

    return (
        <form onSubmit={handleSubmit} className="message-form-сhat">
            <input
                type="text"
                placeholder="Write message"
                value={message}
                onChange={(e) => {setMessage(e.target.value)}}
                className="message-input"
            />
            <button type="submit" className="send-btn-chat">
                ➤
            </button>
        </form>

    )
}

export default Message;