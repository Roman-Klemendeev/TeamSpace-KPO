FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
COPY src/backend/package.json ./src/backend/package.json
COPY src/frontend/package.json ./src/frontend/package.json
RUN npm ci
COPY . .
RUN npm run build --workspace backend

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package*.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/src/backend/package.json ./src/backend/package.json
COPY --from=build /app/src/backend/dist ./src/backend/dist
EXPOSE 4000
CMD ["node", "src/backend/dist/server.js"]
