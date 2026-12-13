import React, {useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";
import icon from "../../assets/logo.png";
import edit from "../../assets/edit.png"
import iconlogout from "../../assets/icon-logout.png";


function Profile({socketServerChat, socketServerUser, setCurrentUser, currentUser, setRoom, room, logout}) {
    const [availableRooms, setAvailableRooms] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        socketServerChat.emit("get-available-rooms", { token: currentUser?.token });

        const handleAvailableRooms = (rooms) => {
            setAvailableRooms(rooms);
        };

        socketServerChat.on("available-rooms", handleAvailableRooms);

        return () => {
            socketServerChat.off("available-rooms", handleAvailableRooms);
        };
    }, [socketServerChat, room]);

    useEffect(() => {
        const handleProfileImgUpdated = ({ user }) => {
            setCurrentUser(prev => ({ ...prev, img: user.img }));
        };

        socketServerUser.on("profile-img-updated", handleProfileImgUpdated);

        return () => {
            socketServerUser.off("profile-img-updated", handleProfileImgUpdated);
        };
    }, [socketServerUser]);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            alert("Файл занадто великий (макс 2MB)");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                socketServerUser.emit("update-profile-img", {
                    token: currentUser.token,
                    id: currentUser.id,
                    profileImg: reader.result
                });
            }
        };
        reader.readAsDataURL(file);
    }

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!room.trim()) return;

        localStorage.setItem("chatRoom", room);
        navigate("/chat")

        setRoom("");
    };


    return (
        <>
            <div className="profile-page">
                <div className="header-profile-page">
                    <h1 className="logo">
                        <img src={icon} width={50} alt="LiveRooms icon" />
                        LiveRooms
                    </h1>
                    <button className="logout-btn" onClick={() => logout()}>
                        <img src={iconlogout} alt="Logout" className="logout-icon" />
                        Log out
                    </button>
                </div>
                    <div className="profile-content" >
                        <p>Your profile</p>
                        <div>
                            <div className="container">
                                <div className="wrapper">
                                    <img className="profile-img" alt="Profil Photo" src={currentUser?.img}/>
                                    <label>
                                        <img src={edit} alt="Edit" className="edit-icon"/>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            hidden
                                            onChange={handleImageUpload}
                                        />
                                    </label>
                                </div>
                             </div>
                            <h2>{currentUser.name}</h2>
                        </div>

                        <p> Do you want to connect to chat? Enter the chatname! </p>
                        <form onSubmit={handleSubmit} className="message-form-profile">
                            <input type="text" id="chatname" name="chatname" placeholder="Chatname" value={room}  className="message-input-profile"
                                   onChange={(e) => {setRoom(e.target.value)}}/>
                            <button type="submit" id="login" name="login" className="send-btn-profile">Enter</button>
                        </form>

                        <div className="section-divider" />

                        <div className="available-rooms">
                            <h1>Available rooms</h1>

                            {availableRooms.length === 0 && (
                                <p className="no-rooms">No rooms online</p>
                            )}

                            <ul className="available-room full-width">
                                {availableRooms.map(roomName => (
                                    <li key={roomName} className="available-room-form">
                                        <div className="room-name">
                                            {roomName}
                                        </div>

                                        <button
                                            className="enter-btn"
                                            onClick={() => {
                                                setRoom(roomName);
                                                localStorage.setItem("chatRoom", roomName);
                                                navigate("/chat");
                                            }}
                                        >
                                            Enter
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>

                    </div>
            </div>
        </>
    )
}

export default Profile