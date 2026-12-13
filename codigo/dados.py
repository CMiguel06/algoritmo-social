"""Aquisição delimitada. As identidades só existem durante a normalização."""

import csv
import hashlib
import io
import json
import re
import unicodedata
from datetime import datetime
from typing import Any

Objeto = dict[str, Any]


def limpar(t: object, limite: int = 3000) -> str:
    if not isinstance(t, str) or not t.strip() or len(t) > limite:
        raise ValueError(f"Texto em falta ou superior a {limite} caracteres.")
    t = unicodedata.normalize("NFC", t.strip())
    t.encode("utf8")
    if re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", t):
        raise ValueError("Caráter de controlo inválido.")
    # Evitar expor endereços, identificadores e parâmetros de consulta nas exportações.
    t = re.sub(r"https?://[^\s]+", lambda m: m[0].split("?")[0].split("#")[0], t)
    t = re.sub(r"(?<![\w.+-])[\w.+-]*@[\w.-]+", "[contacto]", t)
    return re.sub(r"(?<!\d)(?:\+?351[ -]?)?[29](?:[ -]?\d){8}(?!\d)", "[número]", t)


def ler(conteudo: str, formato: str) -> Objeto:
    """Suporta listas, envelopes, linhas de texto e CSV com cabeçalho."""
    if not isinstance(conteudo, str) or len(conteudo) > 300000:
        raise ValueError("Entrada demasiado extensa.")
    t = conteudo.lstrip("\ufeff")
    if formato == "json":
        v = json.loads(t)
        if isinstance(v, dict):
            if "items" in v and "comentarios" not in v:
                return {
                    "comentarios": [
                        {
                            "id": x["id"],
                            "texto": x["snippet"]["textOriginal"],
                            "data": x["snippet"].get("publishedAt"),
                        }
                        for x in v["items"]
                    ]
                }
            if "posts" in v and "comentarios" not in v:
                return {
                    "comentarios": [
                        {
                            "id": x["uri"],
                            "texto": x["record"]["text"],
                            "data": x["record"].get("createdAt"),
                        }
                        for x in v["posts"]
                    ]
                }
            return v
    elif formato == "csv":
        v = list(csv.DictReader(io.StringIO(t), delimiter=";" if ";" in t.partition("\n")[0] else ","))
    elif formato == "txt":
        v = [x for x in t.splitlines() if x.strip()]
    else:
        raise ValueError("Formato desconhecido.")
    return {"comentarios": v}


def resumo(x: Any) -> str:
    return hashlib.sha256(json.dumps(x, ensure_ascii=False, sort_keys=True).encode()).hexdigest()


def preparar(p: Objeto) -> Objeto:
    """A ordem de entrada é a ordem discursiva. Datas explícitas devem ser monotónicas."""
    if "ficheiro" in p:
        entrada = ler(p["ficheiro"], p.get("formato", "txt"))
        p = {**{k: v for k, v in entrada.items() if k in {"comentarios", "documentos", "contexto"}}, **p}
    itens = p.get("comentarios")
    if not isinstance(itens, list) or not 1 <= len(itens) <= 100:
        raise ValueError("Forneça entre 1 e 100 comentários.")
    autores: dict[str, int] = {}
    ids: dict[str, int] = {}
    registos: list[Objeto] = []
    ultima = None
    for i, x in enumerate(itens):
        if isinstance(x, str):
            x = {"texto": x}
        if not isinstance(x, dict):
            raise ValueError("Registo inválido.")
        chave = str(x.get("id", i + 1))
        pai = str(x["resposta"]) if x.get("resposta") is not None else ""
        if pai and pai not in ids:
            raise ValueError("Resposta sem antecedente.")
        texto = limpar(x.get("texto", x.get("text", x.get("body"))))
        a = x.get("autor") or x.get("author")
        autor = autores.setdefault(str(a), len(autores) + 1) if a else None
        data = x.get("data") or x.get("timestamp")
        instante = None
        if data:
            dt = datetime.fromisoformat(data)
            if dt.tzinfo is None:
                raise ValueError("Indique o fuso horário na data.")
            instante = dt.timestamp()

        r = dict(texto=texto, autor=autor, pai=ids.get(pai), t=instante)
        if chave in ids:
            if r == registos[ids[chave]]:
                continue
            raise ValueError("Identificador repetido com dados divergentes.")
        if instante is not None:
            if ultima is not None and instante < ultima:
                raise ValueError("Ordene por data crescente.")
            ultima = instante
        ids[chave] = len(registos)
        registos.append(r)
    docs = p.get("documentos", [])
    if not isinstance(docs, list) or len(docs) > 30:
        raise ValueError("Máximo de 30 documentos.")
    fontes = []
    for d in docs:
        if not isinstance(d, dict):
            raise ValueError("Documento inválido.")
        fontes.append(
            {
                k: limpar(
                    d.get(k, "não indicada") if k in ("data", "versao") else d.get(k),
                    10000 if k == "texto" else 160,
                )
                for k in ("fonte", "data", "versao", "texto")
            }
        )
    contexto = limpar(p["contexto"]) if p.get("contexto") else ""
    if sum(len(r["texto"]) for r in registos + fontes) > 60000:
        raise ValueError("Limite de 60 000 caracteres por análise.")
    return dict(
        linhas=registos,
        docs=fontes,
        contexto=contexto,
        duplicados=len(itens) - len(registos),
        amostra=resumo([registos, fontes, contexto]),
    )
