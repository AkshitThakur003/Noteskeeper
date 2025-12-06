import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { Menu } from 'lucide-react'
import DarkModeToggle from './DarkModeToggle'

const Navbar = ({ setSidebarOpen }) => {
  const { user } = useSelector((state) => state.auth)

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 fixed w-full top-0 z-50 border-t-0"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              type="button"
              className="lg:hidden inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 transition-colors"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar menu"
              aria-expanded={false}
              aria-controls="sidebar-menu"
            >
              <span className="sr-only">Open sidebar</span>
              <Menu className="h-6 w-6" aria-hidden="true" />
            </motion.button>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="ml-4 lg:ml-0"
            >
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent">
                NoteNest
              </h1>
            </motion.div>
          </div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center space-x-4"
          >
            <DarkModeToggle />
            <span className="text-sm text-gray-700 dark:text-gray-300 hidden sm:block" aria-label={`Logged in as ${user?.name || 'user'}`}>
              {user?.name}
            </span>
          </motion.div>
        </div>
      </div>
    </motion.nav>
  )
}

export default Navbar

