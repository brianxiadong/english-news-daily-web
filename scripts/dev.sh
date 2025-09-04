#!/bin/bash

# Development script for English News Daily Web Application
# This script starts the development environment

set -e  # Exit on any error

echo "🚀 Starting development environment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}[DEV]${NC} $1"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install npm first."
    exit 1
fi

print_header "Setting up development environment"

# Install backend dependencies
print_status "Installing backend dependencies..."
cd backend
if [ -f "package.json" ]; then
    npm install
    print_status "Backend dependencies installed"
else
    print_error "Backend package.json not found"
    exit 1
fi
cd ..

# Install frontend dependencies
print_status "Installing frontend dependencies..."
cd frontend
if [ -f "package.json" ]; then
    npm install
    print_status "Frontend dependencies installed"
else
    print_error "Frontend package.json not found"
    exit 1
fi
cd ..

# Create development environment file if it doesn't exist
if [ ! -f ".env.development" ]; then
    print_status "Creating development environment file..."
    cat > .env.development << EOF
# Development Environment Configuration

# Application Environment
NODE_ENV=development

# Backend Configuration
PORT=3001
BACKEND_HOST=localhost

# Frontend Configuration
VITE_API_URL=http://localhost:3001
VITE_APP_TITLE=English News Daily (Dev)
VITE_APP_VERSION=1.0.0-dev

# GitHub Repository Configuration
GITHUB_REPO=brianxiadong/english-news-daily

# Cache Configuration (shorter for development)
CACHE_DURATION=60000

# Logging Configuration
LOG_LEVEL=debug
LOG_FILE=./logs/app.log

# Security Configuration
CORS_ORIGIN=http://localhost:5173,http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=1000

# Development specific
HOT_RELOAD=true
SOURCE_MAPS=true
EOF
    print_status "Development environment file created"
fi

# Copy development environment
cp .env.development .env

# Create logs directory
mkdir -p backend/logs

print_status "🎉 Development environment setup completed!"

echo ""
echo "📋 Next steps:"
echo "  1. Start backend: cd backend && npm run dev"
echo "  2. Start frontend: cd frontend && npm run dev"
echo "  3. Or use Docker: ./scripts/deploy.sh --dev"
echo ""
echo "🌐 Development URLs:"
echo "  Frontend: http://localhost:5173"
echo "  Backend: http://localhost:3001"
echo "  API Health: http://localhost:3001/api/health"
echo ""