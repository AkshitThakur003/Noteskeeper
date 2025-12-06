import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { gsap } from 'gsap'
import { useEffect, useRef } from 'react'
import { 
  FileText, Zap, Shield, Users, 
  ArrowRight, Check, Star, TrendingUp, Clock,
  Palette, Tag, Pin, Archive
} from 'lucide-react'
import NestIcon from '@/components/NestIcon'
import AuthNavbar from '@/components/AuthNavbar'
import { cn } from '@/lib/utils'

// Animated Notes Illustration Component
const NotesIllustration = () => {
  const note1Ref = useRef(null)
  const note2Ref = useRef(null)
  const note3Ref = useRef(null)

  useEffect(() => {
    if (note1Ref.current && note2Ref.current && note3Ref.current) {
      gsap.to(note1Ref.current, {
        y: -10,
        rotation: 2,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut',
      })
      gsap.to(note2Ref.current, {
        y: -15,
        rotation: -2,
        duration: 3.5,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut',
        delay: 0.5,
      })
      gsap.to(note3Ref.current, {
        y: -8,
        rotation: 1.5,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut',
        delay: 1,
      })
    }
  }, [])

  return (
    <div className="relative w-full h-full">
      <svg
        viewBox="0 0 400 400"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#eab308" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        
        {/* Animated background circle */}
        <circle
          cx="200"
          cy="200"
          r="150"
          fill="url(#gradient1)"
          className="animate-pulse"
        />
        
        {/* Note 1 */}
        <g ref={note1Ref} style={{ transformOrigin: '150px 160px' }}>
          <rect
            x="100"
            y="80"
            width="120"
            height="160"
            rx="8"
            fill="#fef3c7"
            stroke="#f97316"
            strokeWidth="2"
          />
          <line x1="120" y1="120" x2="200" y2="120" stroke="#f97316" strokeWidth="2" />
          <line x1="120" y1="150" x2="180" y2="150" stroke="#f97316" strokeWidth="2" />
          <line x1="120" y1="180" x2="190" y2="180" stroke="#f97316" strokeWidth="2" />
          <circle cx="180" cy="100" r="8" fill="#facc15" />
        </g>

        {/* Note 2 */}
        <g ref={note2Ref} style={{ transformOrigin: '240px 240px' }}>
          <rect
            x="180"
            y="160"
            width="120"
            height="160"
            rx="8"
            fill="#fed7aa"
            stroke="#ea580c"
            strokeWidth="2"
          />
          <line x1="200" y1="200" x2="280" y2="200" stroke="#ea580c" strokeWidth="2" />
          <line x1="200" y1="230" x2="260" y2="230" stroke="#ea580c" strokeWidth="2" />
          <line x1="200" y1="260" x2="270" y2="260" stroke="#ea580c" strokeWidth="2" />
          <rect x="260" y="180" width="20" height="20" rx="4" fill="#f97316" />
        </g>

        {/* Note 3 */}
        <g ref={note3Ref} style={{ transformOrigin: '190px 300px' }}>
          <rect
            x="140"
            y="240"
            width="100"
            height="120"
            rx="8"
            fill="#fde68a"
            stroke="#facc15"
            strokeWidth="2"
          />
          <line x1="160" y1="270" x2="220" y2="270" stroke="#facc15" strokeWidth="2" />
          <line x1="160" y1="300" x2="210" y2="300" stroke="#facc15" strokeWidth="2" />
          <polygon points="200,250 210,260 200,270 190,260" fill="#eab308" />
        </g>
      </svg>
    </div>
  )
}

