import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, Pin, Archive, TrendingUp } from 'lucide-react'
import axios from '@/utils/axios'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth)
  const [notesStats, setNotesStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(true)

  // Fetch notes statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setStatsLoading(true)
        const response = await axios.get('/api/notes/stats')
        setNotesStats(response.data.data)
      } catch (error) {
        console.error('Failed to fetch notes stats:', error)
      } finally {
        setStatsLoading(false)
      }
    }
    fetchStats()
  }, [])

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Dashboard
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Welcome Back
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Hello, {user?.name}!
          </p>
        </div>
        
        {/* Notes Stats Cards */}
        {statsLoading ? (
          <>
            <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 animate-pulse">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
            </div>
            <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 animate-pulse">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
            </div>
          </>
        ) : notesStats ? (
          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Total Notes
                </h2>
                <FileText className="w-8 h-8 text-primary-500" />
              </div>
              <p className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent">
                {notesStats.total}
              </p>
              <Link
                to="/notes"
                className="text-sm text-primary-600 dark:text-primary-400 mt-2 inline-block flex items-center gap-1"
              >
                View all notes →
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Pinned Notes
                </h2>
                <Pin className="w-8 h-8 text-accent-500 fill-accent-500" />
              </div>
              <p className="text-3xl font-bold text-accent-600 dark:text-accent-400">
                {notesStats.pinned}
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Archived Notes
                </h2>
                <Archive className="w-8 h-8 text-primary-500" />
              </div>
              <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                {notesStats.archived}
              </p>
            </motion.div>
          </>
        ) : null}
      </div>

      {/* Notes by Tags Chart */}
      {notesStats && notesStats.tags && notesStats.tags.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6 mb-6 border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-6 h-6 text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Notes by Tags
            </h2>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={notesStats.tags}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="tag"
                angle={-45}
                textAnchor="end"
                height={100}
                tick={{ fill: '#6B7280' }}
              />
              <YAxis tick={{ fill: '#6B7280' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Bar dataKey="count" fill="#f97316" name="Number of Notes" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  )
}

export default Dashboard

