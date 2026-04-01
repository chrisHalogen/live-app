# frontend/Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install
# Install LiveKit dependencies
RUN npm install livekit-client @livekit/components-react @livekit/components-styles

COPY . .

CMD ["npm", "run", "dev"]