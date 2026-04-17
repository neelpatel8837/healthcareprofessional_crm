import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  hcp_name: '',
  interaction_type: 'Meeting',
  date: '',
  time: '',
  attendees: '',
  topics_discussed: '',
  materials_shared: '',
  samples_distributed: '',
  sentiment: 'Neutral',
  outcomes: '',
  followup_actions: '',

  messages: [],
  isLoading: false,
  tool_used: '',
}

const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    updateFormFields: (state, action) => {
      const fields = action.payload
      Object.keys(fields).forEach((key) => {
        if (fields[key] !== null && fields[key] !== undefined && fields[key] !== '') {
          state[key] = fields[key]
        }
      })
    },

    editFormFields: (state, action) => {
      const fields = action.payload
      Object.keys(fields).forEach((key) => {
        if (fields[key] !== null && fields[key] !== undefined) {
          state[key] = fields[key]
        }
      })
    },

    addMessage: (state, action) => {
      state.messages.push(action.payload)
    },

    setLoading: (state, action) => {
      state.isLoading = action.payload
    },

    setToolUsed: (state, action) => {
      state.tool_used = action.payload
    },

    resetForm: () => initialState,
  },
})

export const {
  updateFormFields,
  editFormFields,
  addMessage,
  setLoading,
  setToolUsed,
  resetForm,
} = interactionSlice.actions

export default interactionSlice.reducer