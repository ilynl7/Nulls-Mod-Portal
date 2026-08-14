# Null's Brawl Modification Portal
#
# Generic Node.js image — works on any container host
# (Docker, Fly.io, Railway, Render, Kubernetes, ...).
#
# Build:   docker build -t nulls-brawl-portal .
# Run:     docker run -p 3000:3000 nulls-brawl-portal
#
# The container reads PORT from the environment; the default here only
# applies when the host does not inject one.

FROM node:20-alpine

WORKDIR /app

# Install production dependencies first (better layer caching).
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Application code + the prebuilt frontend (committed in dist/).
COPY server.js ./
COPY routes ./routes
COPY dist ./dist

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "server.js"]
