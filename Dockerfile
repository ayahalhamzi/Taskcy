# ---- build the React client ----
FROM node:22-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
# empty = the browser calls the same origin the page was served from
ENV VITE_API_URL=
RUN npm run build

# ---- run the Express API and serve the built client ----
FROM node:22-alpine
ENV NODE_ENV=production PORT=5000 CLIENT_DIR=/app/client/dist
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/ ./
COPY --from=client-build /app/client/dist /app/client/dist
EXPOSE 5000
CMD ["node", "index.js"]
