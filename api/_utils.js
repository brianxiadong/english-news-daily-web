// Using native fetch (Node.js 18+)

// GitHub repository configuration
const GITHUB_OWNER = 'brianxiadong'
const GITHUB_REPO = 'english-news-daily'
const GITHUB_API_URL = 'https://api.github.com'
const GITHUB_RAW_URL = 'https://raw.githubusercontent.com/brianxiadong/english-news-daily/main'

// Cache for available dates
let datesCache = null
let cacheTimestamp = 0
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

/**
 * Get directory contents from GitHub API
 */
async function getDirectoryContents(path) {
  const url = `${GITHUB_API_URL}/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${path}`
  
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to fetch directory contents: ${response.statusText}`)
  }
  
  return await response.json()
}

/**
 * Get file content from GitHub raw URL
 */
async function getFileContent(path) {
  const url = `${GITHUB_RAW_URL}/${path}`
  
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to fetch file content: ${response.statusText}`)
  }
  
  return await response.text()
}

/**
 * Get the path for a specific date
 */
function getDatePath(date) {
  // Extract year and month from date (YYYY-MM-DD)
  const [year, month] = date.split('-')
  return `${year}-${month}/${date}`
}

/**
 * Scan available dates from the repository
 */
async function scanAvailableDates() {
  try {
    // Get root directory contents (year-month directories)
    const rootContents = await getDirectoryContents('')
    
    // Filter directories that match year-month format (YYYY-MM)
    const yearMonthPattern = /^\d{4}-\d{2}$/
    const yearMonthDirs = rootContents
      .filter(item => item.type === 'dir' && yearMonthPattern.test(item.name))
      .map(item => item.name)
    
    // Collect all dates from all year-month directories
    const allDates = []
    
    for (const yearMonth of yearMonthDirs) {
      try {
        const monthContents = await getDirectoryContents(yearMonth)
        
        // Filter directories that match date format (YYYY-MM-DD)
        const datePattern = /^\d{4}-\d{2}-\d{2}$/
        const dates = monthContents
          .filter(item => item.type === 'dir' && datePattern.test(item.name))
          .map(item => item.name)
        
        allDates.push(...dates)
      } catch (error) {
        console.error(`Error scanning dates in ${yearMonth}:`, error)
      }
    }
    
    // Sort in descending order (newest first)
    return allDates.sort((a, b) => b.localeCompare(a))
  } catch (error) {
    console.error('Error scanning available dates:', error)
    return []
  }
}

/**
 * Get cached dates if still valid
 */
function getCachedDates() {
  const now = Date.now()
  if (datesCache && (now - cacheTimestamp) < CACHE_DURATION) {
    return datesCache
  }
  return null
}

/**
 * Set cached dates
 */
function setCachedDates(dates) {
  datesCache = dates
  cacheTimestamp = Date.now()
}

module.exports = {
  getDirectoryContents,
  getFileContent,
  getDatePath,
  scanAvailableDates,
  getCachedDates,
  setCachedDates,
  GITHUB_RAW_URL
}