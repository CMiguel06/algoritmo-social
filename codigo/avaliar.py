"""Comparação reprodutível em exemplos artificiais com partições fixas."""

import json
from pathlib import Path
from time import perf_counter

from .dados import Objeto, resumo
from .programas.expressao import toxicidade


def avaliar(p: Objeto) -> Objeto:
    from sklearn import __version__, metrics
    from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    from sklearn.model_selection import LeaveOneGroupOut, cross_val_predict
    from sklearn.naive_bayes import MultinomialNB
    from sklearn.pipeline import make_pipeline
    from sklearn.svm import LinearSVC

    dados = json.loads((Path(__file__).parents[1] / "aplicacao/rotulos.json").read_text("utf8"))
    corpus = p.get("corpus", "completo")
    if corpus == "direto":
        dados = [d for d in dados if d["grupo"] < 4]
    elif corpus != "completo":
        raise ValueError("Amostra desconhecida.")
    x = [d["texto"] for d in dados]
    y = [d["classe"] for d in dados]
    g = [d["grupo"] for d in dados]
    s = p.get("semente", 42)
    if type(s) is not int or not 0 <= s < 2**31:
        raise ValueError("Semente inválida.")
    modelos = {
        "Léxico": None,
        "Regressão logística": LogisticRegression(),
        "Bayes multinomial": MultinomialNB(),
        "Vetores de suporte": LinearSVC(random_state=s),
        "Floresta aleatória": RandomForestClassifier(n_estimators=40, random_state=s),
        "Reforço de gradiente": GradientBoostingClassifier(n_estimators=30, random_state=s),
    }
    saida = []
    for nome, m in modelos.items():
        inicio = perf_counter()
        if m is None:
            pred = [int(bool(toxicidade(t)["marcas"])) for t in x]
        else:
            algo = make_pipeline(TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5)), m)
            pred = cross_val_predict(algo, x, y, groups=g, cv=LeaveOneGroupOut()).tolist()
        cm = metrics.confusion_matrix(y, pred, labels=[0, 1])
        saida.append(
            dict(
                modelo=nome,
                ms=round(1000 * (perf_counter() - inicio), 2),
                matriz=cm.tolist(),
                exatidão=metrics.accuracy_score(y, pred),
                precisão=metrics.precision_score(y, pred, zero_division=0),
                sensibilidade=metrics.recall_score(y, pred),
                especificidade=float(cm[0, 0] / cm[0].sum()),
                F1=metrics.f1_score(y, pred),
                macro_F1=metrics.f1_score(y, pred, average="macro"),
                Matthews=metrics.matthews_corrcoef(y, pred),
            )
        )
    return dict(
        corpus=corpus,
        semente=s,
        amostra=resumo(dados),
        n=len(y),
        versão=__version__,
        resultados=saida,
        aviso="Ataque verbal sintético. Rótulos de construção, sem validação externa. Cada bloco fica de fora uma vez. Linhas reais e colunas previstas na ordem ausência, presença.",
    )
