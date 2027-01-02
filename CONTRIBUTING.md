# Desenvolvimento

1. Ler [roadmap](ROADMAP.md), [documentação](docs/README.md) e política pré-alfa.
2. Definir escopo e critérios de aceitação; preservar funcionalidades aprovadas.
3. Implementar mudança pequena, atualizar testes e documentação.
4. Node 22: `node tests/base-solida-runner.cjs logic`. Browser: instalar playwright-core@1.56.1, servir HTTP 8765, executar `node tests/base-solida-runner.cjs browser`.
5. Registrar resultados reais, falhas e validação visual aplicável.
6. Atualizar changelog, roadmap, versão/cache quando executável mudar.
7. Versionar, publicar, verificar versão servida e solicitar feedback.

Não declarar teste executado sem evidência. Resets experimentais permitidos se comunicados; perda acidental não. Não exigir migração v3/v4 para nova mecânica na pré-alfa.