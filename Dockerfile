FROM node:24-alpine AS base
WORKDIR /app
FROM base AS build
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm --mount=type=secret,id=ca if [ -f /run/secrets/ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca; fi; npm ci --fetch-retries=1 --no-audit --no-fund
COPY . .
RUN npm test && npm run build \
    && mkdir -p /runtime/src \
    && cp -R dist server drizzle package.json /runtime/ \
    && cp src/projects.js src/introductions.js src/lessons.js src/partPhotos.js src/features.js src/workshops.js /runtime/src/

FROM base AS runtime
ENV NODE_ENV=production LEMASE_DATA=/data
RUN mkdir /data && chown node:node /data
COPY --chown=node:node --from=build /runtime/ ./
USER node
VOLUME /data
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=4s --start-period=5s CMD ["node","-e","fetch('http://127.0.0.1:8080/healthz').then(r=>process.exit(r.ok?0:1))"]
CMD ["node","server/start.js"]
