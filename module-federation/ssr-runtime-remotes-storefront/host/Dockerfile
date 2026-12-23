# Run pnpm build from the example root before you build this image.
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY dist-server/ ./
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]
