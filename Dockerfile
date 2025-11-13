# Development stage
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev dependencies)
RUN npm ci

# Copy source code
COPY . .

# Expose the application port
EXPOSE 3000

# Default command for development (can be overridden by docker-compose)
CMD ["npm", "run", "start:dev"]

