# Algoritmo Social

Laboratório local de investigação sobre discurso, argumentos e dinâmica de opiniões em redes artificiais. Edição experimental 0.1.0, em português de Portugal, com licença [Apache 2.0](LICENSE). Funciona sem contas, chaves de API ou subscrições.

[Estado verificado](ESTADO_PROJETO.md) · [Estudo com resultados](investigacao/ARTIGO.md) · [Fórmulas](investigacao/METRICAS.md) · [Simulação](investigacao/SIMULACAO.md) · [Ética](ETICA.md) · [Segurança](SEGURANCA.md)

## Começar

Extraia o arquivo e abra a pasta `algoritmo-social`. Para experimentar apenas os agentes, abra [aplicacao/index.html](aplicacao/index.html) no navegador. A demonstração inclui cenários, comparação de universos, métricas editáveis e simulações de Monte Carlo. O analisador, o comparador textual e o treino dos classificadores usam Python.

### Windows

Na primeira utilização, abra o PowerShell na raiz do projeto. Recomenda-se Python 3.13 de 64 bits. A instalação inicial obtém as bibliotecas gratuitas do PyPI.

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -c configuracoes/ambiente.txt -e ".[investigacao,testes]"
.\iniciar.cmd
```

Nas utilizações seguintes, faça duplo clique em `iniciar.cmd`. Se já tiver Python e NetworkX instalados no sistema, o lançador também funciona sem ambiente virtual. O navegador abre em [127.0.0.1:8765](http://127.0.0.1:8765). Mantenha a consola aberta. Para terminar, prima Ctrl+C.

### Linux e macOS

```sh
python3.13 -m venv .venv
. .venv/bin/activate
python -m pip install -c configuracoes/ambiente.txt -e '.[investigacao,testes]'
python -m codigo.cli servir --abrir
```

O núcleo requer Python 3.11 ou superior e NetworkX. Para instalar apenas o núcleo, use `python -m pip install -e .`. As versões fixadas foram verificadas em Python 3.13. Se já tiver a porta ocupada, indique `--porta 8770`. Use a instalação editável na árvore completa para consultar as fichas a partir da aplicação.

## Primeira experiência

1. Em **Analisador**, selecione **Carregar exemplo sintético** e **Analisar**. Compare as duas primeiras afirmações com o boletim em **Desinformação e Fundamentação Factual**. A primeira coincide com a fonte e a segunda introduz uma negação.
2. Em **Comparador**, introduza dois argumentos, um por linha. Consulte os pares, a cobertura e os excertos. Um traço significa dado ausente ou propriedade inaplicável.
3. Em **Métricas**, altere os pesos. Quando disponível, o laboratório lê o primeiro resultado da última análise. As alterações exploratórias não modificam a análise exportada. Use a configuração JSON para voltar a calcular com outros pesos.
4. Em **Simulador**, selecione um cenário, edite os parâmetros e aplique-os. Inicie, pause e avance passo a passo. Use as setas no grafo para selecionar um agente e os botões de zoom para ampliar. Guarde a configuração e importe-a para repetir a execução.
5. Em **Universos**, compare duas redes com a mesma semente. Em **Investigação**, execute a grelha de 25 células ou repita um cenário. Os ensaios desta sessão podem ser reproduzidos e exportados em JSON.

## Programas autónomos

Use o número indicado no lugar de `todos`. Cada ligação abre uma ficha científica com hipótese, algoritmo, experiência, resultados, limitações, protocolo de avaliação e referência.

|N.º|Programa|Saída principal|
|---:|---|---|
|1|[Análise Comportamental Digital](investigacao/programas/1.md)|Reciprocidade, frequência e transições|
|2|[Rigor Argumentativo](investigacao/programas/2.md)|IRA e segmentos argumentativos|
|3|[Falácias Lógicas](investigacao/programas/3.md)|Vinte famílias de indícios|
|4|[Desinformação e Fundamentação Factual](investigacao/programas/4.md)|ISF e documentos de referência|
|5|[Polarização Discursiva](investigacao/programas/5.md)|IPD, IDA, rede e mapa|
|6|[Sentimentos e Expressões Emocionais](investigacao/programas/6.md)|Valência e expressões coexistentes|
|7|[Contradições e Coerência Discursiva](investigacao/programas/7.md)|ICD e comparação de proposições|
|8|[Toxicidade e Agressividade Verbal](investigacao/programas/8.md)|ITD e IED|
|9|[Complexidade Linguística e Semântica](investigacao/programas/9.md)|ICL, entropia, MTLD e HD-D|
|10|[Comportamento Coletivo](investigacao/programas/10.md)|ICC e cascatas de respostas|
|11|[Deteção de Automatização](investigacao/programas/11.md)|IPA agregado|
|12|[Sarcasmo, Ironia e Linguagem Implícita](investigacao/programas/12.md)|Leituras alternativas e abstenção|

Os comandos abaixo pressupõem o ambiente ativo. No Windows, pode substituir `python` por `.\.venv\Scripts\python.exe`.

```console
python -m codigo.cli todos aplicacao/exemplo.json --saida analise.json
python -m codigo.cli 7 --texto "A praça abriu." --texto "A praça não abriu."
python -m codigo.cli 11 dados/sinteticos/ensaio.csv
python -m codigo.cli 6 dados/sinteticos/discussao.txt
python -m codigo.cli avaliar
python -m codigo.cli servir
```

A opção de saída recusa substituir ficheiros. Consulte o [contrato JSON e API local](documentacao/ARQUITETURA.md) para pesos, fontes, limites e formatos. Os [dados](dados/README.md) são artificiais. Remova informação pessoal antes de importar materiais próprios.

## Simulações e reprodução científica

O navegador já inclui o motor compilado. Para ensaios em lote, use Node.js 24. A primeira linha executa o cenário A e a segunda repete o cenário B trinta vezes. O primeiro argumento também aceita um caminho de configuração JSON.

```console
node simuladores/executar.mjs A
node simuladores/executar.mjs B 30 convergencia
python -m experiencias.reproduzir
```

O último comando grava `privado/estudo.json`. Para outra execução, forneça uma pasta nova como argumento. Compare com [resultados/estudo.json](resultados/estudo.json), descontando ambiente, tempo e memória. O [artigo em Markdown](investigacao/ARTIGO.md), o [original LaTeX](investigacao/artigo.tex) e a [bibliografia](investigacao/BIBLIOGRAFIA.md) descrevem os ensaios.

## Vetores locais opcionais

Por defeito, a análise usa TF-IDF ou frequências. Para experimentar o adaptador [Ollama](https://docs.ollama.com/api/embed), é necessário um serviço local de confiança na porta 11434 e o modelo `embeddinggemma` já instalado localmente, com licença revista pelo operador. Defina `ALGORITMO_OLLAMA=1` no processo antes de iniciar. Selecione depois a opção na interface ou use `--modelo ollama`. O código não instala modelos. Este adaptador só teve testes de contrato com resposta simulada.

## Verificação

```console
python -m pytest -q testes/teste_motor.py testes/teste_adaptadores.py
node --test testes/simulacao.mjs
ruff check codigo api experiencias testes scripts
ruff format --check codigo api experiencias testes scripts
mypy codigo api --ignore-missing-imports --follow-imports=silent
```

Para verificar também o navegador, instale o Chromium com `python -m playwright install chromium`, defina `TESTAR_INTERFACE=1` e execute `python -m pytest -q`. Para usar Chrome já instalado, defina ainda `NAVEGADOR=chrome`. Para recompilar TypeScript, execute `npx --yes --package typescript@6.0.3 tsc -p tsconfig.json`. Gere a demonstração autónoma com `python scripts/demonstracao.py demonstracao.html`.

## Distribuição

O Dockerfile destina-se à linha de comandos. Experimente `docker build -t algoritmo-social .` seguido de `docker run --rm --network none algoritmo-social 2 aplicacao/exemplo.json`. A execução em contentor está por verificar.

A configuração de GitHub Pages requer ativação de GitHub Actions como origem e execução **manual** do fluxo de publicação. Inclui apenas HTML, CSS e JavaScript. Não existe destino remoto configurado. Para contribuir, consulte [CONTRIBUIR.md](CONTRIBUIR.md). Ao citar a versão, use [CITATION.cff](CITATION.cff).
