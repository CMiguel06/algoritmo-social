# Estado do Algoritmo Social

**13 de dezembro de 2026 · versão 0.1.0 · implementação experimental local com cobertura parcial do caderno de encargos**

O repositório está preparado para distribuição local. Os programas, a API, a interface e as simulações executam processamento real. A validação científica externa continua em aberto. Não houve publicação remota nem recolha de dados reais.

## Instalação e execução

O [manual](README.md) inclui os passos completos. Com Python 3.13 e as dependências disponíveis, use `iniciar.cmd` no Windows ou `python -m codigo.cli servir --abrir`. A demonstração estática abre em `aplicacao/index.html`. Instalação verificada num ambiente virtual limpo com `python -m pip install -c configuracoes/ambiente.txt -e ".[investigacao]"`. O comando instalado `algoritmo-social todos aplicacao/exemplo.json` produziu o relatório completo.

## Cobertura

|Área|Estado e verificação|
|---|---|
|Doze programas|Operacionais como referências locais explicáveis. Cada identificador foi executado isoladamente pela linha de comandos e comparado com a execução integrada.|
|Infraestrutura comum|Importação TXT, CSV e JSON, normalização, pseudónimos por discussão, fontes locais, configuração, impressão digital, registo de pedidos sem corpo, saída JSON e histórico em memória.|
|Interface|Página inicial, programas selecionáveis, analisador, comparador, laboratório matemático, documentação, investigação, temas, rede, mapa de afinidades, séries, distribuição e matriz. Verificação em Chrome.|
|Métricas|IRA, ISF, ICD, ITD, ICL, IPD, ICC, IPA, IDA e IED. Domínios, abstenção, ponderação, médias e sensibilidade documentados. Sem calibração externa.|
|Simulação|Quatro dinâmicas de opinião, três de difusão e três topologias. Dez cenários, duas trajetórias comparáveis, controlos, configurações, exportação, grelha, repetições, estabilidade e intervalos.|
|Investigação|Seis referências de classificação, divisão em blocos, matrizes, custos, execução repetível e relatório. Doze fichas científicas, bibliografia e artigo em Markdown e LaTeX.|
|Distribuição|Git local, licença Apache 2.0, configuração de integração contínua, fluxo manual de Pages e Dockerfile de linha de comandos. Sem execução remota.|

## Auditoria de qualidade

- **39 testes Python aprovados**, incluindo propriedades, integração, privacidade, API, limites, contratos de adaptadores, casos linguísticos, pequenas substituições geográficas e custos. Três falhas iniciais de igualdade entre tuplos e listas JSON foram corrigidas na origem e os testes repetidos.
- **19 testes Node.js aprovados** para os dez cenários, redes desligadas, estados extremos, reprodutibilidade, conservação da soma em Deffuant, difusão, intervalos e escala até 350 agentes.
- **Um teste de percurso no Chrome aprovado**, com execução local e estática, teclado, tema, ecrã móvel, exportação, programas, comparação, sensibilidade, grelha e treino. O primeiro ensaio de ligação entre ambientes isolados falhou. O teste utiliza agora um servidor efémero no mesmo processo de ensaio.
- **59 testes aprovados, zero falhas na bateria final**, executada por grupos. Ruff, compilação TypeScript estrita e Mypy em 16 ficheiros de produção sem erros. A análise Python admite dicionários de saída heterogéneos e ignora bibliotecas sem declarações de tipos. O teste de acessibilidade é parcial, sem certificação WCAG.
- A instalação limpa passou em `pip check`. O pip-audit não encontrou vulnerabilidades conhecidas nas oito versões de execução fixadas, incluindo a dependência transitiva cloudpickle. Não se auditou a cadeia completa de ferramentas e imagens.

## Resultados observados

