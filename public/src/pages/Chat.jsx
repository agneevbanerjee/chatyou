import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import styled from "styled-components";
import { allUsersRoute, host } from "../utils/APIRoutes";
import ChatContainer from "../components/ChatContainer";
import Contacts from "../components/Contacts";
import Welcome from "../components/Welcome";

export default function Chat() {
  const navigate = useNavigate();
  const socket = useRef();
  const [contacts, setContacts] = useState([]);
  const [currentChat, setCurrentChat] = useState(undefined);
  const [currentUser, setCurrentUser] = useState(undefined);
  const [onlineUsers, setOnlineUsers] = useState([]);
  useEffect(() => {
    const checkUser = async () => {
      if (!localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)) {
        navigate("/login");
      } else {
        setCurrentUser(
          await JSON.parse(
            localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)
          )
        );
      }
    };
    checkUser();
  }, [navigate]);
  useEffect(() => {
    if (currentUser) {
      const currentSocket = io(host || undefined);
      socket.current = currentSocket;
      currentSocket.emit("add-user", currentUser._id);
      currentSocket.on("online-users", (users) => {
        setOnlineUsers(users);
      });
      return () => {
        currentSocket.disconnect();
      };
    }
  }, [currentUser]);

  useEffect(() => {
    const fetchContacts = async () => {
      if (currentUser) {
        if (currentUser.isAvatarImageSet) {
          const data = await axios.get(`${allUsersRoute}/${currentUser._id}`);
          setContacts(data.data);
        } else {
          navigate("/setAvatar");
        }
      }
    };
    fetchContacts();
  }, [currentUser, navigate]);
  const handleChatChange = (chat) => {
    setCurrentChat(chat);
  };
  return (
    <>
      <Container>
        <div className={`container ${currentChat ? "chat-open" : ""}`}>
          <Contacts
            contacts={contacts}
            changeChat={handleChatChange}
            onlineUsers={onlineUsers}
            selectedChatId={currentChat?._id}
          />
          {currentChat === undefined ? (
            <Welcome />
          ) : (
            <ChatContainer
              currentChat={currentChat}
              socket={socket}
              onlineUsers={onlineUsers}
              onBack={() => setCurrentChat(undefined)}
            />
          )}
        </div>
      </Container>
    </>
  );
}

const Container = styled.div`
  height: 100vh;
  width: 100vw;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1rem;
  align-items: center;
  background-color: #131324;
  .container {
    height: 88vh;
    width: min(92vw, 1280px);
    background-color: #00000076;
    border-radius: 1rem;
    border: 1px solid #ffffff14;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
    overflow: hidden;
    display: grid;
    grid-template-columns: minmax(250px, 28%) 1fr;
    @media screen and (min-width: 720px) and (max-width: 1080px) {
      grid-template-columns: minmax(230px, 35%) 1fr;
    }
    @media screen and (max-width: 719px) {
      height: 100vh;
      width: 100vw;
      border-radius: 0;
      border: none;
      grid-template-columns: 1fr;
      & > :nth-child(2) {
        display: none;
      }
      &.chat-open > :nth-child(1) {
        display: none;
      }
      &.chat-open > :nth-child(2) {
        display: grid;
      }
    }
  }
`;
