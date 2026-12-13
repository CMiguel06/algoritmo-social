# Ética e proteção de dados

O laboratório estuda texto e interações agregadas. Não permite inferir capacidades, intenções privadas, atributos sensíveis ou diagnósticos. Não usar em decisões individuais, moderação automática, vigilância, pontuação social ou campanhas de influência. Uma classificação é uma hipótese de leitura e precisa de revisão humana.

## Antes de importar

1. Confirmar finalidade, proveniência, autorização, licença, restrições de reutilização e base para tratamento. Usar material sintético por defeito.
2. Remover identificadores livres, localização, segredos e contactos antes da análise. Os códigos temporários de autor conservam relações apenas dentro da discussão. A filtragem de contactos não deteta todas as formas de identificação.
3. Definir o responsável, prazo de retenção e modo de exercer direitos. Guardar o mínimo em pasta privada e eliminar as exportações quando a finalidade terminar. Não publicar texto identificável.
4. Avaliar diversidade linguística, erro por subgrupo com dados autorizados e impacto de classificações incorretas. Interromper usos com prejuízo desproporcionado.

## Enquadramento a rever em cada utilização

Se houver dados pessoais, avaliar o âmbito territorial e material do [RGPD](https://eur-lex.europa.eu/eli/reg/2016/679/pt). Considerar os princípios e fundamento dos artigos 5.º e 6.º, eventuais categorias especiais do artigo 9.º, transparência, proteção desde a conceção, segurança e eventual avaliação de impacto dos artigos 25.º, 32.º e 35.º. Investigação requer exame das garantias do artigo 89.º. Pseudonimização não garante anonimato.

No [Regulamento Europeu da Inteligência Artificial](https://eur-lex.europa.eu/eli/reg/2024/1689/oj?locale=pt), avaliar a definição, finalidade, papel do operador, âmbito e exclusões de investigação, práticas proibidas, classificação de risco, transparência e calendário aplicável à data do uso. O facto de o código ser aberto ou o objetivo ser académico não resolve essa avaliação. Não há parecer nem declaração de conformidade.

## Plataformas

Não há recolha remota. Os adaptadores offline aceitam respostas já obtidas com autorização, ordenadas por data. As condições podem mudar e devem ser confirmadas antes de usar cada fonte.

- O [Reddit exige aprovação para acesso](https://support.reddithelp.com/hc/en-us/articles/42728983564564-Responsible-Builder-Policy). Rever também os [termos da API](https://redditinc.com/policies/data-api-terms). Sem conector.
- O YouTube aplica [quotas por pedido](https://developers.google.com/youtube/data/getting-started) e [políticas de armazenamento e uso](https://developers.google.com/youtube/terms/developer-policies-guide). O adaptador aceita apenas listas locais com o campo original do [recurso de comentário](https://developers.google.com/youtube/v3/docs/comments).
- O Mastodon indica [limites sobrepostos nos cabeçalhos](https://docs.joinmastodon.org/api/rate-limits/). Verificar também as regras de cada instância. Sem conector.
- No Bluesky, verificar o [método de leitura de publicações](https://docs.bsky.app/docs/api/app-bsky-feed-get-posts) e os [limites do fornecedor](https://docs.bsky.app/docs/advanced-guides/rate-limits). O adaptador lê o texto do registo local e descarta os dados do perfil.

O acesso técnico a uma publicação não transfere licenças de reprodução. Não foram importados dados dessas plataformas neste estudo.
