#!/bin/bash

# Deploy script for English News Daily Web Application
# This script deploys the application using Docker Compose

set -e  # Exit on any error

echo "🚀 Starting deployment process..."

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
    echo -e "${BLUE}[DEPLOY]${NC} $1"
}

# Parse command line arguments
ENVIRONMENT="production"
PROFILE=""

while [[ $# -gt 0 ]]; do
    case $1 in
        --env)
            ENVIRONMENT="$2"
            shift 2
            ;;
        --dev)
            ENVIRONMENT="development"
            shift
            ;;
        --prod)
            ENVIRONMENT="production"
            PROFILE="--profile production"
            shift
            ;;
        --help)
            echo "Usage: $0 [OPTIONS]"
            echo "Options:"
            echo "  --env ENV     Set environment (development|production)"
            echo "  --dev         Use development environment"
            echo "  --prod        Use production environment with nginx"
            echo "  --help        Show this help message"
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            exit 1
            ;;
    esac
done

print_header "Deploying in $ENVIRONMENT environment"

# Check if Docker is running
if ! docker info &> /dev/null; then
    print_error "Docker is not running. Please start Docker first."
    exit 1
fi

# Stop existing containers
print_status "Stopping existing containers..."
if [ "$ENVIRONMENT" = "development" ]; then
    docker-compose -f docker-compose.dev.yml down --remove-orphans
else
    docker-compose down --remove-orphans $PROFILE
fi

# Remove unused Docker resources
print_status "Cleaning up unused Docker resources..."
docker system prune -f

# Create necessary directories
mkdir -p backend/logs
mkdir -p nginx/logs

# Copy environment file
if [ "$ENVIRONMENT" = "production" ]; then
    if [ -f ".env.production" ]; then
        cp .env.production .env
        print_status "Using production environment variables"
    else
        print_warning "Production environment file not found, using example"
        cp .env.example .env
    fi
else
    if [ -f ".env.development" ]; then
        cp .env.development .env
        print_status "Using development environment variables"
    else
        print_status "Using default development environment"
    fi
fi

# Start services
print_status "Starting services..."
if [ "$ENVIRONMENT" = "development" ]; then
    docker-compose -f docker-compose.dev.yml up -d --build
    print_status "Development environment started"
    print_status "Frontend: http://localhost:5173"
    print_status "Backend: http://localhost:3001"
else
    docker-compose up -d --build $PROFILE
    print_status "Production environment started"
    if [ "$PROFILE" = "--profile production" ]; then
        print_status "Application: http://localhost:8080 (via Nginx)"
    else
        print_status "Application: http://localhost:80"
    fi
    print_status "Backend API: http://localhost:3001"
fi

# Wait for services to be healthy
print_status "Waiting for services to be ready..."
sleep 10

# Check service health
print_status "Checking service health..."
if curl -f http://localhost:3001/api/health &> /dev/null; then
    print_status "✅ Backend service is healthy"
else
    print_warning "⚠️  Backend service health check failed"
fi

if [ "$ENVIRONMENT" = "development" ]; then
    if curl -f http://localhost:5173 &> /dev/null; then
        print_status "✅ Frontend service is healthy"
    else
        print_warning "⚠️  Frontend service health check failed"
    fi
else
    if curl -f http://localhost:80 &> /dev/null; then
        print_status "✅ Frontend service is healthy"
    else
        print_warning "⚠️  Frontend service health check failed"
    fi
fi

print_status "🎉 Deployment completed successfully!"

echo ""
echo "📋 Service Information:"
echo "  Environment: $ENVIRONMENT"
if [ "$ENVIRONMENT" = "development" ]; then
    echo "  Frontend: http://localhost:5173"
    echo "  Backend: http://localhost:3001"
else
    if [ "$PROFILE" = "--profile production" ]; then
        echo "  Application: http://localhost:8080 (Nginx)"
    else
        echo "  Application: http://localhost:80"
    fi
    echo "  Backend API: http://localhost:3001"
fi
echo ""
echo "📝 Useful commands:"
echo "  View logs: docker-compose logs -f"
echo "  Stop services: docker-compose down"
echo "  Restart services: docker-compose restart"
echo ""