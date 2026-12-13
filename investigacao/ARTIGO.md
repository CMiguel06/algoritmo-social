# Abertura, homofilia e convergência numa rede artificial

**Nota de investigação 01 · 13 de dezembro de 2026 · versão 0.1.0**

## Resumo

Investigámos como varia a dispersão final das opiniões ao mudar a confiança limitada e a homofilia num grafo sintético. Em 270 trajetórias, a maior abertura esteve associada a maior convergência média nos três níveis de homofilia. A experiência mostra uma propriedade do mecanismo implementado. Não há participantes humanos.

## Pergunta e protocolo

A hipótese exploratória é que a abertura favorece a convergência, mas o seu efeito depende da fronteira entre grupos. Inspirámo-nos no [modelo de confiança limitada](https://www.jasss.org/5/3/2.html). Usámos 96 agentes, quatro grupos, nove níveis iniciais, pequeno mundo com grau seis e atalhos de 0,18, 60 iterações e 30 sementes de 42 a 71 por célula. Medimos $1-2\sigma_x$ no fim de cada trajetória. O [caderno de simulação](SIMULACAO.md) identifica as alterações ao modelo, incluindo a associação entre grupo e opinião inicial.

|Homofilia|Abertura|Convergência média|Intervalo bootstrap de 95%|
|---:|---:|---:|---:|
|0,000|0,150|0,390|0,380 a 0,400|
|0,000|0,500|0,977|0,959 a 0,992|
|0,000|0,950|0,997|0,996 a 0,998|
|0,500|0,150|0,323|0,313 a 0,333|
|0,500|0,500|0,913|0,897 a 0,927|
|0,500|0,950|0,945|0,934 a 0,955|
|0,950|0,150|0,277|0,274 a 0,280|
|0,950|0,500|0,320|0,310 a 0,333|
|0,950|0,950|0,430|0,399 a 0,463|

Ao passar de abertura 0,15 para 0,95, a convergência média aumentou 0,607 sem homofilia e 0,153 com homofilia 0,95. A comparação é descritiva. A intervenção sobre a homofilia altera simultaneamente opiniões de partida e ligações, pelo que o mecanismo específico permanece por identificar.

## Alcance nos dez cenários

Outras 300 execuções mediram agentes alcançados, incluindo o inicial. Cada linha resulta de 30 sementes. Os cenários alteram vários parâmetros e não identificam efeitos isolados, exceto em contrastes definidos com esse fim.

|Cenário|Média|Intervalo bootstrap de 95%|
|---|---:|---:|
|Sociedade plural|89,567|80,033 a 95,967|
|Câmara de eco|53,400|44,033 a 63,000|
|Formação de consenso|94,333|93,900 a 94,767|
|Polarização extrema|46,733|39,700 a 53,233|
|Informação não verificada|93,900|93,333 a 94,433|
|Verificação factual|1,533|1,200 a 1,933|
|Comportamento automatizado|96,000|96,000 a 96,000|
|Escalada de conflitos|29,567|22,533 a 36,167|
|Efeito de manada|92,833|86,500 a 96,000|
|Rigor argumentativo coletivo|1,000|1,000 a 1,000|

O cenário de rigor coletivo não ultrapassou o agente inicial nas sementes testadas. O limiar e os pesos de transmissão bloquearam a cascata. O cenário automatizado saturou o alcance. Nenhum destes extremos permite estimar uma associação entre qualidade do discurso e popularidade. A diferença entre os cenários E e F reflete diretamente a hipótese programada de atenuação por verificação.

## Ensaio textual e sensibilidade

A discussão sintética contém doze intervenções dependentes. Os índices individuais apresentam médias apenas sobre valores definidos. Índices da discussão têm uma observação. Não há intervalos inferenciais de população para estes dados.

|Índice|N|Base|Maiúsculas|Frequências|Geométrica|
|---|---:|---:|---:|---:|---:|
|IRA|7|0,286|0,286|0,286|0,000|
|ISF|6|0,750|0,750|0,750|0,750|
|IPD|1|0,682|0,682|0,677|0,641|
|IDA|1|0,708|0,708|0,702|0,689|
|ICD|1|0,500|0,500|0,500|0,500|
|ITD|12|0,028|0,028|0,028|0,000|
|IED|1|0,061|0,061|0,061|0,000|
|ICL|12|0,719|0,719|0,719|0,551|
|ICC|1|0,186|0,186|0,202|0,178|
|IPA|1|0,242|0,242|0,247|0,204|

A média geométrica anula IRA, ITD e IED nesta amostra porque pelo menos uma componente ativa é zero em cada caso aplicável. Nenhuma das dez médias mudou ao converter os comentários para maiúsculas. Isto testa apenas uma perturbação. A associação linear entre ICL e IRA foi −0,392 nas sete intervenções elegíveis. As correlações da intensidade expressa com o número de respostas diretas e com ITD foram −0,319 e −0,194. Texto repetido, dependência entre respostas e dimensão da amostra impedem extrapolação.

## Ensaio de classificação

Comparámos deteção binária de ataques em 36 frases construídas, 18 positivas, em seis blocos equilibrados de seis itens. Cada bloco foi excluído uma vez do treino. A vetorização TF-IDF de sequências de três a cinco caracteres dentro de palavras é ajustada em cada partição. O léxico é fixo. A tarefa binária é diferente da medição ITD.

|Método|F1 positivo|Macro-F1|Matthews|Matriz VN, FP / FN, VP|ms|
|---|---:|---:|---:|---|---:|
|Léxico|0,800|0,829|0,707|18, 0 / 6, 12|38,050|
|Regressão logística|0,667|0,692|0,394|14, 4 / 7, 11|30,260|
|Bayes multinomial|0,686|0,694|0,389|13, 5 / 6, 12|23,040|
|Vetores de suporte|0,743|0,750|0,501|14, 4 / 5, 13|21,380|
|Floresta aleatória|0,710|0,745|0,520|16, 2 / 7, 11|218,690|
|Reforço de gradiente|0,743|0,750|0,501|14, 4 / 5, 13|177,180|

Os exemplos e o léxico foram construídos no mesmo projeto. As famílias linguísticas podem atravessar blocos. O resultado favorece regras que reconhecem os exemplos escolhidos. A comparação verifica a execução e não permite escolher um classificador para utilização real.

## Custo observado

Uma execução por tamanho, em Windows e Python 3.13.5, com instrumentação de alocações Python. Os valores excluem o arranque do processo e memória nativa externa ao rastreador.

|Intervenções|Tempo (ms)|Pico (bytes)|
|---:|---:|---:|
|4|17,280|36860|
|12|14,260|104275|
|30|54,140|343283|
|60|166,120|945933|
|100|439,750|2163373|

## Reprodução e extensão

Execute `python -m experiencias.reproduzir` na raiz. O [registo completo](../resultados/estudo.json) contém configurações, sementes, custos, transições e resultados por repetição. A próxima experiência deve separar o enviesamento inicial da remoção de arestas e medir efeitos emparelhados sobre novas sementes. Para a linguagem, será necessária anotação humana independente, avaliação por plataforma e controlo de duplicados semânticos.
