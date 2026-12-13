/** Excerto dos resultados de «python -m codigo.cli todos aplicacao/exemplo.json».
 * Os valores mantêm a relação com a discussão completa, mesmo ao selecionar um par. */
const biblioteca = [
  {
    texto: "A biblioteca abriu em março.",
    IRA: 0.25,
    ISF: 1,
    ICL: 0.72222,
    ITD: 0,
    emocao: "neutra ou indeterminada",
  },
  {
    texto: "A biblioteca não abriu em março.",
    IRA: 0,
    ISF: 0,
    ICL: 0.73333,
    ITD: 0,
    emocao: "neutra ou indeterminada",
  },
  {
    texto:
      "Segundo o boletim, a biblioteca abriu em março. Logo, podemos consultar o arquivo.",
    IRA: 0.4166666666666667,
    ISF: 0.5,
    ICL: 0.69939,
    ITD: 0,
    emocao: "neutra ou indeterminada",
  },
  {
    texto:
      "Ou aceitas o horário ou és um idiota. Mas tu também chegaste tarde!",
    IRA: null,
    ISF: null,
    ICL: 0.69939,
    ITD: 0.33333,
    emocao: "neutra ou indeterminada",
  },
  {
    texto: "Que vergonha! Estou farto deste atraso.",
    IRA: null,
    ISF: null,
    ICL: 0.7,
    ITD: 0,
    emocao: "negativa",
  },
  {
    texto: "Excelente, outra vez um atraso! 🙄",
    IRA: null,
    ISF: null,
    ICL: 0.69444,
    ITD: 0,
    emocao: "ambivalência",
  },
  {
    texto: "Discordo da ideia porque exclui quem trabalha.",
    IRA: 0.3333333333333333,
    ISF: null,
    ICL: 0.74444,
    ITD: 0,
    emocao: "neutra ou indeterminada",
  },
  {
    texto: "Talvez o horário mude. Espero que sim!",
    IRA: null,
    ISF: null,
    ICL: 0.70556,
    ITD: 0,
    emocao: "positiva",
  },
  {
    texto: "A biblioteca abriu em março.",
    IRA: 0.25,
    ISF: 1,
    ICL: 0.72222,
    ITD: 0,
    emocao: "neutra ou indeterminada",
  },
  {
    texto: "A biblioteca abriu em março.",
    IRA: 0.25,
    ISF: 1,
    ICL: 0.72222,
    ITD: 0,
    emocao: "neutra ou indeterminada",
  },
  {
    texto: "O arquivo tem 40 lugares.",
    IRA: 0.5,
    ISF: 1,
    ICL: 0.72222,
    ITD: 0,
    emocao: "neutra ou indeterminada",
  },
  {
    texto: "Estou feliz mas tenho medo de perder o acesso.",
    IRA: null,
    ISF: null,
    ICL: 0.76667,
    ITD: 0,
    emocao: "ambivalência",
  },
];
const leituras: ReadonlyArray<[number, string, string]> = [
  [
    0,
    "A conversa reúne sete participantes e onze respostas. A reciprocidade entre participantes é de 40%.",
    "Seven participants exchange eleven replies. Reciprocity between participants is 40%.",
  ],
  [
    2,
    "«Segundo o boletim» indica uma fonte. «Logo» introduz uma conclusão. A presença dos dois marcadores não garante que a conclusão seja válida.",
    "“Segundo o boletim” names a source. “Logo” introduces a conclusion. These markers alone cannot establish validity.",
  ],
  [
    3,
    "A primeira frase pode omitir alternativas. A segunda desvia a atenção para o comportamento do interlocutor. Ambas exigem leitura em contexto.",
    "The first sentence may omit alternatives. The second shifts attention to the other speaker’s behaviour. Both require context.",
  ],
  [
    0,
    "O boletim da biblioteca fictícia confirma a abertura em março. A segunda intervenção contradiz essa informação.",
    "The fictional library bulletin confirms a March opening. The second comment contradicts this information.",
  ],
  [
    1,
    "A rede de respostas divide-se em quatro grupos. Cerca de 27% das ligações cruzam grupos. A estrutura da rede não permite deduzir posições políticas.",
    "The reply network has four groups. About 27% of links cross group boundaries. Network structure does not reveal political views.",
  ],
  [
    11,
    "«Feliz» e «medo» aparecem no mesmo comentário. O texto exprime duas emoções diferentes.",
    "“Feliz” and “medo” appear together. The comment expresses both happiness and fear.",
  ],
  [
    1,
    "A palavra «não» inverte a afirmação inicial. Os dois comentários usam quase as mesmas palavras para defender proposições incompatíveis.",
    "The word “não” reverses the opening statement. The two comments use almost the same words to make incompatible claims.",
  ],
  [
    3,
    "«Idiota» é um insulto dirigido ao interlocutor. O indicador descreve apenas esta passagem.",
    "“Idiota” is a direct insult. The indicator describes this passage alone.",
  ],
  [
    0,
    "A frase contém cinco palavras distintas. Em frases tão curtas, a diversidade lexical pode parecer elevada.",
    "The sentence contains five distinct words. Lexical diversity can appear high in short sentences.",
  ],
  [
    8,
    "A frase inicial reaparece na nona e na décima intervenções. A repetição não demonstra influência entre participantes.",
    "The first sentence reappears in comments nine and ten. Repetition alone does not establish influence.",
  ],
  [
    9,
    "Dois comentários repetem a mesma frase no mesmo instante. Um acontecimento partilhado também pode explicar a coincidência.",
    "Two comments repeat the same sentence at the same time. A shared event could also explain the coincidence.",
  ],
  [
    5,
    "O elogio «Excelente» contrasta com o atraso. O emoji reforça uma possível leitura irónica.",
    "The praise “Excelente” contrasts with the delay. The emoji reinforces a possible ironic reading.",
  ],
];
