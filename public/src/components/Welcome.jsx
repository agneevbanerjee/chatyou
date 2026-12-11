import React, { useState, useEffect } from "react";
import styled from "styled-components";
import Logo from "../assets/logo.svg";

export default function Welcome() {
  const [userName, setUserName] = useState("");
  useEffect(() => {
    const stored = localStorage.getItem(process.env.REACT_APP_LOCALHOST_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed && parsed.username) setUserName(parsed.username);
    }
  }, []);
  return (
    <Container>
      <div className="welcome-card">
        <img src={Logo} alt="ChatYou logo" />
        <h1>
          Welcome back, <span>{userName}</span>
        </h1>
        <p>
          Select a conversation from the sidebar or search contacts to start
          messaging.
        </p>
      </div>
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  padding: 2rem;
  .welcome-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 1rem;
    max-width: 420px;
    padding: 2.5rem 2rem;
    border-radius: 1rem;
    background-color: #ffffff08;
    border: 1px solid #ffffff14;
    img {
      height: 4.5rem;
      width: auto;
    }
    h1 {
      font-size: 1.6rem;
      font-weight: 600;
    }
    p {
      color: #a6a6c8;
      font-size: 0.98rem;
      line-height: 1.5;
    }
    span {
      color: #9a86f3;
    }
  }
`;
