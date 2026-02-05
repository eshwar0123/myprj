import React, { useState, useEffect } from "react"
import "./AnnotationLabel.css"

/* ===============================
   Utility: Generate consistent color per user
================================ */
function stringToColor(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }

  let color = "#"
  for (let i = 0; i < 3; i++) {
    const value = (hash >> (i * 8)) & 0xff
    color += value.toString(16).padStart(2, "0")
  }
  return color
}

/* ===============================
   Annotation Label Component
================================ */
export default function AnnotationLabel({
  annotation,        // selected annotation object
  onUpdate,          // callback after save
}) {
  const [label, setLabel] = useState("")
  const [loading, setLoading] = useState(false)

  // Logged-in user (store during login)
  const userColor = stringToColor("user") // Replace with actual username

  /* ===============================
     Update label when annotation changes
  ================================ */
  useEffect(() => {
    setLabel(annotation?.label || "")
  }, [annotation?.id]) // Reset label when annotation ID changes

  /* ===============================
     Save label to backend
  ================================ */
  const saveLabel = async () => {
    if (!annotation?.id) return

    setLoading(true)

    try {
      // PAYLOAD FIX:
      // 1. Matches Pydantic model "LabelUpdate" (label, color)
      // 2. We send 'null' for color if we don't want to change it, 
      //    or we send the existing annotation.color so it doesn't get lost.
      const payload = {
        label: label,
        color: annotation.color || null 
      };

      const res = await fetch(
        `http://127.0.0.1:8000/annotations/${annotation.id}/label`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      )

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Failed to update label");
      }

      // Update parent state
      onUpdate?.({
        ...annotation,
        label,
        // If the backend didn't change the color, we keep the existing one
        color: annotation.color 
      })
      
    } catch (err) {
      console.error("Error saving label:", err)
      alert("Failed to save label")
    } finally {
      setLoading(false)
    }
  }

  if (!annotation) {
    return (
      <div className="annotation-label-empty">
        Select an annotation to add a label
      </div>
    )
  }

  return (
    <div className="annotation-label-container">
      <div className="annotation-label-header">Annotation Label</div>

      <input
        type="text"
        placeholder="Enter label name"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        className="annotation-label-input"
        style={{ borderColor: userColor }}
      />

      <div className="annotation-label-preview">
        <span style={{ color: userColor }}>●</span>
        <span className="annotation-label-preview-text">
          {label || "Label preview"}
        </span>
      </div>

      <button
        onClick={saveLabel}
        disabled={loading}
        className="annotation-label-button"
        style={{
          backgroundColor: userColor,
          opacity: loading ? 0.7 : 1,
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "Saving..." : "Save Label"}
      </button>
    </div>
  )
}