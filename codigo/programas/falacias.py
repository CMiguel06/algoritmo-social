"""Indicadores de superfície. A validade depende da reconstrução do argumento."""

import re

from ..dados import Objeto

# Tipo, padrão, hipótese lógica, condição alternativa e pedido de reformulação.
REGRAS = [
    (
        "Ad hominem",
        r"(és|é) (um |uma )?(idiota|burro|ignorante|imbecil).{0,55}(logo|portanto|por isso)",
        "O ataque poderá substituir uma refutação.",
        "A credibilidade pode ser relevante para um testemunho.",
        "A premissa falha porque…",
    ),
    (
        "Espantalho",
        r"então (tu )?(queres|defendes|achas que) (acabar|destruir|proibir|todos)",
        "A paráfrase pode exagerar a tese.",
        "Pode ser uma pergunta de clarificação.",
        "Entendi que defendes X. É isso?",
    ),
    (
        "Falso dilema",
        r"\bou\b.{2,80}\bou\b.{2,80}",
        "Podem existir opções omitidas.",
        "As alternativas podem ser exaustivas.",
        "Além destas opções, podemos considerar…",
    ),
    (
        "Generalização precipitada",
        r"(vi um|conheço um|um caso).{0,70}(todos|sempre|ninguém)",
        "A amostra pode ser insuficiente.",
        "O caso pode ilustrar dados anteriores.",
        "Neste caso observei…",
    ),
    (
        "Apelo à autoridade",
        r"(é verdade|está certo) porque (o |a )?.{1,40}(disse|afirmou)",
        "Falta avaliar a competência e o suporte.",
        "Pode haver consenso técnico documentado.",
        "O estudo apresenta os seguintes dados…",
    ),
    (
        "Apelo à ignorância",
        r"ninguém (provou|demonstrou).{0,60}(logo|portanto)",
        "Não demonstrar X não demonstra o seu contrário.",
        "Um teste exaustivo pode excluir X.",
        "A questão continua em aberto.",
    ),
    (
        "Apelo à popularidade",
        r"(todos|toda a gente|a maioria) (sabem?|diz|acha|acredita|concorda).{0,60}(logo|portanto|por isso)",
        "Adesão não basta para estabelecer verdade.",
        "A tese pode ser sobre popularidade.",
        "A medição independente indica…",
    ),
    (
        "Apelo à emoção",
        r"(pensa nas crianças|tem pena|se tens coração).{0,45}(tens de|logo|aceita)",
        "A emoção pode substituir a justificação.",
        "As consequências humanas podem ser pertinentes.",
        "A medida reduziria o risco segundo…",
    ),
    (
        "Falsa equivalência",
        r"(são iguais|é a mesma coisa) (só )?porque ambos",
        "Um atributo partilhado pode ser insuficiente.",
        "O atributo pode ser decisivo.",
        "São comparáveis apenas quanto a…",
    ),
    (
        "Falsa analogia",
        r"(tal como|assim como).{1,65}(logo|também tem de)",
        "A transferência de propriedades requer justificação.",
        "Pode haver um mecanismo comum.",
        "A semelhança relevante é…",
    ),
    (
        "Falsa causalidade",
        r"(depois (de|disso)|a seguir).{0,80}(causou|foi a causa|culpa)",
        "Sequência temporal não isola uma causa.",
        "Pode haver evidência causal prévia.",
        "Observámos uma sequência. Testaremos causas alternativas.",
    ),
    (
        "Petição de princípio",
        r"(é verdade porque é verdade|é certo porque é certo|é ilegal porque é proibido)",
        "A premissa pressupõe a conclusão.",
        "Pode tratar-se de uma definição.",
        "Uma razão independente é…",
    ),
    (
        "Raciocínio circular",
        r"\b(\w+) prova (\w+) e \2 prova \1\b",
        "As justificações dependem uma da outra.",
        "Poderão existir premissas externas.",
        "Uma observação independente apoia…",
    ),
    (
        "Declive escorregadio",
        r"se (permitirmos|aceitarmos|começarmos).{0,80}(inevitavelmente|acabaremos)",
        "Faltam elos entre etapas.",
        "Pode haver um processo demonstrável.",
        "Estimo o risco de cada etapa com…",
    ),
    (
        "Tu quoque",
        r"(mas tu também|tu fazes o mesmo|olha quem fala)",
        "A conduta do interlocutor pode desviar a crítica.",
        "A consistência pode ser o tema.",
        "Quanto à objeção em si…",
    ),
    (
        "Non sequitur",
        r"(sem qualquer relação|sem relação com isso).{0,50}(logo|portanto)",
        "A ponte inferencial não é explícita.",
        "Pode haver uma premissa implícita.",
        "A passagem de A para B depende de…",
    ),
    (
        "Equívoco semântico",
        r"(no outro sentido|noutro sentido|com outro significado).{0,50}(logo|portanto)",
        "Uma mudança de sentido pode invalidar a inferência.",
        "Pode haver desambiguação deliberada.",
        "Uso o termo no sentido de…",
    ),
    (
        "Desvio argumentativo",
        r"(esquece isso|isso não interessa|muda de assunto).{0,50}(e |fala|olha)",
        "O tema inicial poderá ficar sem resposta.",
        "A nova questão pode ser uma condição necessária.",
        "Respondendo primeiro à pergunta…",
    ),
    (
        "Seleção tendenciosa",
        r"(ignora|exclui|descarta).{0,45}(dados|estudos|casos) que (contrariam|discordam)",
        "A exclusão dependente do resultado introduz viés.",
        "Pode haver um critério metodológico prévio.",
        "Incluí todos os estudos que satisfazem…",
    ),
    (
        "Inversão do ónus da prova",
        r"(prova|demonstra) (tu )?(o contrário|que (estou errado|não existe))",
        "O proponente pode estar a transferir a justificação.",
        "Pode já ter sido apresentada evidência.",
        "A minha hipótese apoia-se em…",
    ),
]


def analisar(t: str) -> list[Objeto]:
    return [
        dict(
            tipo=k,
            excerto=m[0],
            fundamento=f,
            contexto="Rever a tese original, as premissas e eventuais citações.",
            incerteza="elevada",
            alternativa=a,
            reformulação=r,
        )
        for k, p, f, a, r in REGRAS
        if (m := re.search(p, t, re.IGNORECASE))
    ]