const Landing = () => {
  const heroRef = useRef(null)
  const bentoRef = useRef(null)

  useEffect(() => {
    if (heroRef.current) {
      gsap.fromTo(heroRef.current.children,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out' }
      )
    }
    if (bentoRef.current) {
      gsap.fromTo(bentoRef.current.children,
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.6, stagger: 0.1, ease: 'back.out(1.7)' }
      )
    }
  }, [])

  const features = [
    {
      icon: FileText,
      title: "Rich Text Editing",
      description: "Create beautiful notes with formatting, images, and more",
      span: 2, // Large card - spans 2 columns
    },
    {
      icon: Palette,
      title: "Colorful Organization",
      description: "Organize with colors and tags that make sense to you"
    },
    {
      icon: Pin,
      title: "Pin Important Notes",
      description: "Keep your most important notes at the top"
    },
    {
      icon: Tag,
      title: "Smart Tagging",
      description: "Tag your notes for easy searching and filtering"
    },
    {
      icon: Archive,
      title: "Archive & Organize",
      description: "Keep your workspace clean with archiving"
    },
    {
      icon: Clock,
      title: "Reminders",
      description: "Never miss important deadlines with reminders",
      span: 2, // Large card - spans 2 columns
    },
    {
      icon: Users,
      title: "Share & Collaborate",
      description: "Share notes with others and work together",
      span: 2, // Large card - spans 2 columns
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description: "Your notes are encrypted and private",
      span: 2, // Large card - spans 2 columns
    }
  ]

  const benefits = [
    "Organize your thoughts effortlessly",
    "Access your notes anywhere, anytime",
    "Never lose an important idea again",
    "Work faster with smart search",
    "Collaborate with your team seamlessly"
  ]

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-primary-50 via-white to-accent-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <AuthNavbar />
      {/* Hero Section */}
      <section ref={heroRef} className="relative overflow-x-hidden pt-32 pb-32 px-4 sm:px-6 lg:px-8" aria-labelledby="hero-heading">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 90, 0],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="absolute top-20 left-20 w-72 h-72 bg-primary-300 rounded-full blur-3xl"
          />
          <motion.div
            animate={{
              scale: [1.2, 1, 1.2],
              rotate: [90, 0, 90],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{
              duration: 15,
              repeat: Infinity,
              ease: 'linear',
            }}
            className="absolute bottom-20 right-20 w-96 h-96 bg-accent-300 rounded-full blur-3xl"
          />
        </div>

        <div className="max-w-7xl mx-auto relative z-10 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center w-full">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 mb-6"
              >
                <NestIcon className="w-4 h-4" color="currentColor" />
                <span className="text-sm font-medium">Your notes, your way</span>
              </motion.div>

              <h1 id="hero-heading" className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
                <span className="bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent">
                  Keep Your Thoughts
                </span>
                <br />
                <span className="text-gray-900 dark:text-white">
                  Organized & Accessible
                </span>
              </h1>

              <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                A simple, powerful way to capture your ideas, organize your thoughts, and never lose track of what matters. Built for people who think, create, and get things done.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    to="/signup"
                    className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary-600 to-accent-500 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                    aria-label="Get started with NoteNest for free"
                  >
                    Get Started Free
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-8 py-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg font-semibold border-2 border-gray-200 dark:border-gray-700 hover:border-primary-500 transition-all duration-200"
                    aria-label="Sign in to your account"
                  >
                    Sign In
                  </Link>
                </motion.div>
              </div>

              <div className="flex items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-primary-600" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-primary-600" />
                  <span>Free forever</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative z-10 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 border border-gray-200 dark:border-gray-700">
                <NotesIllustration />
              </div>
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -bottom-4 -right-4 w-32 h-32 bg-primary-200 dark:bg-primary-800 rounded-full blur-2xl opacity-50"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900 overflow-x-hidden" aria-labelledby="features-heading">
        <div className="max-w-7xl mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 id="features-heading" className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Everything you need to
              <span className="bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent"> stay organized</span>
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Powerful features that work the way you do
            </p>
          </motion.div>

          <div ref={bentoRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon
              const span = feature.span || 1
              
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02, y: -5 }}
                  className={cn(
                    'p-6 rounded-2xl border border-gray-200 dark:border-gray-700',
                    'bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900',
                    'shadow-lg hover:shadow-xl transition-all duration-200',
                    'flex flex-col min-h-[200px]',
                    span === 2 && 'md:col-span-2'
                  )}
                >
                  <div className="p-3 rounded-lg bg-primary-100 dark:bg-primary-900/20 w-fit mb-4" aria-hidden="true">
                    <Icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-50 to-accent-50 dark:from-gray-800 dark:to-gray-900 overflow-x-hidden">
        <div className="max-w-7xl mx-auto w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                Why people choose
                <span className="bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent"> NoteNest</span>
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
                We built this because we needed it ourselves. Simple, fast, and it just works.
              </p>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <motion.div
                    key={benefit}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="p-2 rounded-full bg-primary-100 dark:bg-primary-900/20">
                      <Check className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <span className="text-lg text-gray-700 dark:text-gray-300">{benefit}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="grid grid-cols-2 gap-4">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700"
                >
                  <Zap className="w-8 h-8 text-accent-500 mb-3" />
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Lightning Fast</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Instant search and smooth performance</p>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700"
                >
                  <TrendingUp className="w-8 h-8 text-primary-500 mb-3" />
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Always Improving</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Regular updates with new features</p>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700"
                >
                  <Shield className="w-8 h-8 text-primary-500 mb-3" />
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Your Data, Safe</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">End-to-end encryption and privacy</p>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700"
                >
                  <Star className="w-8 h-8 text-accent-500 mb-3" />
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Loved by Users</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Built with real user feedback</p>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 overflow-x-hidden">
        <div className="max-w-4xl mx-auto text-center w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-r from-primary-600 to-accent-500 rounded-3xl p-12 shadow-2xl"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Ready to get started?
            </h2>
            <p className="text-xl text-white/90 mb-8">
              Join thousands of people who are already organizing their thoughts better.
            </p>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary-600 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
              >
                Create Your Account
                <ArrowRight className="w-5 h-5" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 px-4 sm:px-6 lg:px-8 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 overflow-x-hidden">
        <div className="max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            {/* Brand Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                  <NestIcon className="w-6 h-6" color="white" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent">
                  NoteNest
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Organize your thoughts, ideas, and reminders with a beautiful, modern note-taking application.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/" className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/signup" className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    Sign Up
                  </Link>
                </li>
              </ul>
            </div>

            {/* Features */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Features</h3>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>Rich Text Editing</li>
                <li>Smart Tagging</li>
                <li>Reminders</li>
                <li>Share & Collaborate</li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Support</h3>
              <ul className="space-y-2">
                <li>
                  <a href="https://github.com" className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    Documentation
                  </a>
                </li>
                <li>
                  <a href="https://github.com" className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    GitHub
                  </a>
                </li>
                <li>
                  <a href="mailto:support@notenest.app" className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    Contact Us
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-gray-200 dark:border-gray-700">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                © {new Date().getFullYear()} NoteNest. All rights reserved. Made with ❤️
              </p>
              <div className="flex gap-6 text-sm text-gray-600 dark:text-gray-400">
                <a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  Privacy Policy
                </a>
                <a href="#" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  Terms of Service
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Landing

