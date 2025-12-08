import { useState, useEffect, useCallback, useRef } from 'react'
import axios from '@/utils/axios'
import toast from 'react-hot-toast'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { motion, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import DOMPurify from 'dompurify'
import { 
  Pin, Archive, Trash2, X, Plus, Search, 
  FileText, Clock, Share2, Download, MoreVertical,
  ChevronLeft, ChevronRight
} from 'lucide-react'
import NoteActions from '@/components/NoteActions'
import { retry } from '@/utils/retry'
import { cn } from '@/lib/utils'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

// Skeleton Loader Component
const NoteSkeleton = () => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 animate-pulse">
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full mb-1"></div>
    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
  </div>
)

// Sortable Note Card Component
const SortableNoteCard = ({ note, onPin, onArchive, onTrash, onDelete, onEdit }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: note._id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <NoteCard
        note={note}
        onPin={onPin}
        onArchive={onArchive}
        onTrash={onTrash}
        onDelete={onDelete}
        onEdit={onEdit}
        isDragging={isDragging}
      />
    </div>
  )
}

// Note Card Component
const NoteCard = ({ note, onPin, onArchive, onTrash, onDelete, onEdit, isDragging, index = 0 }) => {
  const cardRef = useRef(null)
  const cardStyle = {
    backgroundColor: note.color === '#ffffff' ? undefined : note.color,
    borderColor: note.color === '#ffffff' ? undefined : note.color,
  }

  const textColor = note.color && note.color !== '#ffffff' 
    ? (getContrastColor(note.color) === 'white' ? 'text-white' : 'text-gray-900')
    : 'text-gray-900 dark:text-white'

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(cardRef.current, 
        { opacity: 0, y: 20, scale: 0.9 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, delay: index * 0.05, ease: 'back.out(1.7)' }
      )
    }
  }, [index])

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ scale: 1.02, y: -5 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        'rounded-lg shadow-md p-4 cursor-pointer hover:shadow-xl transition-all duration-200',
        isDragging ? 'opacity-50' : '',
        note.color === '#ffffff' ? 'bg-white dark:bg-gray-800' : ''
      )}
      style={cardStyle}
      onClick={() => onEdit(note)}
    >
      {note.pinned && (
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="flex justify-end mb-2"
        >
          <Pin className="w-4 h-4 text-accent-500 fill-accent-500" />
        </motion.div>
      )}
      <h3 className={cn('font-semibold text-lg mb-2', textColor)}>{note.title}</h3>
      <div
        className={cn('text-sm mb-3 line-clamp-3 opacity-90', textColor)}
        dangerouslySetInnerHTML={{ __html: sanitizeHTML(note.content.substring(0, 150)) }}
      />
      {note.tags && note.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {note.tags.map((tag, idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className={cn(
                'px-2 py-1 text-xs rounded-full',
                note.color === '#ffffff' || getContrastColor(note.color) === 'white'
                  ? 'bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200'
                  : 'bg-white bg-opacity-30 text-white'
              )}
            >
              {tag}
            </motion.span>
          ))}
        </div>
      )}
      <div className="flex justify-end gap-2 mt-3">
        <motion.button
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          onClick={(e) => {
            e.stopPropagation()
            onPin(note._id)
          }}
          className={cn(
            'p-2 rounded-full hover:bg-opacity-20 transition-colors',
            note.pinned ? 'text-accent-500' : textColor
          )}
          aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
          title={note.pinned ? 'Unpin' : 'Pin'}
        >
          <Pin className={cn('w-5 h-5', note.pinned && 'fill-accent-500')} aria-hidden="true" />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={(e) => {
            e.stopPropagation()
            onArchive(note._id)
          }}
          className={cn('p-2 rounded-full hover:bg-opacity-20 transition-colors', textColor)}
          aria-label={note.archived ? 'Unarchive note' : 'Archive note'}
          title={note.archived ? 'Unarchive' : 'Archive'}
        >
          <Archive className="w-5 h-5" aria-hidden="true" />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={(e) => {
            e.stopPropagation()
            onTrash(note._id)
          }}
          className={cn('p-2 rounded-full hover:bg-opacity-20 transition-colors', textColor)}
          aria-label={note.trashed ? 'Restore note' : 'Move note to trash'}
          title={note.trashed ? 'Restore' : 'Trash'}
        >
          <Trash2 className="w-5 h-5" aria-hidden="true" />
        </motion.button>
        {note.trashed && (
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              e.stopPropagation()
              onDelete(note._id)
            }}
            className="p-2 rounded-full hover:bg-opacity-20 transition-colors text-red-500"
            aria-label="Delete note permanently"
            title="Delete Permanently"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </motion.button>
        )}
        <NoteActions note={note} onUpdate={onEdit} />
      </div>
      {note.reminder && note.reminder.date && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1"
        >
          <Clock className="w-4 h-4" />
          {new Date(note.reminder.date).toLocaleString()}
        </motion.div>
      )}
    </motion.div>
  )
}

