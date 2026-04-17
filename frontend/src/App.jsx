import React from 'react'
import FormPanel from './components/FormPanel'
import ChatPanel from './components/ChatPanel'

export default function App() {
  return (
    <div style={styles.pageWrapper}>
      {/* Main Split Layout */}
      <div style={styles.mainLayout}>
        {/* Left Panel — Form */}
        <div style={styles.leftPanel}>
          <FormPanel />
        </div>

        {/* Divider */}
        <div style={styles.divider} />

        {/* Right Panel — Chat */}
        <div style={styles.rightPanel}>
          <ChatPanel />
        </div>
      </div>
    </div>
  )
}

const styles = {
  pageWrapper: {
    height: '100vh', 
    backgroundColor: '#f5f6fa',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden', 
},
  topBar: {
    backgroundColor: '#1a1a2e',
    padding: '14px 28px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  topBarLogo: {
    fontFamily: 'Inter, sans-serif',
    fontSize: '18px',
    fontWeight: '700',
    color: '#ffffff',
  },
  topBarSub: {
    fontFamily: 'Inter, sans-serif',
    fontSize: '13px',
    color: '#9ca3af',
  },
  mainLayout: {
    display: 'flex',
    flex: 1,
    padding: '24px',
    boxSizing: 'border-box',
    overflow: 'hidden', 
},
  leftPanel: {
    flex: 6,
    overflowY: 'auto',
    height: '100%',   
    borderRadius: '8px',
},
  divider: {
    width: '16px',
    flexShrink: 0,
  },
  rightPanel: {
    flex: 4,
    display: 'flex',
    flexDirection: 'column',
    borderRadius: '8px',
    overflow: 'hidden', 
    height: '100%', 
},
}