As [570 trajetórias](resultados/estudo.json) correspondem a nove combinações de parâmetros e dez cenários, com 30 sementes por condição. Sem homofilia, aumentar a abertura de 0,15 para 0,95 levou a convergência média de 0,390 para 0,997. Com homofilia 0,95, passou de 0,277 para 0,430. O cenário J ficou no agente inicial. O G saturou em 96. Os extremos limitam a comparação.

Na classificação binária sintética de 36 frases, F1 positivo variou entre 0,667 e 0,800. Os testes de texto e léxico partilham decisões de conceção. No ensaio de 100 comentários, a análise completa demorou 439,75 ms com rastreio de memória Python. Trata-se de uma medição isolada. Numa segunda execução em ambiente virtual limpo, os resultados de simulação, sensibilidade, correlações e as seis matrizes coincidiram. Consulte o [artigo](investigacao/ARTIGO.md) para custos, cobertura, intervalos e limites.

## Implementações parciais e ausências

- As regras em português têm cobertura limitada. Identificação de língua, estrutura, coerência, falácias, enquadramento, léxico, citações, humor e indícios temporais são aproximações. O programa de falácias identifica uma ocorrência por classe e texto. Não há demonstração formal, análise sintática profunda, reconhecimento fiável de falsas atribuições, referências culturais ou verificação independente da verdade.
- A inferência textual é lexical. A deteção agregada de automatização não devolve probabilidades calibradas. Não há modelos recorrentes, LSTM ou Transformer treinados pelo projeto. O adaptador de vetores locais é opcional, sem modelo instalado no ambiente verificado. O teste usou uma resposta controlada. Não houve geração aumentada por recuperação.
- A aquisição externa limita-se à leitura offline de respostas autorizadas de YouTube e Bluesky. Não existem conectores ativos, autorizações de recolha ou consulta automática de fontes. A importação não garante anonimização completa.
- Os grupos simulados são iniciais e fixos. A rede pode perder arestas, sem descoberta dinâmica de partições no simulador. A comparação gráfica mostra duas redes finais e as trajetórias, com intervalos disponíveis no laboratório de repetições. A transmissão usa uma narrativa por execução. Não há simulação validada de debates livres nem medição direta da verdade de argumentos. O histórico é de sessão, com persistência por exportação. Faltam execução em segundo plano e auditoria formal de acessibilidade.
- Não se compilou o artigo LaTeX. O Docker Desktop não tinha o motor Linux disponível. A imagem não foi construída. A integração contínua e a publicação Pages não foram executadas. O Git não tem URL público, pelo que a interface não contém uma ligação inventada.
- Sem corpus independente, anotação humana, ensaio interplataformas ou validação de construto. Não há alegação de originalidade científica, aplicabilidade preditiva ou conformidade jurídica. O [roteiro](ROTEIRO.md) identifica os trabalhos seguintes.

## Dependências, decisões e riscos

Python com NetworkX, scikit-learn opcional para investigação, TypeScript compilado sem dependências gráficas em execução e Node.js para lotes. Os [ficheiros de versões](configuracoes/ambiente.txt) documentam o ambiente científico. As bibliotecas principais usam licenças permissivas BSD ou MIT. As distribuições binárias podem incluir componentes adicionais com termos próprios. Não se redistribuem bibliotecas ou pesos no arquivo. Os exemplos são originais e sintéticos.

O [monólito modular](documentacao/ARQUITETURA.md) evita duplicação entre programas e o mesmo motor calcula a simulação na aplicação e nos ensaios. O servidor restringe-se à máquina local. Riscos remanescentes incluem dependência entre observações, enviesamento de vocabulário, confusão entre semelhança e concordância, exposição por excertos e saturação de recursos em configurações grandes. Rever [segurança](SEGURANCA.md) e [ética](ETICA.md) antes de qualquer utilização com dados externos.

**Conclusão.** A versão permite experimentar e reproduzir os métodos de referência. Os testes estabelecem propriedades da implementação em condições delimitadas. A adequação a investigação empírica com pessoas ou dados reais continua por demonstrar.
