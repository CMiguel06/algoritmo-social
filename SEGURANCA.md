# Segurança e fronteira de confiança

Servidor de investigação para um computador de confiança. Usa a interface de retorno local, valida Host e Origin quando presente, exige cabeçalho próprio em POST, não ativa CORS e serve uma lista fechada de recursos. Restringe a 60 pedidos de cálculo por minuto e dois cálculos concorrentes, com limite de leitura e de tamanho. Isto não protege contra outros processos locais nem substitui um servidor endurecido. Não expor a uma rede nem usar um túnel público.

A interface escapa valores antes de criar a marcação e impede scripts externos na API local. O importador lê texto e JSON, sem execução dinâmica, SQL, objetos serializados executáveis ou resolução de endereços contidos nos textos. Não há ações disponíveis ao modelo. O adaptador opcional envia só texto minimizado a um endereço local fixo. Antes de ativar, verificar o modelo, o serviço, a ausência de encaminhamento externo, a licença e as suas políticas de registo.

Por defeito, o servidor não grava textos nem corpos de pedidos. A última análise fica em memória na página até limpar ou recarregar. O histórico de investigação guarda até 20 execuções por sessão da página. Os ficheiros exportados persistem até serem removidos pelo utilizador. A impressão digital do conjunto, os excertos e a sequência de horários podem permitir reidentificação. Os ficheiros privados devem permanecer fora do Git. O botão de limpeza não apaga o histórico do navegador nem cópias exportadas.

## Auditoria

A bateria cobre entradas malformadas, limites de volume, referências inválidas, controlo de origem, escape de texto, acesso a recursos, modelos desligados e vetores inválidos. Repetir com `python -m pip_audit --disable-pip --no-deps -r configuracoes/ambiente.txt`. A ferramenta consulta os registos de vulnerabilidades conhecidas. Não deteta falhas desconhecidas nem garante integridade dos pacotes. Falta fixar hashes e verificar sistematicamente dependências de desenvolvimento. Usar um ambiente virtual novo.

## Comunicação de vulnerabilidades

Se detetar uma vulnerabilidade, comunique-a em privado ao responsável pelo repositório. Indique o impacto e os passos para reproduzir o problema com dados fictícios. Não publique pormenores da falha, dados pessoais ou credenciais em discussões públicas.

Em caso de incidente, pare o servidor e isole os ficheiros exportados.
