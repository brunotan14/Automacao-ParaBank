# A versão da imagem deve ser a mesma do @playwright/test: ela traz os navegadores daquela versão.
FROM mcr.microsoft.com/playwright:v1.66.1-noble

WORKDIR /suite
RUN chown pwuser:pwuser /suite
USER pwuser

COPY --chown=pwuser:pwuser package.json package-lock.json ./
RUN npm ci

COPY --chown=pwuser:pwuser . .

CMD ["sh", "-c", "npm run verificar && npm run test:terminal"]
