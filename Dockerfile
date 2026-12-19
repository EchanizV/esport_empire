FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci --fetch-retries=5 --fetch-retry-mintimeout=10000 --fetch-retry-maxtimeout=60000 --fetch-timeout=300000 && npx prisma generate
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["sh","-c","if [ \"$RENDER_EXTERNAL_HOSTNAME\" != esport-empire.onrender.com ]; then npx prisma db push || exit 1; fi; exec npm start"]
