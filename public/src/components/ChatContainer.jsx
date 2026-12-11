import React, { useState, useEffect, useRef } from "react";
import styled from "styled-components";
import { BiArrowBack } from "react-icons/bi";
import ChatInput from "./ChatInput";
import axios from "axios";
import { sendMessageRoute, recieveMessageRoute } from "../utils/APIRoutes";

const formatTime = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

export default function ChatContainer({
  currentChat,
  socket,
  onlineUsers = [],
  onBack,
}) {
  const [messages, setMessages] = useState([]);
  const scrollRef = useRef();
  const [arrivalMessage, setArrivalMessage] = useState(null);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    setIsTyping(false);
    const fetchMessages = async () => {
      const data = await JSON.parse(
        localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)
      );
      const response = await axios.post(recieveMessageRoute, {
        from: data._id,
        to: currentChat._id,
      });
      setMessages(response.data);
    };
    fetchMessages();
  }, [currentChat]);

  const handleSendMsg = async (msg) => {
    const data = await JSON.parse(
      localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)
    );
    const createdAt = new Date().toISOString();
    socket.current.emit("send-msg", {
      to: currentChat._id,
      from: data._id,
      msg,
    });
    await axios.post(sendMessageRoute, {
      from: data._id,
      to: currentChat._id,
      message: msg,
    });

    setMessages((prev) => [
      ...prev,
      { fromSelf: true, message: msg, createdAt },
    ]);
  };

  useEffect(() => {
    const currentSocket = socket.current;
    if (!currentSocket) return;
    const handleReceive = (payload) => {
      if (typeof payload === "string") {
        setArrivalMessage({
          fromSelf: false,
          message: payload,
          createdAt: new Date().toISOString(),
        });
        return;
      }
      if (payload.from === currentChat._id) {
        setIsTyping(false);
        setArrivalMessage({
          _id: payload._id,
          fromSelf: false,
          message: payload.msg,
          createdAt: payload.createdAt || new Date().toISOString(),
        });
      }
    };
    const handleTyping = ({ from }) => {
      if (from === currentChat._id) setIsTyping(true);
    };
    const handleStopTyping = ({ from }) => {
      if (from === currentChat._id) setIsTyping(false);
    };
    currentSocket.on("msg-recieve", handleReceive);
    currentSocket.on("typing", handleTyping);
    currentSocket.on("stop-typing", handleStopTyping);
    return () => {
      currentSocket.off("msg-recieve", handleReceive);
      currentSocket.off("typing", handleTyping);
      currentSocket.off("stop-typing", handleStopTyping);
    };
  }, [socket, currentChat]);

  useEffect(() => {
    arrivalMessage && setMessages((prev) => [...prev, arrivalMessage]);
  }, [arrivalMessage]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const isOnline = onlineUsers.includes(currentChat._id);

  return (
    <Container>
      <div className="chat-header">
        <div className="user-details">
          {onBack && (
            <button
              type="button"
              className="back-btn"
              onClick={onBack}
              aria-label="Back to contacts"
            >
              <BiArrowBack />
            </button>
          )}
          <div className="avatar">
            <img
              src={`data:image/svg+xml;base64,${currentChat.avatarImage}`}
              alt=""
            />
            {isOnline && <span className="online-dot" />}
          </div>
          <div className="username">
            <h3>{currentChat.username}</h3>
            <span className={`status-text ${isTyping ? "typing" : ""}`}>
              {isTyping ? "typing..." : isOnline ? "Online" : "Offline"}
            </span>
          </div>
        </div>
      </div>
      <div className="chat-messages">
        {messages.map((message, index) => {
          return (
            <div ref={scrollRef} key={message._id || index}>
              <div
                className={`message ${
                  message.fromSelf ? "sended" : "recieved"
                }`}
              >
                <div className="content">
                  <p>{message.message}</p>
                  {message.createdAt && (
                    <span className="timestamp">
                      {formatTime(message.createdAt)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {isTyping && (
          <div ref={scrollRef} className="message recieved">
            <div className="content typing-indicator">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
      </div>
      <ChatInput handleSendMsg={handleSendMsg} />
    </Container>
  );
}

const Container = styled.div`
  display: grid;
  grid-template-rows: 64px 1fr 76px;
  overflow: hidden;
  min-height: 0;
  .chat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 1.5rem;
    background-color: #080420;
    border-bottom: 1px solid #ffffff14;
    .user-details {
      display: flex;
      align-items: center;
      gap: 0.9rem;
      .back-btn {
        display: none;
        background: transparent;
        border: none;
        color: #ebe7ff;
        font-size: 1.4rem;
        cursor: pointer;
        padding: 0.25rem;
        @media screen and (max-width: 719px) {
          display: flex;
          align-items: center;
        }
      }
      .avatar {
        position: relative;
        img {
          height: 2.75rem;
          width: 2.75rem;
          border-radius: 50%;
          object-fit: cover;
        }
        .online-dot {
          position: absolute;
          bottom: 2px;
          right: 0;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background-color: #22c55e;
          border: 2px solid #080420;
        }
      }
      .username {
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
        h3 {
          color: white;
          font-size: 1.05rem;
        }
        .status-text {
          font-size: 0.75rem;
          color: #a6a6c8;
          &.typing {
            color: #9a86f3;
            font-style: italic;
          }
        }
      }
    }
  }
  .chat-messages {
    padding: 1.25rem 1.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    overflow-y: auto;
    min-height: 0;
    &::-webkit-scrollbar {
      width: 0.25rem;
      &-thumb {
        background-color: #ffffff39;
        width: 0.1rem;
        border-radius: 1rem;
      }
    }
    .message {
      display: flex;
      align-items: center;
      .content {
        max-width: 65%;
        overflow-wrap: break-word;
        padding: 0.7rem 1rem 0.5rem;
        font-size: 1rem;
        line-height: 1.4;
        border-radius: 1rem;
        color: #ebe7ff;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        .timestamp {
          font-size: 0.68rem;
          opacity: 0.7;
          align-self: flex-end;
        }
        @media screen and (min-width: 720px) and (max-width: 1080px) {
          max-width: 75%;
        }
      }
    }
    .sended {
      justify-content: flex-end;
      .content {
        background-color: #4e0eff;
        color: #ffffff;
        border-bottom-right-radius: 0.25rem;
      }
    }
    .recieved {
      justify-content: flex-start;
      .content {
        background-color: #ffffff1a;
        color: #ebe7ff;
        border-bottom-left-radius: 0.25rem;
      }
      .typing-indicator {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 0.35rem;
        padding: 0.85rem 1.1rem;
        span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background-color: #b8b8d1;
          animation: typingBounce 1.2s infinite ease-in-out;
          &:nth-child(2) {
            animation-delay: 0.2s;
          }
          &:nth-child(3) {
            animation-delay: 0.4s;
          }
        }
      }
    }
    @keyframes typingBounce {
      0%, 80%, 100% {
        transform: translateY(0);
        opacity: 0.45;
      }
      40% {
        transform: translateY(-4px);
        opacity: 1;
      }
    }
  }
`;