// Helper function to determine text color based on background
const getContrastColor = (hexColor) => {
  const r = parseInt(hexColor.slice(1, 3), 16)
  const g = parseInt(hexColor.slice(3, 5), 16)
  const b = parseInt(hexColor.slice(5, 7), 16)
  const brightness = (r * 299 + g * 587 + b * 114) / 1000
  return brightness > 128 ? 'black' : 'white'
}

// Sanitize HTML content to prevent XSS attacks
const sanitizeHTML = (html) => {
  if (!html) return ''
  // Allow safe HTML tags from ReactQuill but remove dangerous attributes
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 's', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'a', 'code', 'pre'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
    ALLOW_DATA_ATTR: false,
  })
}

const Notes = () => {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTags, setSelectedTags] = useState([])
  const [filter, setFilter] = useState('active') // active, archived, trashed
  const [showForm, setShowForm] = useState(false)
  const [editingNote, setEditingNote] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    color: '#ffffff',
    tags: [],
    reminder: null,
  })
  const [tagInput, setTagInput] = useState('')
  const [availableTags, setAvailableTags] = useState([])
  const [templates, setTemplates] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: 20,
  })
  const autoSaveTimeoutRef = useRef(null)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // Fetch notes with pagination
  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchQuery) params.append('search', searchQuery)
      if (selectedTags.length > 0) {
        selectedTags.forEach(tag => params.append('tags', tag))
      }
      if (filter === 'archived') params.append('archived', 'true')
      if (filter === 'trashed') params.append('trashed', 'true')
      params.append('page', pagination.page)
      params.append('limit', pagination.limit)

      const response = await retry(
        () => axios.get(`/api/notes?${params.toString()}`),
        { maxRetries: 3 }
      )
      
      setNotes(response.data.data || [])
      setPagination({
        page: response.data.page || 1,
        pages: response.data.pages || 1,
        total: response.data.total || 0,
        limit: pagination.limit,
      })
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch notes')
    } finally {
      setLoading(false)
    }
  }, [searchQuery, selectedTags, filter, pagination.page, pagination.limit])

  // Fetch available tags
  const fetchTags = useCallback(async () => {
    try {
      const response = await axios.get('/api/notes?limit=1000')
      const allNotes = response.data.data || []
      const tagsSet = new Set()
      allNotes.forEach(note => {
        note.tags?.forEach(tag => tagsSet.add(tag))
      })
      setAvailableTags(Array.from(tagsSet))
    } catch (error) {
      console.error('Failed to fetch tags:', error)
    }
  }, [])

  // Fetch templates
  const fetchTemplates = useCallback(async () => {
    try {
      const response = await axios.get('/api/notes/templates')
      setTemplates(response.data.data || [])
    } catch (error) {
      console.error('Failed to fetch templates:', error)
    }
  }, [])

  useEffect(() => {
    fetchNotes()
    fetchTags()
    fetchTemplates()
  }, [fetchNotes, fetchTags, fetchTemplates])

  // Auto-save with debounce
  const handleAutoSave = useCallback(() => {
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current)
    }

    autoSaveTimeoutRef.current = setTimeout(async () => {
      if (editingNote && (formData.title || formData.content)) {
        try {
          await axios.patch(`/api/notes/${editingNote._id}`, formData)
          // Silently save, no toast for auto-save
        } catch (error) {
          console.error('Auto-save failed:', error)
        }
      }
    }, 2000) // 2 second debounce
  }, [editingNote, formData])

  useEffect(() => {
    if (editingNote) {
      handleAutoSave()
    }
    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current)
      }
    }
  }, [formData, editingNote, handleAutoSave])

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingNote) {
        await axios.patch(`/api/notes/${editingNote._id}`, formData)
        toast.success('Note updated successfully')
      } else {
        await axios.post('/api/notes', formData)
        toast.success('Note created successfully')
      }
      setShowForm(false)
      setEditingNote(null)
      setFormData({ title: '', content: '', color: '#ffffff', tags: [] })
      fetchNotes()
      fetchTags()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save note')
    }
  }

  // Handle edit
  const handleEdit = (note) => {
    setEditingNote(note)
    setFormData({
      title: note.title,
      content: note.content,
      color: note.color,
      tags: note.tags || [],
      reminder: note.reminder || null,
    })
    setShowForm(true)
  }

  // Handle pin
  const handlePin = async (noteId) => {
    try {
      await axios.patch(`/api/notes/${noteId}/pin`)
      toast.success('Note pinned/unpinned')
      fetchNotes()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to pin note')
    }
  }

  // Handle archive
  const handleArchive = async (noteId) => {
    try {
      await axios.patch(`/api/notes/${noteId}/archive`)
      toast.success('Note archived/unarchived')
      fetchNotes()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to archive note')
    }
  }

  // Handle trash
  const handleTrash = async (noteId) => {
    try {
      await axios.patch(`/api/notes/${noteId}/trash`)
      toast.success('Note moved to trash/restored')
      fetchNotes()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to trash note')
    }
  }

  // Handle delete
  const handleDelete = async (noteId) => {
    if (!window.confirm('Are you sure you want to permanently delete this note?')) {
      return
    }
    try {
      await axios.delete(`/api/notes/${noteId}`)
      toast.success('Note deleted permanently')
      fetchNotes()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete note')
    }
  }

  // Handle tag input
  const handleTagInputKeyDown = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData({
          ...formData,
          tags: [...formData.tags, tagInput.trim()],
        })
      }
      setTagInput('')
    }
  }

  // Remove tag
  const removeTag = (tagToRemove) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove),
    })
  }

  // Handle drag end for pinned notes
  const handleDragEnd = async (event) => {
    const { active, over } = event

    if (active.id !== over.id) {
      const pinnedNotes = notes.filter(n => n.pinned)
      const oldIndex = pinnedNotes.findIndex(n => n._id === active.id)
      const newIndex = pinnedNotes.findIndex(n => n._id === over.id)

      const newOrder = arrayMove(pinnedNotes, oldIndex, newIndex)
      const noteIds = newOrder.map(n => n._id)

      try {
        await axios.patch('/api/notes/reorder', { noteIds })
        fetchNotes()
      } catch (error) {
        toast.error('Failed to reorder notes')
      }
    }
  }

  // Color options
  const colors = [
    '#ffffff', '#fef3c7', '#fde68a', '#fed7aa', '#fecaca',
    '#fbcfe8', '#e9d5ff', '#ddd6fe', '#c7d2fe', '#bfdbfe',
    '#a5f3fc', '#a7f3d0', '#d1fae5', '#fef3c7',
  ]

  // Separate pinned and unpinned notes
  const pinnedNotes = notes.filter(n => n.pinned && !n.archived && !n.trashed)
  const unpinnedNotes = notes.filter(n => !n.pinned && !n.archived && !n.trashed)
  const archivedNotes = notes.filter(n => n.archived && !n.trashed)
  const trashedNotes = notes.filter(n => n.trashed)

  const displayNotes = filter === 'archived' ? archivedNotes : filter === 'trashed' ? trashedNotes : unpinnedNotes

  const pageRef = useRef(null)

  useEffect(() => {
    if (pageRef.current) {
      gsap.fromTo(pageRef.current.children,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' }
      )
    }
  }, [])

  return (
    <motion.div 
      ref={pageRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="p-4 md:p-6 lg:p-8"
      role="main"
      aria-label="Notes management page"
    >
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4"
      >
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent">
          NoteNest
        </h1>
        <div className="flex gap-2">
          {templates.length > 0 && (
            <motion.select
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onChange={(e) => {
                if (e.target.value) {
                  const template = templates.find(t => t._id === e.target.value)
                  if (template) {
                    setFormData({
                      title: template.title,
                      content: template.content,
                      color: template.color || '#ffffff',
                      tags: template.tags || [],
                      reminder: null,
                    })
                    setShowForm(true)
                    e.target.value = ''
                  }
                }
              }}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label="Select a note template"
            >
              <option value="">Use Template</option>
              {templates.map(template => (
                <option key={template._id} value={template._id}>
                  {template.templateName || template.title}
                </option>
              ))}
            </motion.select>
          )}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setShowForm(!showForm)
              if (showForm) {
                setEditingNote(null)
                setFormData({ title: '', content: '', color: '#ffffff', tags: [], reminder: null })
              }
            }}
            className="px-4 py-2 bg-gradient-to-r from-primary-600 to-accent-500 text-white rounded-md hover:from-primary-700 hover:to-accent-600 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center gap-2"
            aria-label={showForm ? "Cancel creating new note" : "Create a new note"}
            aria-expanded={showForm}
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            {showForm ? 'Cancel' : 'New Note'}
          </motion.button>
        </div>
      </motion.div>

      {/* Search and Filters */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-6 space-y-4"
      >
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <label htmlFor="search-notes" className="sr-only">Search notes</label>
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" aria-hidden="true" />
            <input
              id="search-notes"
              type="search"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
              aria-label="Search notes by title or content"
            />
          </div>
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilter('active')}
              className={cn(
                'px-4 py-2 rounded-md transition-all duration-200',
                filter === 'active'
                  ? 'bg-gradient-to-r from-primary-600 to-accent-500 text-white shadow-md'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              )}
              aria-label="Show active notes"
              aria-pressed={filter === 'active'}
            >
              Active
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilter('archived')}
              className={cn(
                'px-4 py-2 rounded-md transition-all duration-200',
                filter === 'archived'
                  ? 'bg-gradient-to-r from-primary-600 to-accent-500 text-white shadow-md'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              )}
              aria-label="Show archived notes"
              aria-pressed={filter === 'archived'}
            >
              Archived
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilter('trashed')}
              className={cn(
                'px-4 py-2 rounded-md transition-all duration-200',
                filter === 'trashed'
                  ? 'bg-gradient-to-r from-primary-600 to-accent-500 text-white shadow-md'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              )}
              aria-label="Show trashed notes"
              aria-pressed={filter === 'trashed'}
            >
              Trash
            </motion.button>
          </div>
        </div>

        {/* Tag Filter Chips */}
        {availableTags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {availableTags.map((tag, idx) => (
              <motion.button
                key={tag}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  if (selectedTags.includes(tag)) {
                    setSelectedTags(selectedTags.filter(t => t !== tag))
                  } else {
                    setSelectedTags([...selectedTags, tag])
                  }
                }}
                className={cn(
                  'px-3 py-1 rounded-full text-sm transition-all duration-200',
                  selectedTags.includes(tag)
                    ? 'bg-gradient-to-r from-primary-600 to-accent-500 text-white shadow-md'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                )}
              >
                {tag}
              </motion.button>
            ))}
          </div>
        )}
      </motion.div>

      {/* Note Form */}
      {showForm && (
        <div className="mb-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="note-title" className="sr-only">Note title</label>
              <input
                id="note-title"
                type="text"
                placeholder="Title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
                aria-label="Note title"
              />
            </div>

            <div className="mb-4">
              <ReactQuill
                theme="snow"
                value={formData.content}
                onChange={(content) => setFormData({ ...formData, content })}
                className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Start writing..."
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Color
              </label>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Select note color">
                {colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData({ ...formData, color })}
                    className={`w-8 h-8 rounded-full border-2 ${
                      formData.color === color ? 'border-primary-600' : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`Select ${color} color`}
                    aria-pressed={formData.color === color}
                    role="radio"
                  />
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tags
              </label>
              <input
                type="text"
                placeholder="Type tag and press Enter"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagInputKeyDown}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 rounded-full text-sm flex items-center gap-2"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-200"
                        aria-label={`Remove tag ${tag}`}
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Reminder
              </label>
              <input
                type="datetime-local"
                value={formData.reminder ? new Date(formData.reminder.date).toISOString().slice(0, 16) : ''}
                onChange={(e) => {
                  if (e.target.value) {
                    setFormData({
                      ...formData,
                      reminder: {
                        date: new Date(e.target.value),
                        notified: false,
                      },
                    })
                  } else {
                    setFormData({
                      ...formData,
                      reminder: null,
                    })
                  }
                }}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  setEditingNote(null)
                  setFormData({ title: '', content: '', color: '#ffffff', tags: [] })
                }}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                className="px-4 py-2 bg-gradient-to-r from-primary-600 to-accent-500 text-white rounded-md hover:from-primary-700 hover:to-accent-600 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                {editingNote ? 'Update' : 'Create'} Note
              </motion.button>
            </div>
          </form>
        </div>
      )}

      {/* Pinned Notes Section */}
      {filter === 'active' && pinnedNotes.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Pinned Notes
          </h2>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={pinnedNotes.map(n => n._id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {pinnedNotes.map((note) => (
                  <SortableNoteCard
                    key={note._id}
                    note={note}
                    onPin={handlePin}
                    onArchive={handleArchive}
                    onTrash={handleTrash}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      )}

      {/* Regular Notes Section */}
      <div>
        {filter === 'active' && pinnedNotes.length > 0 && (
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            All Notes
          </h2>
        )}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <NoteSkeleton key={i} />
            ))}
          </div>
        ) : displayNotes.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <p>No notes found. Create your first note!</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {displayNotes.map((note, index) => (
              <NoteCard
                key={note._id}
                note={note}
                onPin={handlePin}
                onArchive={handleArchive}
                onTrash={handleTrash}
                onDelete={handleDelete}
                onEdit={handleEdit}
                index={index}
              />
            ))}
            </div>
            {/* Pagination */}
            {pagination.pages > 1 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-6 flex justify-center items-center gap-2"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                  disabled={pagination.page === 1}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </motion.button>
                <span className="px-4 py-2 text-gray-700 dark:text-gray-300">
                  Page {pagination.page} of {pagination.pages} ({pagination.total} total)
                </span>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                  disabled={pagination.page === pagination.pages}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors flex items-center gap-1"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </motion.button>
              </motion.div>
            )}
          </>
        )}
      </div>
    </motion.div>
  )
}

export default Notes

