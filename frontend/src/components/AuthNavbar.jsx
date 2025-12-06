import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import NestIcon from './NestIcon'
import DarkModeToggle from './DarkModeToggle'

const AuthNavbar = () => {
  const location = useLocation()

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md shadow-sm border-b border-gray-200 dark:border-gray-700 fixed w-full top-0 z-50 border-t-0"
    >
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center"
            >
              <NestIcon className="w-6 h-6" color="white" />
            </motion.div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent">
              NoteNest
            </span>
          </Link>
          
          <div className="flex items-center gap-4">
            <DarkModeToggle />
            {location.pathname === '/login' ? (
              <Link
                to="/signup"
                className="px-4 py-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium transition-colors"
              >
                Sign Up
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  )
}

export default AuthNavbar

