#!/bin/bash

# Build script for English News Daily Web Application
# This script builds both frontend and backend for production

set -e  # Exit on any error

echo "🚀 Starting build process..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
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

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create logs directory if it doesn't exist
mkdir -p backend/logs

# Build backend
print_status "Building backend..."
cd backend
if [ -f "package.json" ]; then
    npm ci --only=production
    npm run build
    print_status "Backend build completed"
else
    print_error "Backend package.json not found"
    exit 1
fi
cd ..

# Build frontend
print_status "Building frontend..."
cd frontend
if [ -f "package.json" ]; then
    npm ci --only=production
    npm run build
    print_status "Frontend build completed"
else
    print_error "Frontend package.json not found"
    exit 1
fi
cd ..

# Build Docker images
print_status "Building Docker images..."
docker-compose build --no-cache

print_status "✅ Build process completed successfully!"
print_status "You can now run 'npm run deploy' to start the application."

echo ""
echo "📋 Next steps:"
echo "  1. Review the .env.production file and update any necessary values"
echo "  2. Run 'npm run deploy' to start the application"
echo "  3. Access the application at http://localhost:80"
echo ""