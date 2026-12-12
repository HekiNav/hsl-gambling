FROM node:24-alpine

WORKDIR /

COPY package*.json ./
COPY pnpm-*.json ./

COPY --from=ghcr.io/pnpm/pnpm:12-alpine /opt/pnpm /opt/pnpm
RUN for bin in pnpm pn pnpx pnx; do ln -s "/opt/pnpm/$bin" "/usr/local/bin/$bin"; done

RUN pnpm install --dangerously-allow-all-builds

COPY . .

RUN pnpm run build

EXPOSE ${API_PORT}

CMD ["pnpm", "start"]