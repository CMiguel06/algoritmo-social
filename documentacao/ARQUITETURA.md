# Decisões de arquitetura e contratos

## 1. Monólito modular

Cada programa é selecionável através do mesmo despachante, por número de 1 a 12. Os ficheiros agrupam funções por domínio científico. Por exemplo, os programas 2, 4 e 7 partilham a lógica proposicional. A autonomia é verificada pela igualdade dos resultados individuais e integrados. Um único processo Python evita coordenação de serviços. NetworkX implementa as operações em grafos. A aprendizagem automática é um extra isolado e carregado apenas na avaliação.

## 2. Um motor de simulação

TypeScript estrito e a API Canvas do navegador evitam dependências de execução na demonstração. O mesmo JavaScript compilado é importado pelo Node.js em testes e experiências. A interface projeta a série devolvida pelo motor. Toda a variabilidade dos agentes provém da semente. A medição do tempo fica fora do estado reproduzível.

## 3. Entrada e saída

CSV UTF-8 com vírgula ou ponto e vírgula, TXT com uma intervenção por linha ou JSON com uma lista de textos, registos ou um objeto com a chave `comentarios`. Cada registo aceita `texto` ou `text` ou `body`, e opcionalmente `id`, `autor`, `resposta` com ID anterior e `data` ISO 8601 com fuso. A ordem cronológica deve ser crescente, admitindo empates. Sem ID, numera-se a partir de 1. Repetir um ID com conteúdo divergente é erro. Textos repetidos com IDs diferentes são observações distintas. A normalização NFC e o corte de espaços externos mantêm pontuação, emojis e quebras internas no JSON.

Para respostas autorizadas já guardadas, os adaptadores leem os formatos `items[].snippet.textOriginal` com `id` e `posts[].record.text` com `uri`. Prepare os registos por ordem temporal. Os adaptadores não recuperam pais, biografias ou credenciais. O formato normalizado permite conservar respostas explícitas.

```json
{
  "comentarios": [
    {"id":"a","texto":"A sala abriu."},
    {"id":"b","texto":"A sala não abriu.","resposta":"a"}
  ],
  "contexto": "Reunião fictícia.",
  "documentos": [{"fonte":"Ata fictícia","data":"2026-01-03","versao":"1","texto":"A sala abriu."}],
  "programas": [2,4,7],
  "modelo": "tf-idf",
  "metodo": "aritmética",
  "pesos": {"IRA":{"sustentação":2,"precisão":0}}
}
```

Uma opção de modelo muda as afinidades da discussão. As comparações proposicionais permanecem lexicais. `GET /api` devolve capacidades. `POST /api/analisar` aceita o objeto acima. Para ficheiros, aceita também `ficheiro` com o conteúdo textual e `formato` em minúsculas. O ficheiro incorporado fornece apenas dados, sem substituir a seleção de programas. `POST /api/avaliar` recebe `{"corpus":"completo","semente":42}` ou o subconjunto `direto`. Em POST, enviar `Content-Type: application/json` e `X-Laboratorio: 1`. Estados 400 para entrada inválida, 403 para origem recusada, 413 para tamanho, 415 para tipo, 429 para saturação e 503 para extra de aprendizagem indisponível.

A saída inclui identificação do programa, impressão digital, modelo, configuração, advertência e um mapa `programas` indexado por número textual. Valores ausentes são nulos. As posições dos pares começam em 1. Os extremos das arestas do grafo começam em 0 e indexam a lista de textos. A interface apresenta os primeiros 100 pares na tabela e os restantes nos dados completos. O grafo colorido de discussão é mostrado até doze grupos. Cada classe lexical devolve a primeira ocorrência por texto. Uma palavra fora do léxico pode passar despercebida.

## 4. Recursos e fronteiras

Até 100 intervenções de 3 000 caracteres, 30 documentos de 10 000, 60 000 caracteres combinados, 300 frases de comentários e 400 documentais, com produto até 12 000. Apenas as primeiras 30 frases de cada intervenção entram em comparações internas. A leitura HTTP é limitada a 500 kB. O importador de ficheiros aceita 300 000 caracteres. Um objeto JSON introduzido na linha de comandos é configuração de confiança, mas o modelo local requer seleção explícita.

A matriz de cossenos usa espaço quadrático no número de comentários e tempo quadrático multiplicado pelo custo de comparar vetores. A verificação é proporcional ao produto das frases em comentários e referências vezes o custo de comparação. A partição gulosa também depende da densidade. O simulador faz uma passagem pelas ligações e uma agregação por grupo a cada passo, O(m + ng), com memória O(n + m + tg) para t passos, g grupos e m ligações. A geração de Erdős–Rényi percorre todos os pares. A seleção preferencial percorre os candidatos por nova ligação. A grelha é executada sequencialmente no navegador e pode bloquear por célula.

## 5. Persistência e compatibilidade

Os dados pessoais não são enviados para uma base de dados. A persistência explícita usa JSON e a investigação versionada usa o Git. A decisão reduz a superfície de exposição e dispensa migrações nesta versão. Execute a partir da árvore completa em modo editável para que o servidor encontre a documentação na raiz. O ficheiro de ambiente é apenas um exemplo. O Python não carrega valores automaticamente.
