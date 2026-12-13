FROM node:26-alpine
RUN npm install -g @angular/cli@22
WORKDIR /app
COPY factura/package*.json ./
RUN if [ -f package.json ]; then npm install jspdf; fi
CMD ["sleep", "infinity"]
