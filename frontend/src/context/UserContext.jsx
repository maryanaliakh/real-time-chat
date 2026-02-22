import { createContext, useContext, useEffect, useState } from "react";
import {useNavigate} from "react-router-dom";

const UserContext = createContext(null);
export const UserProvider = ({ children, socketServerUser}) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [room, setRoom] = useState("");
    const navigate = useNavigate();
    const [loadingUser, setLoadingUser] = useState(true);

    useEffect(() => {
        if (!socketServerUser) return;

        const token = localStorage.getItem("chatToken");
        const savedRoom = localStorage.getItem("chatRoom");

        if (!token) {
            setCurrentUser(null);
            setLoadingUser(false);
            return;
        }

        const handleTokenVerified = (data) => {
            if (data.status === 200) {
                setCurrentUser({ ...data.user, token });

                if (!room && savedRoom) {
                    setRoom(savedRoom);
                }
            } else {
                localStorage.removeItem("chatToken");
                localStorage.removeItem("chatRoom");
                setCurrentUser(null);
                navigate("/");
            }
            setLoadingUser(false);
        };

        socketServerUser.emit("verify-token", token);
        socketServerUser.on("token-verified", handleTokenVerified);

        return () => {
            socketServerUser.off("token-verified", handleTokenVerified);
        };
    }, [socketServerUser, navigate]);


    const login = (user, token) => {
        setCurrentUser({ ...user, token });
        localStorage.setItem("chatToken", token);
    };

    const logout = () => {
        setCurrentUser(null);
        setRoom("");
        localStorage.removeItem("chatToken");
        localStorage.removeItem("chatRoom");
        navigate("/");
    };

    return (
        <UserContext.Provider value={{ currentUser, login, logout, room, setRoom, loadingUser, setCurrentUser }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUserContext = () => useContext(UserContext);
