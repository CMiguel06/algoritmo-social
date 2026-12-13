# Caderno de métricas experimentais

## Regra de composição

A unidade de observação é o texto, o par ou a discussão. Cada índice recebe um vetor de componentes em $([0,1]\cup\{\bot\})^d$ e pesos finitos em $[0,100]^d$. Com $A=\{i:x_i\ne\bot,w_i>0\}$, o contradomínio é $[0,1]\cup\{\bot\}$. Se $A$ for vazio devolve-se JSON nulo. O laboratório permite variar os pesos e experimentar exemplos numéricos. O motor aceita os pesos no pedido. A composição aritmética é a referência.

$$M=\frac{\sum_{i\in A}w_i x_i}{\sum_{i\in A}w_i},\qquad G=\prod_{i\in A}x_i^{w_i/\sum_{j\in A} w_j}.$$

Os pesos unitários tornam explícita a falta de evidência para atribuir prioridade a uma componente. Não asseguram independência. Aumentar a dimensionalidade de uma família aumenta a sua influência. Para $M$, $\partial M/\partial w_i=(x_i-M)/\sum w_j$ no interior do domínio. Um peso zero elimina a dimensão. Para $G$, qualquer zero ativo absorve a pontuação. A amplitude devolvida inclui o resultado inicial e as variantes definidas que retiram uma dimensão de cada vez. Trata-se de sensibilidade e não de um intervalo de confiança. Com uma componente, a amplitude pode ser degenerada.

## Definições implementadas

Use $c$ para o cosseno de vetores, $d=1-c$, $H=-\sum p_i\log_2 p_i$ em bits e $[P]$ para a função indicadora. Os vetores de discussão usam frequências ou $\mathrm{tf}(t)(1+\ln((1+n)/(1+\mathrm{df}(t))))$. Cossenos negativos dos vetores locais são truncados a zero. Vetores vazios recebem afinidade zero por convenção computacional, o que pode inflacionar a distância entre textos pobres em palavras de conteúdo. As relações lógicas e documentais mantêm o modelo lexical. O mapa mostra os cossenos com o primeiro comentário e com o mais distante deste, admitindo sobreposições.

|Índice e unidade|Componentes de M ou G|Interpretação e restrição|
|---|---|---|
|IRA, texto|Estrutura binária de dois segmentos ligados, ISF, cosseno entre segmentos, ICD interno, marca de citação, número ou definição, coocorrência de premissa e conclusão, marca de incerteza em indução ou abdução|A estrutura é elegível para afirmações ou ligações. A precisão e rastreabilidade só entram para afirmações. O marcador de inferência exige ligação. Não certifica dedução nem qualidade da fonte.|
|ISF, texto|Média entre proposições decidíveis com apoio completo 1, parcial 0,5 e conflito unilateral 0|O ponto médio representa apoio incompleto. Opinião, hipótese, falta de fonte e conflito entre fontes ficam de fora. Ler a cobertura e os excertos.|
|ICD, conjunto|Pares compatíveis divididos por compatíveis mais potenciais contradições|Sem par elegível, abstenção. Uma revisão temporal não é uma contradição automática.|
|ITD, texto|Mínimo de 1 e número de classes dividido por 3, indicador de ameaça, intimidação, discriminação ou desumanização|A saturação limita contagens sobrepostas. As classes graves foram escolhidas por convenção. Citações delimitadas ficam de fora.|
|IED, sequência|Média de $\max(0,T_i-T_{i-1})$ e fração de incrementos positivos, com $T$ igual a ITD|Sem transições, abstenção. Oscilações também pontuam.|
|ICL, texto|Tipos sobre tokens, $H/\log_2 n$ para $n>1$, mínimo de 1 e comprimento médio das frases dividido por 30|Saturação de dimensão experimental. Textos curtos têm rácios extremos.|
|IPD, rede|$\max(0,Q)$ e distância média entre grupos diferentes|Sem arestas, abstenção. Um grupo elimina a distância intergrupos. Não mede hostilidade diretamente.|
|ICC, discussão|Cosseno médio sucessivo e médio sobre todos os pares distintos|A convergência lexical pode resultar de negação ou citação.|
|IPA, discussão|$1/(1+\sigma/\mu)$ dos intervalos com média positiva, fração de intervalos até 2 s, $1-U/n$ com U textos distintos, cosseno médio sucessivo|Mínimo de quatro textos. Sem cronologia completa só entram componentes textuais. Nenhuma interpretação probabilística.|
|IDA, discussão|Distância média dos pares e entropia dos tamanhos relativos dos grupos dividida por $\log_2 n$|A entropia exige rede com ligações. Grupos de comentários não representam necessariamente posições.|

Nos programas 1 e 5, o primeiro cálculo de reciprocidade usa os participantes pseudonimizados, enquanto a partição é de intervenções. A rede não dirigida usa respostas explícitas ou, se não houver nenhuma, cosseno de pelo menos 0,4. A modularidade é $Q=\sum_g(e_g/m-(k_g/2m)^2)$, com $e_g$ arestas internas e $k_g$ soma dos graus. A assortatividade categorial divide Q por $1-\sum_g(k_g/2m)^2$ quando definido. O agrupamento médio, o grau e a exposição cruzada são observáveis complementares. O algoritmo guloso maximiza incrementos locais. Comparar [Newman](https://arxiv.org/abs/physics/0602124) e [Garimella e colaboradores](https://arxiv.org/abs/1507.05224).

O programa 9 fornece ainda HD-D com $m=\min(42,n)$, dado por $\sum_t (1-\binom{n-f_t}{m}/\binom{n}{m})/m$. MTLD conta fatores ao atingir uma razão tipos/tokens de 0,72, pondera o fator residual e calcula a média dos dois sentidos se ambos forem definidos. A distância de Levenshtein opera em palavras, limitada a menos de 200 000 células. A lista ordenada de frequências retém os 30 tipos mais comuns. Não se ajustou uma lei de Zipf.

## Validade e originalidade

A [análise de argumentos](https://aclanthology.org/J19-4006/), a [avaliação da sua qualidade](https://aclanthology.org/2024.lrec-main.135/), a [verificação documental](https://aclanthology.org/N18-1074/) e a [medição de diversidade lexical](https://doi.org/10.3758/BRM.42.2.381) têm antecedentes. As combinações acima são escolhas deste protótipo. A pesquisa foi dirigida, não sistemática. Não há demonstração de novidade, validade discriminante, invariância entre línguas ou calibração. Para cada métrica, a ficha individual propõe um teste independente. O relatório inclui perturbações de caixa, modelo e média. As alternativas estatísticas só devem ser comparadas em unidades independentes e com hipóteses explícitas.
