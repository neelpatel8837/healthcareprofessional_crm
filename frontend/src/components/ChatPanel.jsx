import React, { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import {
  addMessage,
  setLoading,
  setToolUsed,
  updateFormFields,
  editFormFields,
} from '../store/interactionSlice'

const API_URL = 'http://127.0.0.1:8000'

export default function ChatPanel() {
  const dispatch = useDispatch()
  const { messages, isLoading } = useSelector((state) => state.interaction)
  const [input, setInput] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = input.trim()
    setInput('')

    dispatch(addMessage({ role: 'user', content: userMessage }))
    dispatch(setLoading(true))

    try {
      const response = await axios.post(`${API_URL}/chat`, {
        message: userMessage,
      })

      const { reply, updated_fields, tool_used } = response.data

      dispatch(addMessage({ role: 'assistant', content: reply, tool_used }))

      if (tool_used === 'log_interaction') {
        dispatch(updateFormFields(updated_fields))
      } else if (tool_used === 'edit_interaction') {
        dispatch(editFormFields(updated_fields))
      } else if (tool_used === 'schedule_followup') {
        dispatch(editFormFields(updated_fields))
      }

      dispatch(setToolUsed(tool_used))
    } catch (error) {
      dispatch(
        addMessage({
          role: 'assistant',
          content: '❌ Something went wrong. Please try again.',
          tool_used: '',
        })
      )
    } finally {
      dispatch(setLoading(false))
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const getToolBadgeColor = (tool) => {
    const colors = {
      log_interaction: '#22c55e',
      edit_interaction: '#f59e0b',
      get_hcp_profile: '#3b82f6',
      schedule_followup: '#8b5cf6',
      summarize_history: '#ec4899',
    }
    return colors[tool] || '#6b7280'
  }

  const getToolLabel = (tool) => {
    const labels = {
      log_interaction: '📝 Log Interaction',
      edit_interaction: '✏️ Edit Interaction',
      get_hcp_profile: '👤 HCP Profile',
      schedule_followup: '📅 Schedule Follow-up',
      summarize_history: '📋 Summarize History',
    }
    return labels[tool] || tool
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <span style={styles.headerIcon}>🤖</span>
        <div>
          <div style={styles.headerTitle}>AI Assistant</div>
          <div style={styles.headerSub}>Log Interaction details here via chat</div>
        </div>
      </div>

      {/* Messages Area */}
      <div style={styles.messagesArea}>
        {/* Welcome message */}
        {messages.length === 0 && (
          <div style={styles.welcomeBox}>
            <p style={styles.welcomeText}>
              Log interaction details here (e.g., "Met Dr. Smith, discussed
              Prodo-X efficiency, positive sentiment, shared brochure") or ask
              for help.
            </p>
          </div>
        )}

        {/* Chat messages */}
        {messages.map((msg, index) => (
          <div key={index}>
            {/* Tool badge */}
            {msg.role === 'assistant' && msg.tool_used && (
              <div style={styles.toolBadgeWrapper}>
                <span
                  style={{
                    ...styles.toolBadge,
                    backgroundColor: getToolBadgeColor(msg.tool_used),
                  }}
                >
                  {getToolLabel(msg.tool_used)}
                </span>
              </div>
            )}

            {/* Message bubble */}
            <div
              style={{
                ...styles.messageBubble,
                ...(msg.role === 'user'
                  ? styles.userBubble
                  : styles.assistantBubble),
              }}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {/* Loading indicator */}
        {isLoading && (
          <div style={styles.loadingWrapper}>
            <div style={styles.loadingDots}>
              <span style={styles.dot} />
              <span style={styles.dot} />
              <span style={styles.dot} />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div style={styles.inputArea}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe Interaction..."
          style={styles.textarea}
          rows={2}
          disabled={isLoading}
        />
        <button
          onClick={sendMessage}
          disabled={isLoading || !input.trim()}
          style={{
            ...styles.sendButton,
            opacity: isLoading || !input.trim() ? 0.6 : 1,
          }}
        >
          <span style={styles.sendButtonText}>A{'\n'}Log</span>
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '16px 20px',
    borderBottom: '1px solid #f0f0f0',
    backgroundColor: '#fafafa',
  },
  headerIcon: {
    fontSize: '24px',
  },
  headerTitle: {
    fontFamily: 'Inter, sans-serif',
    fontWeight: '600',
    fontSize: '15px',
    color: '#1a1a2e',
  },
  headerSub: {
    fontFamily: 'Inter, sans-serif',
    fontSize: '12px',
    color: '#9ca3af',
    marginTop: '2px',
  },
  messagesArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  welcomeBox: {
    backgroundColor: '#eff6ff',
    borderRadius: '10px',
    padding: '14px 16px',
  },
  welcomeText: {
    fontFamily: 'Inter, sans-serif',
    fontSize: '13px',
    color: '#374151',
    lineHeight: '1.6',
  },
  toolBadgeWrapper: {
    display: 'flex',
    marginBottom: '4px',
  },
  toolBadge: {
    fontSize: '11px',
    fontFamily: 'Inter, sans-serif',
    color: '#fff',
    padding: '2px 8px',
    borderRadius: '20px',
    fontWeight: '500',
  },
  messageBubble: {
    padding: '12px 14px',
    borderRadius: '10px',
    fontFamily: 'Inter, sans-serif',
    fontSize: '13px',
    lineHeight: '1.6',
    maxWidth: '100%',
    whiteSpace: 'pre-wrap',
  },
  userBubble: {
    backgroundColor: '#eff6ff',
    borderLeft: '3px solid #3b82f6',
    color: '#1e3a5f',
  },
  assistantBubble: {
    backgroundColor: '#f0fdf4',
    borderLeft: '3px solid #22c55e',
    color: '#14532d',
  },
  loadingWrapper: {
    display: 'flex',
    justifyContent: 'flex-start',
    padding: '8px 0',
  },
  loadingDots: {
    display: 'flex',
    gap: '4px',
    alignItems: 'center',
  },
  dot: {
    width: '8px',
    height: '8px',
    backgroundColor: '#3b82f6',
    borderRadius: '50%',
    animation: 'bounce 1s infinite',
  },
  inputArea: {
    display: 'flex',
    gap: '10px',
    padding: '12px 16px',
    borderTop: '1px solid #f0f0f0',
    alignItems: 'flex-end',
  },
  textarea: {
    flex: 1,
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    fontFamily: 'Inter, sans-serif',
    fontSize: '13px',
    resize: 'none',
    outline: 'none',
    color: '#374151',
    lineHeight: '1.5',
  },
  sendButton: {
    backgroundColor: 'blue',
    color: '#fff',
    border: 'none',
    borderRadius: '20px',
    width: '60px',
    height: '48px',
    cursor: 'pointer',
    fontFamily: 'Inter, sans-serif',
    fontSize: '11px',
    fontWeight: '600',
    lineHeight: '1.3',
    textAlign: 'center',
  },
  sendButtonText: {
    display: 'block',
    whiteSpace: 'pre',
  },
}