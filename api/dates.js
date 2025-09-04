const { scanAvailableDates, getCachedDates, setCachedDates } = require('./_utils')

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
    // Check cache first
    const cachedDates = getCachedDates()
    if (cachedDates) {
      return res.json(cachedDates)
    }
    
    // Refresh cache
    const dates = await scanAvailableDates()
    setCachedDates(dates)
    
    res.json(dates)
  } catch (error) {
    console.error('Error getting available dates:', error)
    res.status(500).json({ error: 'Failed to fetch available dates' })
  }
}