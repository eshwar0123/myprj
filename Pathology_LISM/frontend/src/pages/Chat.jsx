import React, { useState, useEffect, useRef } from "react";
import "./Chat.css";

/* ===============================
   Utility: Generate consistent color per user
================================ */
function stringToColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  let color = "#";
  for (let i = 0; i < 3; i++) {
    const value = (hash >> (i * 8)) & 0xff;
    color += value.toString(16).padStart(2, "0");
  }
  return color;
}

/* ===============================
   Chat Component
================================ */
export default function Chat({ scanId, annotationId }) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const scrollRef = useRef(null);

  /* ===============================
     User Extraction Logic (FIXED)
  ================================ */
  // 1. Set Defaults
  let userId = 1;
  let userEmail = "test@example.com";
  let userName = "Test User";

  // 2. Try to parse from localStorage
  try {
    const authString = localStorage.getItem("auth");
    if (authString) {
      const authData = JSON.parse(authString);
      
      // Use the data if it exists
      if (authData.userId) userId = authData.userId;
      if (authData.email) userEmail = authData.email;
      
      // Construct name safely
      const first = authData.firstName || authData.FirstName || "";
      const last = authData.lastName || authData.LastName || "";
      if (first || last) {
        userName = `${first} ${last}`.trim();
      }
    }
  } catch (error) {
    console.error("Error parsing auth data:", error);
  }
  
  // Generate a color for the current user
  const userColor = stringToColor(userEmail);

  /* ===============================
     Fetch comments
  ================================ */
  useEffect(() => {
    if (scanId) {
      fetchComments();
    }
  }, [scanId, annotationId]); // Re-fetch when scan or annotation changes

  const fetchComments = async () => {
    setFetchLoading(true);
    try {
      // 1. Base URL is always the unified endpoint
      let url = `http://127.0.0.1:8000/scans/${scanId}/comments`;
      
      // 2. If an annotation is selected, append the ID as a query parameter
      if (annotationId?.id) {
        url += `?annotation_id=${annotationId.id}`;
      }

      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      
      // 3. New Backend returns format: { success: true, comments: [...] }
      setMessages(data.comments || []); 

    } catch (err) {
      console.error("Error fetching comments:", err);
      setMessages([]);
    } finally {
      setFetchLoading(false);
    }
  };

  /* ===============================
     Auto-scroll to bottom
  ================================ */
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  /* ===============================
     Post new comment
  ================================ */
  const handleSendMessage = async () => {
    if (!inputValue.trim() || loading) return;

    setLoading(true);

    try {
      // 1. Construct Payload matching 'CommentCreate' backend model
      const payload = {
        text: inputValue,
        user_id: userId,
        // Send annotation_id if it exists, otherwise null (for general comments)
        annotation_id: annotationId?.id || null, 
      };

      console.log("Sending payload:", payload);

      // 2. Post to the unified endpoint
      const res = await fetch(`http://127.0.0.1:8000/scans/${scanId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Failed to post comment");
      }

      const newComment = await res.json();
      
      // 3. Update UI immediately
      setMessages([...messages, newComment]);
      setInputValue("");
      
    } catch (err) {
      console.error("Error posting comment:", err);
      alert(err.message || "Failed to post comment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="chat-panel">
      {/* Header */}
      <div className="chat-header">
        <h3 className="chat-title">💬 Comments</h3>
        <div className="chat-metadata">
          <span className="scan-label">Scan #{scanId}</span>
          {annotationId?.id && (
            <span className="annotation-badge">
              📌 Annotation
            </span>
          )}
        </div>
      </div>

      {/* Messages List */}
      <div className="chat-messages" ref={scrollRef}>
        {fetchLoading ? (
          <div className="chat-loading">
            <div className="chat-spinner"></div>
            <span>Loading comments...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="chat-empty">
            <div className="chat-empty-icon">💭</div>
            <div className="chat-empty-text">
              {annotationId?.id
                ? "No comments on this annotation yet"
                : "No comments yet. Start the conversation!"}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.user_id === userId;
            
            // Helper logic to get display name and color safely
            const displayName = msg.user_name || msg.user_email?.split("@")[0] || `User ${msg.user_id}`;
            const msgColor = stringToColor(msg.user_email || displayName || String(msg.user_id));

            return (
              <div
                key={msg.id}
                className={`message-container ${isOwn ? 'message-container-own' : 'message-container-other'}`}
              >
                <div
                  className={`message-bubble ${!isOwn ? 'message-bubble-other' : ''}`}
                  style={{
                    background: isOwn ? userColor : undefined,
                    borderBottomRightRadius: isOwn ? '4px' : undefined,
                    borderBottomLeftRadius: isOwn ? '12px' : undefined,
                  }}
                >
                  <div className="message-info">
                    <span
                      className="message-username"
                      style={{
                        color: isOwn ? "#fff" : msgColor,
                      }}
                    >
                      {isOwn ? "You" : displayName}
                    </span>
                    <span className="message-time">
                      {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      }) : ""}
                    </span>
                  </div>
                  <div className="message-text">{msg.text}</div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input Area */}
      <div className="chat-input-area">
        <input
          type="text"
          className="chat-input"
          // DYNAMIC PLACEHOLDER: Shows context to the user
          placeholder={
            annotationId?.id
              ? "Comment on this annotation..."
              : "Add a general comment to this scan..."
          }
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={loading} // Always enabled unless submitting
        />
        <button
          className="chat-send-button"
          onClick={handleSendMessage}
          disabled={loading || !inputValue.trim()}
          style={{
            backgroundColor: userColor,
            opacity: loading || !inputValue.trim() ? 0.5 : 1,
          }}
        >
          {loading ? "..." : "Send"}
        </button>
      </div>
    </div>
  );
}