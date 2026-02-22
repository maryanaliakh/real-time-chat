import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import icon from "./assets/logo.png"
import add from "./assets/add.png";
import profileImgDefault from "./assets/profile.png";

function Registration({socketServerUser, login }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [profileImg, setProfileImg] = useState("");
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const [passwordError, setPasswordError] = useState("");



    useEffect(() => {
        const handleRegisterStatus = (data) => {
            if (data.status === 201) {
                login(data.user, data.user.id);
                navigate("/profile");
                console.log('New user:', data.user)
            } else {
                alert(data.message);
            }
        };

        socketServerUser.on("registration-status", handleRegisterStatus);

        return () => {
            socketServerUser.off("registration-status", handleRegisterStatus);
        };
    }, [socketServerUser, login, navigate]);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                setProfileImg(reader.result);
            }
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const isUsernameValid = checkUsername();
        const isPasswordValid = checkPassword();

        if (!isUsernameValid || !isPasswordValid) return;

        socketServerUser.emit("registration", {
            username,
            password,
            profileImg: profileImg || profileImgDefault
        });
    };


    const checkUsername = () => {
        if (username.trim().length < 5) {
            setError("Username must be at least 5 characters");
            return false;
        }
        setError("");
        return true;
    }

    const checkPassword = () => {
        if (password.trim().length < 6) {
            setPasswordError("Password must be at least 6 characters");
            return false;
        }

        if (!/\d/.test(password)) {
            setPasswordError("Password must contain at least one number");
            return false;
        }

        setPasswordError("");
        return true;
    };



    return (
        <div className="registration-page">
            <div className="header-registration">
                <div className="registration-login">
                    <h1 className="logo">
                        <img src={icon} width={50} alt="LiveRooms icon" />
                        LiveRooms
                    </h1>
                </div>
            </div>

            <div className="registration-content">
                <h2>Registration</h2>
                <div className="container-registration">
                    <div className="wrapper-registration">
                        <img className="profile-img-registration" alt="Profile" src={profileImg || profileImgDefault}/>
                        <label>
                            <img src={add} alt="Add" className="add-icon-registration"/>
                            <input
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={handleImageUpload}
                            />
                        </label>
                    </div>
                </div>
                <form onSubmit={handleSubmit} className="message-form-registration">
                    <input
                        type="text"
                        placeholder="Your display name"
                        value={username}
                        onChange={(e) => {
                            setUsername(e.target.value)
                            if (e.target.value.length >= 5) setError("");
                        }}
                        className="message-input-registration"
                    />
                    {error && <h4 className="error-text">{error}</h4>}
                    <input
                        type="password"
                        placeholder="Your password"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value)
                            if (e.target.value.length >= 6) setPasswordError("");
                        }}
                        className="message-input-registration"
                    />
                    {passwordError && <h4 className="error-text">{passwordError}</h4>}
                    <button type="submit" className="send-btn-registration">
                        Register
                    </button>
                </form>
                <p>Do you have account? <a href="/">Login</a></p>
            </div>
        </div>
    );
}

export default Registration;