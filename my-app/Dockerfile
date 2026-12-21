FROM node:24-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV PORT=6001

EXPOSE 6001

CMD ["npm", "run", "start", "--", "--hostname", "0.0.0.0", "--port", "6001"]
