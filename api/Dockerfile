FROM node:20-slim
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.30.3 --activate
COPY package.json pnpm-workspace.yaml ./
COPY pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod
COPY . .
RUN pnpm build
ENV DATABASE_URL=./data/dev.sqlite
EXPOSE 3333
CMD ["node", "dist/src/index.js"]
