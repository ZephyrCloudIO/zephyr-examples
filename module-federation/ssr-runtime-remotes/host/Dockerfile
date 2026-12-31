# Runtime image for the SSR server. Build on the host first (`pnpm build:server`):
# the bundle in dist-server/ already contains every dependency, and client assets
# are served by Zephyr, so the image only needs Node and one file.
FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY dist-server/ ./
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]
