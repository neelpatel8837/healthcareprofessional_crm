import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { resetForm } from '../store/interactionSlice'
import axios from 'axios'

const API_URL = 'http://127.0.0.1:8000'

export default function FormPanel() {
  const dispatch = useDispatch()
  const form = useSelector((state) => state.interaction)

  const handleSave = async () => {
    try {
      await axios.post(`${API_URL}/interactions`, {
        hcp_name: form.hcp_name,
        interaction_type: form.interaction_type,
        date: form.date,
        time: form.time,
        attendees: form.attendees,
        topics_discussed: form.topics_discussed,
        materials_shared: form.materials_shared,
        samples_distributed: form.samples_distributed,
        sentiment: form.sentiment,
        outcomes: form.outcomes,
        followup_actions: form.followup_actions,
      })
      alert('✅ Interaction saved to database!')
      dispatch(resetForm())
    } catch (error) {
      alert('❌ Failed to save. Make sure backend is running.')
    }
  }

  return (
    <div style={styles.container}>
      {/* Page Title */}
      <h2 style={styles.pageTitle}>Log HCP Interaction</h2>

      {/* Section: Interaction Details */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Interaction Details</div>

        <div style={styles.row}>
          {/* HCP Name */}
          <div style={styles.fieldGroup}>
            <label style={styles.label}>HCP Name</label>
            <div style={styles.readonlyInput}>
              {form.hcp_name || (
                <span style={styles.placeholder}>Search or select HCP...</span>
              )}
            </div>
          </div>

          {/* Interaction Type */}
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Interaction Type</label>
            <div style={styles.readonlyInput}>
              {form.interaction_type || (
                <span style={styles.placeholder}>Meeting</span>
              )}
            </div>
          </div>
        </div>

        <div style={styles.row}>
          {/* Date */}
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Date</label>
            <div style={styles.readonlyInput}>
              {form.date || (
                <span style={styles.placeholder}>DD/MM/YYYY</span>
              )}
            </div>
          </div>

          {/* Time */}
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Time</label>
            <div style={styles.readonlyInput}>
              {form.time || (
                <span style={styles.placeholder}>--:-- --</span>
              )}
            </div>
          </div>
        </div>

        {/* Attendees */}
        <div style={styles.fieldGroupFull}>
          <label style={styles.label}>Attendees</label>
          <div style={styles.readonlyInput}>
            {form.attendees || (
              <span style={styles.placeholder}>Enter names or search...</span>
            )}
          </div>
        </div>
      </div>

      {/* Section: Topics Discussed */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Topics Discussed</div>
        <div style={styles.readonlyTextarea}>
          {form.topics_discussed || (
            <span style={styles.placeholder}>Enter key discussion points...</span>
          )}
        </div>
      </div>

      {/* Section: Materials Shared / Samples */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Materials Shared / Samples Distributed</div>

        <div style={styles.subLabel}>Materials Shared</div>
        <div style={styles.readonlyInput}>
          {form.materials_shared || (
            <span style={styles.placeholder}>No materials added.</span>
          )}
        </div>

        <div style={{ marginTop: '12px' }}>
          <div style={styles.subLabel}>Samples Distributed</div>
          <div style={styles.readonlyInput}>
            {form.samples_distributed || (
              <span style={styles.placeholder}>No samples added.</span>
            )}
          </div>
        </div>
      </div>

      {/* Section: Sentiment */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Observed / Inferred HCP Sentiment</div>
        <div style={styles.sentimentRow}>
          {['Positive', 'Neutral', 'Negative'].map((s) => (
            <div key={s} style={styles.sentimentOption}>
              <div
                style={{
                  ...styles.sentimentDot,
                  backgroundColor:
                    form.sentiment === s
                      ? s === 'Positive'
                        ? '#22c55e'
                      : s === 'Negative'
                        ? '#ef4444'
                        : '#f59e0b'
                        : '#e5e7eb',
                }}
              />
              <span
                style={{
                  ...styles.sentimentLabel,
                  fontWeight: form.sentiment === s ? '600' : '400',
                  color: form.sentiment === s ? '#1a1a2e' : '#9ca3af',
                }}
              >
                {s === 'Positive' ? '😊' : s === 'Neutral' ? '😐' : '😞'} {s}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Section: Outcomes */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Outcomes</div>
        <div style={styles.readonlyTextarea}>
          {form.outcomes || (
            <span style={styles.placeholder}>Key outcomes or agreements...</span>
          )}
        </div>
      </div>

      {/* Section: Follow-up Actions */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Follow-up Actions</div>
        <div style={styles.readonlyInput}>
          {form.followup_actions || (
            <span style={styles.placeholder}>No follow-up actions set.</span>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div style={styles.buttonRow}>
        <button
          onClick={() => dispatch(resetForm())}
          style={styles.resetButton}
        >
          🔄 Reset Form
        </button>
        <button
          onClick={handleSave}
          style={styles.saveButton}
        >
          💾 Save Interaction
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: {
    height: '100%',
    overflowY: 'auto',
    padding: '24px',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
  },
  pageTitle: {
    fontFamily: 'Inter, sans-serif',
    fontSize: '22px',
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: '24px',
  },
  section: {
    marginBottom: '24px',
  },
  sectionTitle: {
    fontFamily: 'Inter, sans-serif',
    fontSize: '13px',
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '12px',
  },
  subLabel: {
    fontFamily: 'Inter, sans-serif',
    fontSize: '13px',
    fontWeight: '500',
    color: '#374151',
    marginBottom: '6px',
  },
  row: {
    display: 'flex',
    gap: '16px',
    marginBottom: '16px',
  },
  fieldGroup: {
    flex: 1,
  },
  fieldGroupFull: {
    width: '100%',
  },
  label: {
    fontFamily: 'Inter, sans-serif',
    fontSize: '13px',
    fontWeight: '500',
    color: '#374151',
    display: 'block',
    marginBottom: '6px',
  },
  readonlyInput: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    backgroundColor: '#f9fafb',
    fontFamily: 'Inter, sans-serif',
    fontSize: '13px',
    color: '#1a1a2e',
    minHeight: '40px',
    display: 'flex',
    alignItems: 'center',
  },
  readonlyTextarea: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    backgroundColor: '#f9fafb',
    fontFamily: 'Inter, sans-serif',
    fontSize: '13px',
    color: '#1a1a2e',
    minHeight: '80px',
  },
  placeholder: {
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  sentimentRow: {
    display: 'flex',
    gap: '24px',
    alignItems: 'center',
  },
  sentimentOption: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  sentimentDot: {
    width: '14px',
    height: '14px',
    borderRadius: '50%',
    transition: 'background-color 0.2s',
  },
  sentimentLabel: {
    fontFamily: 'Inter, sans-serif',
    fontSize: '13px',
  },
  buttonRow: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    marginTop: '8px',
    paddingTop: '16px',
    borderTop: '1px solid #f0f0f0',
  },
  resetButton: {
    padding: '10px 20px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    backgroundColor: '#ffffff',
    fontFamily: 'Inter, sans-serif',
    fontSize: '13px',
    fontWeight: '500',
    color: '#374151',
    cursor: 'pointer',
  },
  saveButton: {
    padding: '10px 20px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#3b82f6',
    fontFamily: 'Inter, sans-serif',
    fontSize: '13px',
    fontWeight: '600',
    color: '#ffffff',
    cursor: 'pointer',
  },
}