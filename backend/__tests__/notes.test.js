const request = require('supertest')
const mongoose = require('mongoose')
const app = require('../server')
const User = require('../models/User')
const Note = require('../models/Note')
const jwt = require('jsonwebtoken')

let authToken
let userId

beforeAll(async () => {
  // Create a test user and get auth token
  const user = await User.create({
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
  })
  userId = user._id
  authToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'test-secret')
})

afterAll(async () => {
  // Clean up test data
  await User.deleteMany({ email: 'test@example.com' })
  await Note.deleteMany({ createdBy: userId })
  await mongoose.connection.close()
})

describe('Notes API', () => {
  describe('POST /api/notes', () => {
    it('should create a new note', async () => {
      const response = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test Note',
          content: 'Test content',
          color: '#ffffff',
          tags: ['test'],
        })

      expect(response.status).toBe(201)
      expect(response.body.success).toBe(true)
      expect(response.body.data.title).toBe('Test Note')
    })

    it('should require authentication', async () => {
      const response = await request(app)
        .post('/api/notes')
        .send({
          title: 'Test Note',
        })

      expect(response.status).toBe(401)
    })
  })

  describe('GET /api/notes', () => {
    it('should get all user notes', async () => {
      // Create a test note
      await Note.create({
        title: 'Test Note',
        content: 'Test content',
        createdBy: userId,
      })

      const response = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(Array.isArray(response.body.data)).toBe(true)
    })

    it('should filter notes by search query', async () => {
      const response = await request(app)
        .get('/api/notes?search=Test')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
    })
  })

  describe('PATCH /api/notes/:id', () => {
    it('should update a note', async () => {
      const note = await Note.create({
        title: 'Original Title',
        content: 'Original content',
        createdBy: userId,
      })

      const response = await request(app)
        .patch(`/api/notes/${note._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Updated Title',
        })

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data.title).toBe('Updated Title')
    })
  })

  describe('DELETE /api/notes/:id', () => {
    it('should delete a note', async () => {
      const note = await Note.create({
        title: 'Note to Delete',
        content: 'Content',
        createdBy: userId,
      })

      const response = await request(app)
        .delete(`/api/notes/${note._id}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
    })
  })
})

