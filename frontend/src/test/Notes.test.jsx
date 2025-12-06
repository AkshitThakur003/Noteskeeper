import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import Notes from '../pages/Notes'
import authSlice from '../redux/slices/authSlice'

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      auth: authSlice,
    },
    preloadedState: {
      auth: {
        user: { _id: '1', name: 'Test User', email: 'test@example.com' },
        token: 'test-token',
        isAuthenticated: true,
        ...initialState.auth,
      },
    },
  })
}

describe('Notes Component', () => {
  it('renders notes page', () => {
    const store = createMockStore()
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Notes />
        </BrowserRouter>
      </Provider>
    )

    expect(screen.getByText('NoteNest')).toBeInTheDocument()
  })

  it('shows new note form when button is clicked', () => {
    const store = createMockStore()
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Notes />
        </BrowserRouter>
      </Provider>
    )

    const newNoteButton = screen.getByText('+ New Note')
    fireEvent.click(newNoteButton)

    expect(screen.getByPlaceholderText('Title')).toBeInTheDocument()
  })
})

