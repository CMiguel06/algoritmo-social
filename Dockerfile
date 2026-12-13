FROM python:3.13-slim
WORKDIR /laboratorio
COPY pyproject.toml LICENSE ./
COPY codigo codigo
COPY api api
COPY aplicacao aplicacao
COPY configuracoes configuracoes
RUN python -m pip install --no-cache-dir -c configuracoes/ambiente.txt ".[investigacao]"
USER 10001:10001
ENTRYPOINT ["python","-m","codigo.cli"]
CMD ["todos","aplicacao/exemplo.json"]
