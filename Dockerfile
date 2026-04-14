# Stage 1 — Build React frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2 — Node.js backend serving everything
FROM node:20-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm install --omit=dev

COPY backend/ ./

# Copy React build into backend/public
COPY --from=frontend-builder /frontend/dist ./public

EXPOSE 8080
ENV PORT=8080

CMD ["node", "index.js"]
