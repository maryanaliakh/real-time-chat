FROM node:20-bullseye

WORKDIR /app/server-chat

COPY . ./

RUN npm install
EXPOSE 2222
CMD node server.js