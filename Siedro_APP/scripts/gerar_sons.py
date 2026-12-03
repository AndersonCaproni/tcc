#!/usr/bin/env python3
"""
Gera os efeitos sonoros do Siedro em assets/sons/ (WAV mono, 16 bits, 44,1 kHz).

Tudo é sintetizado aqui (senos, triângulos, ruído), sem amostras de terceiros:
dá para ajustar um som mudando os números e rodando de novo.

    python3 scripts/gerar_sons.py
"""
import math
import os
import random
import struct
import wave

TAXA = 44100
PASTA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sons')

# Notas (Hz)
C4, E4, G4, A4 = 261.63, 329.63, 392.00, 440.00
B3, Eb4 = 246.94, 311.13
C5, D5, E5, G5, A5, B5 = 523.25, 587.33, 659.25, 783.99, 880.00, 987.77
C6, D6, E6, G6 = 1046.50, 1174.66, 1318.51, 1567.98
C7 = 2093.00


def silencio(seg):
    return [0.0] * int(seg * TAXA)


def mixar(base, som, inicio, ganho=1.0):
    """Soma `som` em `base` a partir de `inicio` segundos (estica a base se precisar)."""
    i0 = int(inicio * TAXA)
    fim = i0 + len(som)
    if fim > len(base):
        base.extend([0.0] * (fim - len(base)))
    for i, v in enumerate(som):
        base[i0 + i] += v * ganho
    return base


def envelope(n, ataque=0.003, queda=0.1, sustento=None):
    """Ataque linear curto + queda exponencial (constante de tempo `queda`)."""
    out = []
    na = max(1, int(ataque * TAXA))
    for i in range(n):
        t = i / TAXA
        a = min(1.0, i / na)
        if sustento is not None and t < sustento:
            d = 1.0
        else:
            d = math.exp(-(t - (sustento or 0)) / queda)
        out.append(a * d)
    # Fim sempre em zero, para não estalar.
    nf = min(n, int(0.004 * TAXA))
    for k in range(nf):
        out[n - 1 - k] *= k / nf
    return out


def tom(freq, dur, forma='seno', queda=0.12, ataque=0.003, sustento=None, glide=None, vibrato=0.0, harmonicos=None):
    """Um tom com envelope. glide: frequência final (desliza exponencialmente)."""
    n = int(dur * TAXA)
    env = envelope(n, ataque, queda, sustento)
    fase = 0.0
    out = []
    for i in range(n):
        t = i / TAXA
        f = freq
        if glide:
            f = freq * (glide / freq) ** (t / dur)
        if vibrato:
            f *= 1 + vibrato * math.sin(2 * math.pi * 5.5 * t)
        fase += 2 * math.pi * f / TAXA
        if forma == 'seno':
            v = math.sin(fase)
        elif forma == 'triangulo':
            v = (2 / math.pi) * math.asin(math.sin(fase))
        elif forma == 'quadrado':  # quadrado suave: só harmônicos ímpares baixos
            v = math.sin(fase) + math.sin(3 * fase) / 3 + math.sin(5 * fase) / 5 * 0.6
            v *= 0.75
        elif forma == 'metal':  # "metais" de fanfarra: dente de serra com poucos harmônicos
            v = sum(math.sin(k * fase) / k for k in range(1, 7)) * 0.55
        else:
            v = math.sin(fase)
        if harmonicos:
            for mult, amp in harmonicos:
                v += amp * math.sin(fase * mult)
        out.append(v * env[i])
    return out


def sino(freq, dur, queda=0.25):
    """Sino/glockenspiel: fundamental + parciais altas que somem rápido."""
    a = tom(freq, dur, queda=queda, ataque=0.002)
    b = tom(freq * 2.0, dur, queda=queda * 0.5, ataque=0.002)
    c = tom(freq * 3.01, dur, queda=queda * 0.25, ataque=0.001)
    return [x + 0.35 * y + 0.18 * z for x, y, z in zip(a, b, c)]


def ruido(dur, queda=0.01, corte=0.5):
    """Ruído branco filtrado (passa-baixa de 1 polo, `corte` de 0 a 1)."""
    random.seed(7)
    n = int(dur * TAXA)
    env = envelope(n, 0.0005, queda)
    out, y = [], 0.0
    for i in range(n):
        y += corte * (random.uniform(-1, 1) - y)
        out.append(y * env[i])
    return out


def passa_alta(sinal, alfa=0.9):
    out, x_ant, y = [], 0.0, 0.0
    for x in sinal:
        y = alfa * (y + x - x_ant)
        x_ant = x
        out.append(y)
    return out


def salvar(nome, sinal, pico=0.89):
    m = max(abs(v) for v in sinal) or 1.0
    escala = pico / m
    caminho = os.path.join(PASTA, f'{nome}.wav')
    with wave.open(caminho, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(TAXA)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, v * escala)) * 32767)) for v in sinal))
    print(f'{nome:12s} {len(sinal) / TAXA:5.2f}s  {os.path.getsize(caminho) / 1024:6.1f} KB')


# ---------------------------------------------------------------- interface

def clique():
    """Toque em botão: um "pop" curto, o tom cai rápido."""
    s = tom(1150, 0.075, queda=0.016, ataque=0.0008, glide=480)
    return mixar(s, passa_alta(ruido(0.006, queda=0.0015, corte=0.9), 0.6), 0, 0.25)


