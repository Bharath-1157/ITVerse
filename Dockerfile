FROM node:24-bookworm-slim
WORKDIR /app
COPY src/ src/
COPY public/ public/
COPY curriculum/ curriculum/
COPY database/ database/
COPY networking-labs/ospf-basics/hello-sample.pcap networking-labs/ospf-basics/
RUN install -d -m 0700 -o node -g node /app/data
ENV ITVERSE_HOST=0.0.0.0 PORT=3000 ITVERSE_DB_PATH=/app/data/itverse.sqlite
USER node
EXPOSE 3000
CMD ["node", "src/server.mjs"]
