# FRONTEND BUILD
FROM node:20-alpine AS build
WORKDIR /app

# Set Node.js memory limit for build process
ENV NODE_OPTIONS=--max-old-space-size=768
ENV GENERATE_SOURCEMAP=false
ENV INLINE_RUNTIME_CHUNK=false
ENV CI=false

COPY package*.json ./
# Use npm ci for faster, reliable, reproducible builds
RUN npm ci --only=production=false

COPY . .
# Use production build script with memory optimization
RUN npm run build:production

# NGINX SERVE
FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
