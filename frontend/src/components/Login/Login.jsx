import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import icon from "../../assets/logo.png"

function Login({ login, socketServerUser }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();
    const [error, setError] = useState("")


    useEffect(() => {
        const handleLoginStatus = (data) => {
            if (data.status === 200) {
                localStorage.setItem("chatToken", data.token);
                login(data.user, data.token);
                navigate("/profile");
            } else {
                setError(data.message);
            }
        };

        socketServerUser.on("login-status", handleLoginStatus);

        return () => {
            socketServerUser.off("login-status", handleLoginStatus);
        };
    }, [socketServerUser]);


    const handleSubmit = (e) => {
        e.preventDefault();
        socketServerUser.emit("login", { username, password });
    };

    return (
        <div className="login-page">
            <div className="circle circle-1"></div>
            <div className="circle circle-2"></div>
            <div className="small-circle small-1"></div>
            <div className="small-circle small-2"></div>
            <div className="small-circle small-3"></div>
            <div className="small-circle small-4"></div>

            <div className="header-login">
                <h1 className="logo">
                    <img src={icon} width={50} alt="LiveRooms icon" />
                    LiveRooms
                </h1>
            </div>

            <div className="login-content">
                <h2>Welcome to LiveRooms</h2>
                {error && <h4 className="error-text-login">{error}</h4>}
                <form onSubmit={handleSubmit} className="message-form">
                    <input
                        type="text"
                        placeholder="Your display name"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="message-input"
                    />
                    <input
                        type="password"
                        placeholder="Your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="message-input"
                    />
                    <button type="submit" className="send-btn">
                        Join
                    </button>
                </form>
                <p>Don’t have an account? <a href="/registration">Register</a></p>
            </div>
        </div>
    );
}

export default Login;
