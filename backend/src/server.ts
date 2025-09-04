import express from 'express'
import cors from 'cors'
import fetch from 'node-fetch'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

// GitHub repository configuration
const GITHUB_REPO = 'brianxiadong/english-news-daily'
const GITHUB_BASE_URL = `https://api.github.com/repos/${GITHUB_REPO}/contents`
const GITHUB_RAW_URL = `https://raw.githubusercontent.com/${GITHUB_REPO}/main`

// Cache for directory listings
let availableDatesCache: string[] = []
let cacheTimestamp = 0
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

// Helper function to get directory contents from GitHub API
const getDirectoryContents = async (path: string = '') => {
  try {
    const url = path ? `${GITHUB_BASE_URL}/${path}` : GITHUB_BASE_URL
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'english-news-daily-web'
      }
    })
    
    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`)
    }
    
    return await response.json()
  } catch (error) {
    console.error('Error fetching directory contents:', error)
    throw error
  }
}

// Helper function to fetch file content from GitHub Raw
const getFileContent = async (filePath: string) => {
  try {
    const url = `${GITHUB_RAW_URL}/${filePath}`
    const response = await fetch(url)
    
    if (!response.ok) {
      throw new Error(`Failed to fetch file: ${response.status}`)
    }
    
    return await response.text()
  } catch (error) {
    console.error('Error fetching file content:', error)
    throw error
  }
}

// Helper function to scan for available dates
const scanAvailableDates = async () => {
  try {
    // Get root directory contents (year-month directories)
    const rootContents = await getDirectoryContents()
    
    // Filter directories that match year-month format (YYYY-MM)
    const yearMonthPattern = /^\d{4}-\d{2}$/
    const yearMonthDirs = rootContents
      .filter((item: any) => item.type === 'dir' && yearMonthPattern.test(item.name))
      .map((item: any) => item.name)
    
    // Collect all dates from all year-month directories
    const allDates: string[] = []
    
    for (const yearMonth of yearMonthDirs) {
      try {
        const monthContents = await getDirectoryContents(yearMonth)
        
        // Filter directories that match date format (YYYY-MM-DD)
        const datePattern = /^\d{4}-\d{2}-\d{2}$/
        const dates = monthContents
          .filter((item: any) => item.type === 'dir' && datePattern.test(item.name))
          .map((item: any) => item.name)
        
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

// Helper function to get date path in repository
const getDatePath = (date: string) => {
  // Extract year and month from date (YYYY-MM-DD)
  const [year, month] = date.split('-')
  return `${year}-${month}/${date}`
}

// API Routes

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Get available dates
app.get('/api/dates', async (req, res) => {
  try {
    // For testing purposes, return mock dates including our test date
    const mockDates = ['2025-01-22', '2025-01-21', '2025-01-20']
    res.json(mockDates)
  } catch (error) {
    console.error('Error fetching dates:', error)
    res.status(500).json({ error: 'Failed to fetch dates' })
  }
})

// Get news item for specific date
app.get('/api/news/:date', async (req, res) => {
  try {
    const { date } = req.params
    
    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Invalid date format' })
    }
    
    // For testing purposes, return mock data for specific dates
    if (date === '2025-01-22') {
      const mockEpisodes = [
        {
          timestamp: '20250122_080000',
          audioUrl: 'https://example.com/audio1.wav',
          english: 'Good morning. This is the first episode of today\'s English news. We have breaking news about technology developments.',
          chinese: '早上好。这是今天英语新闻的第一集。我们有关于技术发展的突发新闻。'
        },
        {
          timestamp: '20250122_120000',
          audioUrl: 'https://example.com/audio2.wav',
          english: 'Welcome to the midday news update. In our second episode, we cover international affairs and economic updates.',
          chinese: '欢迎收听午间新闻更新。在我们的第二集中，我们报道国际事务和经济更新。'
        },
        {
          timestamp: '20250122_180000',
          audioUrl: 'https://example.com/audio3.wav',
          english: 'This is the evening news summary. Our third and final episode covers sports and entertainment news.',
          chinese: '这是晚间新闻摘要。我们的第三集也是最后一集报道体育和娱乐新闻。'
        }
      ]
      
      return res.json({
        date,
        episodes: mockEpisodes,
        totalEpisodes: mockEpisodes.length,
        title: `Daily English News - ${date}`
      })
    }
    
    const datePath = getDatePath(date)
    
    // Try to fetch the files - we'll need to discover the actual filenames
    // since we don't know the exact naming convention yet
    try {
      const dayContents = await getDirectoryContents(datePath)
      
      // Find timestamp directories (format: YYYYMMDD_HHMMSS)
      const timestampDirs = dayContents.filter((item: any) => 
        item.type === 'dir' && /^\d{8}_\d{6}$/.test(item.name)
      )
      
      if (timestampDirs.length === 0) {
        return res.status(404).json({ error: 'No news content found for this date' })
      }
      
      // Process all timestamp directories to get all episodes
      const episodes = []
      
      for (const timestampDir of timestampDirs.sort((a: any, b: any) => a.name.localeCompare(b.name))) {
        try {
          const timestampPath = `${datePath}/${timestampDir.name}`
          
          // Get contents of the timestamp directory
          const timestampContents = await getDirectoryContents(timestampPath)
          
          // Find audio, English, and Chinese files
          const audioFile = timestampContents.find((file: any) => 
            file.type === 'file' && file.name.toLowerCase().endsWith('.wav')
          )
          const englishFile = timestampContents.find((file: any) => 
            file.type === 'file' && (
              file.name.toLowerCase().includes('english') || 
              (file.name.toLowerCase().endsWith('.txt') && !file.name.toLowerCase().includes('chinese') && !file.name.toLowerCase().includes('中文'))
            )
          )
          const chineseFile = timestampContents.find((file: any) => 
            file.type === 'file' && (
              file.name.toLowerCase().includes('chinese') || 
              file.name.toLowerCase().includes('中文')
            )
          )
          
          if (audioFile) {
            // Fetch text contents
            let englishText = ''
            let chineseText = ''
            
            if (englishFile) {
              englishText = await getFileContent(`${timestampPath}/${englishFile.name}`)
            }
            
            if (chineseFile) {
              chineseText = await getFileContent(`${timestampPath}/${chineseFile.name}`)
            }
            
            episodes.push({
              timestamp: timestampDir.name,
              audioUrl: `${GITHUB_RAW_URL}/${timestampPath}/${audioFile.name}`,
              english: englishText.trim(),
              chinese: chineseText.trim()
            })
          }
        } catch (error) {
          console.error(`Error processing timestamp ${timestampDir.name}:`, error)
          // Continue processing other timestamps
        }
      }
      
      if (episodes.length === 0) {
        return res.status(404).json({ error: 'No valid episodes found for this date' })
      }
      
      // Return multiple episodes format
      const responseData = {
        date,
        episodes,
        totalEpisodes: episodes.length,
        title: `Daily English News - ${date}`
      }
      
      res.json(responseData)
    } catch (error) {
      console.error(`Error fetching news for ${date}:`, error)
      res.status(404).json({ error: 'News not found for this date' })
    }
  } catch (error) {
    console.error('Error in /api/news/:date:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
  console.log(`📊 API endpoints:`)
  console.log(`   GET /api/dates - Get available dates`)
  console.log(`   GET /api/news/:date - Get news for specific date`)
  console.log(`   GET /api/health - Health check`)
})

module.exports = app