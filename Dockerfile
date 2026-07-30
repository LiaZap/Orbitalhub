# Orbital Hub — imagem única usada por DOIS serviços no EasyPanel:
#   app    → CMD padrão (npm run start)  · Next.js web, porta 3000
#   worker → sobrescreve o comando p/ `npm run worker` (fila BullMQ)
FROM node:20-slim
WORKDIR /app

# Instala TODAS as deps (o build precisa das dev; o worker usa `tsx`).
# --legacy-peer-deps é OBRIGATÓRIO: sem ele o install quebra (peer opcional do
# better-auth → @sveltejs/kit → vite conflita com o vite do vitest).
COPY package*.json ./
RUN npm ci --legacy-peer-deps

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "run", "start"]
