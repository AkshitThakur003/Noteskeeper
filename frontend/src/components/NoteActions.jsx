import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Share2, FileText, Download, MoreVertical } from 'lucide-react'
import axios from '@/utils/axios'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

const NoteActions = ({ note, onUpdate }) => {
  const [showShareModal, setShowShareModal] = useState(false)
  const [shareEmail, setShareEmail] = useState('')
  const [sharePermission, setSharePermission] = useState('read')
  const [exporting, setExporting] = useState(false)

  const handleShare = async () => {
    if (!shareEmail) {
      toast.error('Please enter an email address')
      return
    }

    try {
      // In a real app, you'd look up the user by email first
      // For now, we'll use a placeholder
      await axios.patch(`/api/notes/${note._id}/share`, {
        userIds: [], // Would be populated with actual user IDs
        permission: sharePermission,
        isPublic: false,
      })
      toast.success('Note shared successfully')
      setShowShareModal(false)
      setShareEmail('')
      if (onUpdate) onUpdate()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to share note')
    }
  }

  const handleExport = async (format) => {
    try {
      setExporting(true)
      const response = await axios.get(`/api/export/notes/${note._id}/${format}`, {
        responseType: 'blob',
      })

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${note.title || 'note'}.${format}`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)

      toast.success(`Note exported as ${format.toUpperCase()}`)
    } catch (error) {
      toast.error(`Failed to export note as ${format}`)
    } finally {
      setExporting(false)
    }
  }

  const copyShareLink = async () => {
    try {
      // Make note public and get share token
      const response = await axios.patch(`/api/notes/${note._id}/share`, {
        isPublic: true,
      })
      
      const shareUrl = `${window.location.origin}/shared/${response.data.data.shareToken}`
      await navigator.clipboard.writeText(shareUrl)
      toast.success('Share link copied to clipboard!')
    } catch (error) {
      toast.error('Failed to create share link')
    }
  }

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.1, rotate: 90 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setShowShareModal(!showShareModal)}
        className="p-2 rounded-full hover:bg-primary-100 dark:hover:bg-primary-900/20 transition-colors"
        title="More actions"
      >
        <MoreVertical className="w-5 h-5" />
      </motion.button>

      <AnimatePresence>
        {showShareModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setShowShareModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-xl z-50 p-2 border border-gray-200 dark:border-gray-700"
            >
              <motion.button
                whileHover={{ x: 5, backgroundColor: 'rgba(249, 115, 22, 0.1)' }}
                onClick={copyShareLink}
                className="w-full text-left px-4 py-2 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded flex items-center gap-2 transition-colors"
              >
                <Share2 className="w-5 h-5 text-primary-600" />
                Copy Share Link
              </motion.button>
              <motion.button
                whileHover={{ x: 5, backgroundColor: 'rgba(249, 115, 22, 0.1)' }}
                onClick={() => handleExport('pdf')}
                disabled={exporting}
                className="w-full text-left px-4 py-2 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <Download className="w-5 h-5 text-primary-600" />
                Export as PDF
              </motion.button>
              <motion.button
                whileHover={{ x: 5, backgroundColor: 'rgba(249, 115, 22, 0.1)' }}
                onClick={() => handleExport('markdown')}
                disabled={exporting}
                className="w-full text-left px-4 py-2 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <FileText className="w-5 h-5 text-primary-600" />
                Export as Markdown
              </motion.button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export default NoteActions