def selecao():
    """Escolher uma alternativa, aba ou opção: tique agudo e leve."""
    return sino(1760, 0.07, queda=0.018)


def voltar():
    """Fechar/voltar: o mesmo "pop", mais grave e descendo."""
    return tom(720, 0.08, queda=0.02, ataque=0.0008, glide=330)


def bloqueado():
    """Fase trancada: dois "tum" graves e abafados."""
    s = silencio(0.0)
    for k, ini in enumerate((0.0, 0.085)):
        mixar(s, tom(185 - k * 25, 0.09, forma='quadrado', queda=0.03, glide=120), ini)
    return s


def aviso():
    """Erro de formulário/envio: duas notinhas descendo, sem drama."""
    s = silencio(0.0)
    mixar(s, tom(A4, 0.11, forma='triangulo', queda=0.05), 0)
    mixar(s, tom(E4 * 0.95, 0.16, forma='triangulo', queda=0.07), 0.095)
    return s


# ---------------------------------------------------------------- jogo

def acerto():
    """Fase aprovada: arpejo de sino em dó maior subindo."""
    s = silencio(0.0)
    for i, f in enumerate((C5, E5, G5)):
        mixar(s, sino(f, 0.35, queda=0.12), i * 0.085)
    mixar(s, sino(C6, 0.75, queda=0.3), 0.255)
    mixar(s, sino(E6, 0.6, queda=0.25), 0.26, 0.35)
    return s


def erro():
    """Fase reprovada: "uó-uó" gentil, dois tons descendo com vibrato."""
    s = silencio(0.0)
    mixar(s, tom(E4, 0.3, forma='triangulo', sustento=0.14, queda=0.06, ataque=0.012, vibrato=0.006), 0)
    mixar(s, tom(C4, 0.55, forma='triangulo', sustento=0.2, queda=0.12, ataque=0.012, glide=B3, vibrato=0.012), 0.26)
    return s


def estrela(freq):
    """Cada estrela ganha: brilho que sobe um pouquinho + cintilância."""
    s = tom(freq, 0.45, queda=0.14, ataque=0.002, glide=freq * 1.06, harmonicos=[(2.0, 0.25)])
    mixar(s, sino(freq * 2, 0.3, queda=0.08), 0.05, 0.3)
    mixar(s, sino(freq * 1.5, 0.25, queda=0.06), 0.1, 0.18)
    return s


def nivel():
    """Subiu de nível: fanfarra curta (arpejo rápido + acorde sustentado)."""
    s = silencio(0.0)
    for i, f in enumerate((G4, C5, E5, G5)):
        mixar(s, tom(f, 0.16, forma='metal', queda=0.07, ataque=0.006), i * 0.075, 0.8)
    for f in (C5, E5, G5, C6):
        mixar(s, tom(f, 0.95, forma='metal', sustento=0.35, queda=0.22, ataque=0.015, vibrato=0.004), 0.3, 0.5)
    mixar(s, sino(C7, 0.6, queda=0.2), 0.32, 0.25)
    return s


def trilha():
    """Trilha concluída: a fanfarra maior do app, com chuva de brilhos."""
    s = silencio(0.0)
    for i, f in enumerate((C5, E5, G5, C6, E6)):
        mixar(s, tom(f, 0.18, forma='metal', queda=0.08, ataque=0.006), i * 0.08, 0.75)
    mixar(s, tom(G5, 0.22, forma='metal', queda=0.09), 0.48, 0.6)
    for f in (C5, E5, G5, C6, E6):
        mixar(s, tom(f, 1.55, forma='metal', sustento=0.7, queda=0.3, ataque=0.02, vibrato=0.005), 0.62, 0.42)
    mixar(s, tom(C4, 1.55, forma='triangulo', sustento=0.7, queda=0.3, ataque=0.02), 0.62, 0.6)
    random.seed(3)
    for k in range(9):
        f = random.choice((C6, E6, G6, C7))
        mixar(s, sino(f, 0.35, queda=0.09), 0.7 + k * 0.11, 0.22)
    return s


def pulo():
    """Mascote pula até a fase nova: "fiu" subindo."""
    s = tom(320, 0.32, queda=0.2, ataque=0.01, glide=980, vibrato=0.01)
    return mixar(s, passa_alta(ruido(0.28, queda=0.12, corte=0.35), 0.95), 0, 0.12)


def desbloqueio():
    """Mascote chega na fase nova (nova fase liberada): dois sinos + brilho."""
    s = silencio(0.0)
    mixar(s, sino(G5, 0.3, queda=0.1), 0)
    mixar(s, sino(D6, 0.65, queda=0.25), 0.1)
    mixar(s, sino(G6, 0.4, queda=0.12), 0.16, 0.3)
    return s


if __name__ == '__main__':
    os.makedirs(PASTA, exist_ok=True)
    salvar('clique', clique(), 0.7)
    salvar('selecao', selecao(), 0.6)
    salvar('voltar', voltar(), 0.65)
    salvar('bloqueado', bloqueado(), 0.8)
    salvar('aviso', aviso(), 0.7)
    salvar('acerto', acerto())
    salvar('erro', erro(), 0.8)
    salvar('estrela1', estrela(E6), 0.75)
    salvar('estrela2', estrela(G6), 0.75)
    salvar('estrela3', estrela(C7), 0.75)
    salvar('nivel', nivel())
    salvar('trilha', trilha())
    salvar('pulo', pulo(), 0.7)
    salvar('desbloqueio', desbloqueio(), 0.85)
