FROM node:20-bullseye

WORKDIR /app/server-user

COPY . ./

RUN npm install
EXPOSE 1111
CMD node server.js