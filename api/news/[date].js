const { getDirectoryContents, getFileContent, getDatePath, GITHUB_RAW_URL } = require('../_utils')

module.exports = async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.status(200).end()
    return
  }
  
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }
  
  try {
    const { date } = req.query
    
    // Validate date format
    if (!date || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Invalid date format' })
    }
    
    const datePath = getDatePath(date)
    
    try {
      const dayContents = await getDirectoryContents(datePath)
      
      // Find timestamp directories (format: YYYYMMDD_HHMMSS)
      const timestampDirs = dayContents.filter(item => 
        item.type === 'dir' && /^\d{8}_\d{6}$/.test(item.name)
      )
      
      if (timestampDirs.length === 0) {
        return res.status(404).json({ error: 'No news content found for this date' })
      }
      
      // Process all timestamp directories to get all episodes
      const episodes = []
      
      for (const timestampDir of timestampDirs.sort((a, b) => b.name.localeCompare(a.name))) {
        const timestampPath = `${datePath}/${timestampDir.name}`
        
        try {
          // Get contents of the timestamp directory
          const timestampContents = await getDirectoryContents(timestampPath)
          
          // Find audio, English, and Chinese files
          const audioFile = timestampContents.find(file => 
            file.type === 'file' && file.name.toLowerCase().endsWith('.wav')
          )
          const englishFile = timestampContents.find(file => 
            file.type === 'file' && (
              file.name.toLowerCase().includes('english') || 
              (file.name.toLowerCase().endsWith('.txt') && !file.name.toLowerCase().includes('chinese') && !file.name.toLowerCase().includes('中文'))
            )
          )
          const chineseFile = timestampContents.find(file => 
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
      
      // Return all episodes with metadata
      const newsData = {
        date,
        totalEpisodes: episodes.length,
        episodes
      }
      
      res.json(newsData)
    } catch (error) {
      console.error(`Error fetching news for ${date}:`, error)
      res.status(404).json({ error: 'News not found for this date' })
    }
  } catch (error) {
    console.error('Error in /api/news/[date]:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}