# Dinâmica dos agentes sintéticos

## Desenho

Cada agente $i$ tem opinião $x_i\in[0,1]$, grupo inicial fixo, indicador de automatização e estado de difusão 0, 1 ou 2. A semente inteira de 0 a 2 147 483 647 alimenta um gerador de 32 bits do tipo Mulberry32. Não é criptográfico. Partilhar uma semente reproduz o percurso com parâmetros iguais. Alterar um parâmetro pode alterar a ordem de consumo dos números aleatórios.

Há 2 a 350 agentes, 1 a 12 grupos contíguos por índice, até 30 níveis de opinião equidistantes e 1 a 500 iterações. Um nível único vale 0,5. A diversidade D transforma o nível z em $0,5+D(z-0,5)$. Com probabilidade h de homofilia, o nível aproxima o centro convencional do grupo na escala, caso haja vários grupos. Caso contrário escolhe-se um nível uniforme. A fração de automáticos é a probabilidade de seleção independente de cada agente.

## Rede e interação

O grau pedido k está entre 0 e 32 e abaixo de n. Em Erdős–Rényi cada par liga-se com probabilidade $k/(n-1)$. Em Watts–Strogatz o anel regular de grau par k religa cada aresta orientada para a frente com probabilidade de atalho, evitando laços e duplicados. Em Barabási–Albert um núcleo completo de $m+1$ nós cresce com $m=\lceil k/2\rceil$ vizinhos distintos por novo agente, escolhidos proporcionalmente ao grau. Para k nulo não há arestas. Depois da construção cada ligação entre grupos é retirada com probabilidade h. O grau final pode portanto ser inferior ao pedido. A homofilia altera simultaneamente a inicialização e a estrutura. Para inferência causal seria necessário separar estes fatores.

A frequência F é a probabilidade de ativar cada aresta por passo. Um contacto ativo tem conflito com probabilidade $C E |x_i-x_j|$, onde C é o conflito de base e E a intensidade emocional. Um conflito remove a ligação com probabilidade E antes da troca. Os indicadores de contactos e atividade contam tentativas, incluindo as que terminam em remoção. Os restantes parâmetros fracionários pertencem a [0,1]. A velocidade da interface muda o intervalo entre passos (900, 450, 150 ou 50 ms), sem alterar a dinâmica.

## Opinião

A probabilidade conjunta de atualização é mudança vezes cooperação. Seja $\mu=1-\text{resistência}$ e $N_i$ o conjunto de contactos mantidos nesse passo. Todos os estados são lidos antes de aplicar o passo. Um conjunto vazio conserva a opinião.

- **DeGroot.** Usar $x_i'=(1-\mu)x_i+\mu\,\mathrm{média}(\{x_i\}\cup\{x_j:j\in N_i\})$, contando cada vizinho uma vez. Para uma matriz de pesos fixa, definir frequência, mudança e cooperação a 1 e conflito a 0. [DeGroot, Reaching a Consensus](https://doi.org/10.2307/2285509).
- **Hegselmann–Krause.** Mesma média, restringindo $N_i$ a vizinhos com diferença até à abertura. É uma variante em grafo. [Hegselmann e Krause](https://www.jasss.org/5/3/2.html).
- **Deffuant–Weisbuch.** Amostrar um único par ativo, verificar a abertura e mover cada extremo em direção ao outro pela fração $\mu/2$. A soma das opiniões conserva-se. Uma iteração corresponde a um par, ao contrário da média síncrona.
- **Eleitor.** Escolher um vizinho ativo uniforme e copiar o seu valor com probabilidade adicional $\mu$. Variante síncrona, que admite oscilações. Ver a [revisão dos modelos de dinâmica social](https://arxiv.org/abs/0710.3256).

## Difusão de uma narrativa

O primeiro agente inicia a cascata. A taxa efetiva é $p=\min(1,P(1+0,3E)(1-V(1-R)))$, onde P é a propagação, V a verificação e R a sustentação sintética atribuída à narrativa. A relação é uma hipótese imposta. Repetir uma mensagem, com probabilidade de repetição ou sempre para difusor automático, eleva a oportunidade para $q=1-(1-p)^2$. Sem repetição $q=p$. Conta-se uma repetição por contacto adicional com suscetível.

- Na cascata independente cada difusor tenta uma vez por vizinho suscetível ativo, depois sai do estado 1.
- No limiar linear somam-se os q dos difusores ativos incidentes divididos pelo grau atual. Uma soma positiva pelo menos igual ao limiar ativa o agente. Difusores persistem. Os pesos podem variar no tempo. São adaptações dos [modelos de cascata e de limiar](https://www.theoryofcomputing.org/articles/v011a004/).
- Em SIR o difusor tenta transmitir a cada passo e passa a inativo com probabilidade de recuperação. Não há reinfeção. O estado 2 continua a contar no alcance acumulado.

## Leituras

A polarização simulada é $4\mathrm{Var}(x)$ e a convergência é $1-2\sigma_x$. São transformações dependentes da mesma dispersão, distintas dos índices textuais IPD e ICC. A distribuição tem dez classes uniformes, incluindo 1 na última. A diversidade é a entropia dessa distribuição dividida por $\log_2 10$. Densidade $2m/[n(n-1)]$, modularidade dos grupos iniciais, fração de contactos em conflito e fração de mudanças acima de $10^{-10}$ complementam a leitura. A cascata conta todos os agentes alcançados, incluindo o inicial. A velocidade é o aumento da cascata por iteração.

O desenho dispõe os grupos em setores e os agentes em espiral, preservando a identidade entre passos. A cor é o grupo, o raio cresce com a opinião, o aro indica contacto com a narrativa. As ligações são as do estado corrente. Proximidade no desenho não mede influência. A animação não redescobre comunidades a cada quadro. A deteção de comunidades está no programa 5.

## Repetições e incerteza

Para a semente s, a repetição j usa $(s+j)\bmod 2^{31}$. A partir de dez execuções, 500 reamostragens dos resultados finais com reposição e semente 9123 estimam a média e os quantis empíricos de índices 12 e 487, contados desde zero. O intervalo nominal de 95% só descreve a variação entre sementes sob o modelo fixado. O tamanho mínimo é operacional e não garante cobertura. Interpretar a grelha como exploração, sem testes múltiplos confirmatórios. A primeira passagem da convergência por 0,95 não implica equilíbrio. Cinco passos finais sem mudanças são um sinal de estabilidade local. O maior salto é a maior diferença absoluta entre passos consecutivos no indicador escolhido.
