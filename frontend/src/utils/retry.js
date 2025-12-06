/**
 * Retry utility for failed requests
 * @param {Function} fn - The async function to retry
 * @param {Object} options - Retry options
 * @param {number} options.maxRetries - Maximum number of retries (default: 3)
 * @param {number} options.delay - Initial delay in ms (default: 1000)
 * @param {Function} options.shouldRetry - Function to determine if error should be retried
 * @returns {Promise} - The result of the function
 */
export const retry = async (fn, options = {}) => {
  const {
    maxRetries = 3,
    delay = 1000,
    shouldRetry = (error) => {
      // Retry on network errors or 5xx server errors
      if (!error.response) return true // Network error
      const status = error.response.status
      return status >= 500 && status < 600
    },
  } = options

  let lastError
  let currentDelay = delay

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error

      // Don't retry if we've exhausted attempts or error shouldn't be retried
      if (attempt === maxRetries || !shouldRetry(error)) {
        throw error
      }

      // Wait before retrying with exponential backoff
      await new Promise((resolve) => setTimeout(resolve, currentDelay))
      currentDelay *= 2 // Exponential backoff
    }
  }

  throw lastError
}

