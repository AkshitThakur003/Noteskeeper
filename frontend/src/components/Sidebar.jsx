import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { logout } from '../redux/slices/authSlice'
import toast from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { gsap } from 'gsap'
import { LayoutDashboard, FileText, User, LogOut } from 'lucide-react'
import { cn } from '../lib/utils'

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const sidebarRef = useRef(null)
  // Initialize isMobile based on window width (check on client side)
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 1024
    }
    return false
  })

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024)
    }
    // Set initial value
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => {
    // Close sidebar on outside click for mobile
    const handleClickOutside = (e) => {
      if (
        sidebarOpen &&
        window.innerWidth < 1024 &&
        !e.target.closest('.sidebar') &&
        !e.target.closest('button[aria-label="Open sidebar"]')
      ) {
        setSidebarOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [sidebarOpen, setSidebarOpen])

  // Close sidebar on route change for mobile
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false)
    }
  }, [location.pathname, setSidebarOpen])

  // Handle focus management when sidebar closes
  useEffect(() => {
    if (!sidebarOpen && sidebarRef.current && isMobile) {
      // Move focus away from sidebar when it closes on mobile
      // Use setTimeout to ensure this happens after aria-hidden is set
      const timeoutId = setTimeout(() => {
        const activeElement = document.activeElement
        if (sidebarRef.current && sidebarRef.current.contains(activeElement)) {
          // Move focus to the main content or navbar button
          const mainContent = document.getElementById('main-content')
          const menuButton = document.querySelector('button[aria-label="Open sidebar"]')
          if (mainContent) {
            mainContent.focus()
          } else if (menuButton) {
            menuButton.focus()
          } else {
            // Fallback: blur the active element
            if (activeElement instanceof HTMLElement) {
              activeElement.blur()
            }
          }
        }
      }, 0)
      return () => clearTimeout(timeoutId)
    }
  }, [sidebarOpen, isMobile])

  const handleLogout = async () => {
    try {
      // Add exit animation before logout
      const sidebar = document.querySelector('.sidebar')
      if (sidebar) {
        gsap.to(sidebar, {
          opacity: 0,
          x: -100,
          duration: 0.3,
          ease: 'power2.in',
        })
      }
      
      // Small delay for animation
      await new Promise(resolve => setTimeout(resolve, 300))
      
      await dispatch(logout()).unwrap()
      toast.success('Logged out successfully')
      
      // Navigate with fade out
      gsap.to(document.body, {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.in',
        onComplete: () => {
          navigate('/login')
          // Reset opacity after navigation
          setTimeout(() => {
            gsap.to(document.body, {
              opacity: 1,
              duration: 0.5,
              ease: 'power2.out',
            })
          }, 100)
        }
      })
      
      if (window.innerWidth < 1024) {
        setSidebarOpen(false)
      }
    } catch (error) {
      toast.error('Logout failed')
    }
  }

  const menuItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      action: null,
    },
    {
      name: 'Notes',
      href: '/notes',
      icon: FileText,
      action: null,
    },
    {
      name: 'Profile',
      href: '/profile',
      icon: User,
      action: null,
    },
    {
      name: 'Logout',
      href: '#',
      icon: LogOut,
      action: handleLogout,
    },
  ]

  const IconComponent = ({ Icon, isActive }) => {
    return <Icon className={cn('w-6 h-6 transition-all duration-200', isActive ? 'text-white' : 'text-gray-500 dark:text-gray-400')} />
  }

  return (
    <>
      {/* Mobile backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-gray-600 bg-opacity-75 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        ref={sidebarRef}
        initial={false}
        animate={{
          x: isMobile ? (sidebarOpen ? 0 : '-100%') : 0,
        }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 30,
        }}
        className={cn(
          'sidebar fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700',
          'lg:translate-x-0'
        )}
        id="sidebar-menu"
        role="navigation"
        aria-label="Sidebar navigation"
        aria-hidden={isMobile && !sidebarOpen}
        style={{
          pointerEvents: isMobile && !sidebarOpen ? 'none' : 'auto',
        }}
      >
        <div className="h-full px-3 py-4 overflow-y-auto">
          <nav aria-label="Main menu">
            <ul className="space-y-2" role="list">
            {menuItems.map((item, index) => {
              const isActive = item.action === null && location.pathname === item.href
              const Icon = item.icon

              if (item.action) {
                return (
                  <motion.li
                    key={item.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={item.action}
                      className={cn(
                        'flex items-center p-2.5 text-base font-normal rounded-lg transition-all duration-200 w-full text-left',
                        isActive
                          ? 'bg-primary-600 text-white dark:bg-primary-500 shadow-md'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-900/20'
                      )}
                      aria-label={item.name}
                    >
                      <IconComponent Icon={Icon} isActive={isActive} />
                      <span className="ml-3">{item.name}</span>
                    </motion.button>
                  </motion.li>
                )
              }

              return (
                <motion.li
                  key={item.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    to={item.href}
                    onClick={() => {
                      if (window.innerWidth < 1024) {
                        setSidebarOpen(false)
                      }
                    }}
                    aria-label={`Navigate to ${item.name}`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={cn(
                        'flex items-center p-2.5 text-base font-normal rounded-lg transition-all duration-200',
                        isActive
                          ? 'bg-primary-600 text-white dark:bg-primary-500 shadow-md'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-900/20'
                      )}
                    >
                      <IconComponent Icon={Icon} isActive={isActive} />
                      <span className="ml-3">{item.name}</span>
                    </motion.div>
                  </Link>
                </motion.li>
              )
            })}
          </ul>
          </nav>
        </div>
      </motion.aside>
    </>
  )
}

export default Sidebar

