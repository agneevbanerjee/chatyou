import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { BiSearch } from "react-icons/bi";
import Logo from "../assets/logo.svg";
import Logout from "./Logout";

export default function Contacts({
  contacts,
  changeChat,
  onlineUsers = [],
  selectedChatId,
}) {
  const [currentUserName, setCurrentUserName] = useState(undefined);
  const [currentUserImage, setCurrentUserImage] = useState(undefined);
  const [searchTerm, setSearchTerm] = useState("");
  useEffect(() => {
    const loadUser = async () => {
      const data = await JSON.parse(
        localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY)
      );
      if (data) {
        setCurrentUserName(data.username);
        setCurrentUserImage(data.avatarImage);
      }
    };
    loadUser();
  }, []);
  const changeCurrentChat = (contact) => {
    changeChat(contact);
  };

  const filteredContacts = contacts.filter((contact) =>
    contact.username.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  return (
    <>
      {currentUserImage && (
        <Container>
          <div className="brand">
            <img src={Logo} alt="logo" />
            <h3>ChatYou</h3>
          </div>
          <div className="search-box">
            <BiSearch />
            <input
              type="text"
              placeholder="Search contacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="contacts">
            {filteredContacts.length === 0 ? (
              <p className="empty-state">
                {contacts.length === 0
                  ? "No contacts available yet."
                  : "No matching contacts."}
              </p>
            ) : (
              filteredContacts.map((contact) => {
                const isOnline = onlineUsers.includes(contact._id);
                return (
                  <div
                    key={contact._id}
                    className={`contact ${
                      contact._id === selectedChatId ? "selected" : ""
                    }`}
                    onClick={() => changeCurrentChat(contact)}
                  >
                    <div className="avatar">
                      <img
                        src={`data:image/svg+xml;base64,${contact.avatarImage}`}
                        alt=""
                      />
                      {isOnline && <span className="online-dot" title="Online" />}
                    </div>
                    <div className="username">
                      <h3>{contact.username}</h3>
                      <span className="status-text">
                        {isOnline ? "Online" : "Offline"}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <div className="current-user">
            <div className="user-info">
              <div className="avatar">
                <img
                  src={`data:image/svg+xml;base64,${currentUserImage}`}
                  alt="avatar"
                />
              </div>
              <div className="username">
                <h2>{currentUserName}</h2>
              </div>
            </div>
            <Logout showLabel />
          </div>
        </Container>
      )}
    </>
  );
}
const Container = styled.div`
  display: grid;
  grid-template-rows: 64px auto 1fr 76px;
  overflow: hidden;
  background-color: #080420;
  border-right: 1px solid #ffffff14;
  min-height: 0;
  .brand {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    justify-content: center;
    border-bottom: 1px solid #ffffff14;
    img {
      height: 2rem;
    }
    h3 {
      color: white;
      text-transform: uppercase;
      letter-spacing: 0.05rem;
    }
  }
  .search-box {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0.75rem auto 0.25rem;
    padding: 0.45rem 0.75rem;
    width: 90%;
    border-radius: 0.5rem;
    background-color: #ffffff12;
    border: 1px solid #ffffff14;
    svg {
      color: #9a86f3;
      font-size: 1.1rem;
      flex-shrink: 0;
    }
    input {
      width: 100%;
      background: transparent;
      border: none;
      color: white;
      font-size: 0.9rem;
      &:focus {
        outline: none;
      }
      &::placeholder {
        color: #8f8fb2;
      }
    }
  }
  .contacts {
    display: flex;
    flex-direction: column;
    align-items: center;
    overflow-y: auto;
    padding: 0.5rem 0 0.75rem;
    gap: 0.65rem;
    .empty-state {
      color: #8f8fb2;
      font-size: 0.9rem;
      margin-top: 1.5rem;
      text-align: center;
      padding: 0 1rem;
    }
    &::-webkit-scrollbar {
      width: 0.25rem;
      &-thumb {
        background-color: #ffffff39;
        width: 0.1rem;
        border-radius: 1rem;
      }
    }
    .contact {
      background-color: #ffffff14;
      min-height: 4.25rem;
      cursor: pointer;
      width: 90%;
      border-radius: 0.6rem;
      padding: 0.5rem 0.85rem;
      display: flex;
      gap: 0.9rem;
      align-items: center;
      transition: background-color 0.2s ease-in-out;
      &:hover {
        background-color: #ffffff24;
      }
      .avatar {
        position: relative;
        flex-shrink: 0;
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
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
        h3 {
          color: white;
          font-size: 1rem;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .status-text {
          font-size: 0.75rem;
          color: #a6a6c8;
        }
      }
    }
    .selected {
      background-color: #9a86f3;
      &:hover {
        background-color: #9a86f3;
      }
      .username .status-text {
        color: #f1eeff;
      }
    }
  }

  .current-user {
    background-color: #0d0d30;
    border-top: 1px solid #ffffff14;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 1rem;
    gap: 0.75rem;
    .user-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
    }
    .avatar {
      flex-shrink: 0;
      img {
        height: 2.85rem;
        width: 2.85rem;
        border-radius: 50%;
        object-fit: cover;
        max-inline-size: 100%;
      }
    }
    .username {
      min-width: 0;
      h2 {
        color: white;
        font-size: 1.05rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }
`;
