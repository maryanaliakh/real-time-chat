import {Routes, Route} from "react-router-dom";
import Login from "./components/Login/Login.jsx";
import Chat from "./components/Chat/Chat.jsx";
import Profile from "./components/Profile/Profile.jsx"
import Registration from "./Registration.jsx";
import { useUserContext } from "./context/UserContext";
import { Navigate } from "react-router-dom";
import './Login.css'
import './Profile.css'
import './Chat.css'
import './Registration.css'

function App({socketServerUser, socketServerChat}) {
    const { currentUser, login, logout, room, setRoom, loadingUser, setCurrentUser} = useUserContext();

    console.log("in app current: ", currentUser)

  return (
          <Routes>
              <Route path="/" element={
                  currentUser ? <Navigate to="/profile" /> : <Login socketServerUser={socketServerUser} login={login} currentUser={currentUser}/>} />
              <Route
                  path="/profile"
                  element={
                  loadingUser ? <h1>Loading...</h1> :
                  currentUser ? <Profile socketServerChat={socketServerChat} socketServerUser={socketServerUser} setCurrentUser={setCurrentUser} currentUser={currentUser} setRoom={setRoom} room={room} logout={logout}/> : <Navigate to="/" />}
              />

              <Route
                  path="/chat"
                  element={
                  loadingUser ? <h1>Loading...</h1> :
                  currentUser ? <Chat socketServerChat={socketServerChat} setRoom={setRoom} room={room} currentUser={currentUser} logout={logout}/> : <Navigate to="/" />}
              />

              <Route
                  path="/registration"
                  element={
                  currentUser ? <Navigate to="/profile" /> : <Registration socketServerUser={socketServerUser} login={login} />}
                  />
          </Routes>
  )
}

export default App
