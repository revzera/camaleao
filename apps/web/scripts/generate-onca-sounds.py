"""Sintetiza os efeitos do Amigo da Onça e junta no arquivo de sons do app.

Uso (precisa de numpy e ffmpeg): python scripts/generate-onca-sounds.py
Mantém os sons já existentes no começo do arquivo e imprime os tempos pra
colar no SPRITE de lib/hooks/use-game-sounds.ts.
"""
import subprocess
from pathlib import Path
import numpy as np

SR = 44100
FILE = Path(__file__).parent.parent / "public" / "sounds" / "jogo.mp3"
KEEP = 4.3  # segundos do arquivo ocupados pelos sons gerais
rng = np.random.default_rng(7)


def t(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def decay(d, tau): return np.exp(-t(d) / tau)
def sweep(a, b, d): return np.sin(2 * np.pi * np.cumsum(np.geomspace(a, b, int(d * SR))) / SR)
def tone(f, d): return np.sin(2 * np.pi * f * t(d))


def band(x, freq, q=2.0):
    """Passa-banda com frequência que pode variar no tempo."""
    freq = np.broadcast_to(freq, x.shape)
    out, low, bp = np.empty_like(x), 0.0, 0.0
    for i, (s, f) in enumerate(zip(x, 2 * np.sin(np.pi * freq / SR))):
        low += f * bp
        bp += f * (s - low - bp / q)
        out[i] = bp
    return out


def mix(d, *parts):
    out = np.zeros(int(d * SR))
    for at, x, vol in parts:
        i = int(at * SR)
        x = x[: len(out) - i]
        out[i:i + len(x)] += x * vol
    out[-400:] *= np.linspace(1, 0, 400)
    return out / np.abs(out).max() * 0.8


def whoosh(d, a, b): return band(noise(d), np.geomspace(a, b, int(d * SR)), 3) * np.sin(np.pi * t(d) / d) ** 2
def thud(): return sweep(170, 55, 0.18) * decay(0.18, 0.05) + band(noise(0.18), 900) * decay(0.18, 0.012)
def flick(): return band(noise(0.05), 3800, 2) * decay(0.05, 0.011)
def bell(f, d=0.7): return sum(tone(f * k, d) * decay(d, d / (3 + 2 * k)) / k for k in (1, 2.01, 3.02))


def brass(f, d):
    saw = sum(np.sin(2 * np.pi * f * k * t(d)) / k ** 1.4 for k in range(1, 9))
    return saw * np.minimum(1, t(d) / 0.02) * np.minimum(1, (d - t(d)) / 0.06)


def tear(d):
    grain = np.repeat(rng.uniform(0, 1, int(d * 170) + 1) ** 2, SR // 170)
    grain = np.pad(grain, (0, max(0, int(d * SR) - len(grain))))[: int(d * SR)]
    return band(noise(d), np.geomspace(1500, 4200, int(d * SR)), 1.2) * grain


def growl(d):
    f = np.linspace(82, 58, int(d * SR))
    ph = np.cumsum(f) / SR
    src = 2 * (ph % 1) - 1 + 0.7 * noise(d)
    rattle = 0.25 + np.abs(np.sin(2 * np.pi * 13 * t(d))) ** 1.5
    body = band(src, 330, 3) + 0.7 * band(src, 760, 4)
    return body * rattle * np.sin(np.pi * np.minimum(1, t(d) / d)) ** 0.6


def crack(): return noise(0.06) * decay(0.06, 0.008) + band(noise(0.06), 2400, 5) * decay(0.06, 0.015)
def clap(): return band(noise(0.12), 1300, 1.5) * decay(0.12, 0.025)
def heart(): return mix(0.32, (0, sweep(95, 50, 0.13) * decay(0.13, 0.05), 1), (0.15, sweep(85, 45, 0.13) * decay(0.13, 0.05), 0.7))
def pluck(f): return (tone(f, 0.3) + 0.4 * tone(2 * f, 0.3)) * decay(0.3, 0.07)


def flick_to(d): return np.pad(flick(), (0, int(d * SR)))[: int(d * SR)]


def brass_down(f, d):
    """Metal desanimado: a nota escorrega pra baixo."""
    ph = np.cumsum(np.linspace(f, f * 0.94, int(d * SR))) / SR
    saw = sum(np.sin(2 * np.pi * k * ph) / k ** 1.4 for k in range(1, 8))
    return saw * np.minimum(1, t(d) / 0.02) * np.minimum(1, (d - t(d)) / 0.08)


def scribble(d, n):
    """Lápis no papel: vaivém rápido e irregular."""
    return mix(d, *[(i * d / n * 0.92, band(noise(d / n), 3100 if i % 2 else 2300, 2.5) * np.sin(np.pi * t(d / n) * n / d) ** 0.7, 0.6 + 0.4 * (i * 7 % 3) / 2) for i in range(n)])


def creak(d, a, b):
    """Madeira rangendo: estalinhos cada vez mais juntos e mais agudos."""
    ph = np.cumsum(np.geomspace(a, b, int(d * SR))) / SR
    return band((ph % 1 < 0.12) * 1.0 - 0.12, np.geomspace(a * 5, b * 5, int(d * SR)), 6) * np.sin(np.pi * t(d) / d) ** 0.5


def roll():
    d, parts, at = 1.95, [], 0.0
    while at < d - 0.05:
        p = at / d
        hit = band(noise(0.07), 1700, 1) * decay(0.07, 0.02) + tone(95, 0.07) * decay(0.07, 0.03)
        parts.append((at, hit, 0.12 + 0.88 * p ** 1.7))
        at += 0.062 - 0.02 * p
    return mix(d, *parts)


SOUNDS = {
    # Carta voa, bate na mesa e vira.
    "carta": mix(1.05, (0, whoosh(0.45, 500, 2400), 0.8), (0.4, thud(), 1), (0.58, whoosh(0.3, 900, 3000), 0.4), (0.84, flick(), 0.9)),
    "suspense": roll(),
    # Pancada, carta voando até o vencedor e caindo na pilha.
    "leva": mix(1.9, (0, thud(), 1), *[(0, brass(f, 0.4), 0.3) for f in (261.6, 329.6, 392)],
                (0.35, whoosh(0.98, 400, 3200), 0.7), (1.33, thud(), 0.8), (1.34, bell(1046.5, 0.5), 0.35)),
    "rasgou": mix(1.7, (0, thud(), 0.9), (0.35, tear(0.42), 1.3), (1.3, thud(), 0.5), (1.4, thud(), 0.5)),
    "aberto": mix(0.13, (0, sweep(420, 880, 0.12) * decay(0.12, 0.04), 1)),
    "revota": mix(0.75, *[(i * 0.17, brass(f, 0.15), 1) for i, f in enumerate((587.3, 440, 587.3, 440))]),
    "tique": mix(0.09, (0, (tone(1250, 0.09) + 0.5 * tone(1870, 0.09)) * decay(0.09, 0.014), 1)),
    "premio": mix(0.9, (0, bell(659.3), 0.7), (0.1, bell(987.8, 0.8), 0.9)),
    # Coroa caindo, batida metálica, fanfarra e o rosnado da onça.
    "coroa": mix(3.4, (0.1, sweep(1500, 520, 0.8) * np.linspace(0.3, 1, int(0.8 * SR)), 0.22),
                 (0.92, sum(tone(f, 0.6) * decay(0.6, 0.12) for f in (1130, 1790, 2510, 3370)), 0.2), (0.92, thud(), 0.7),
                 (1.15, brass(392, 0.12), 0.4), (1.3, brass(392, 0.12), 0.4),
                 *[(1.45, brass(f, 0.75), 0.24) for f in (261.6, 392, 523.3, 659.3)],
                 (2.1, growl(1.25), 0.75)),
    # Pistas: o vento passa, o gelo estala e fecha com um tinido.
    "congela": mix(2.6, (0, whoosh(1.7, 380, 1500), 1), (0.25, whoosh(1.3, 1100, 2600), 0.55),
                   *[(0.75 + i * 0.055, flick(), 0.5 + 0.1 * (i % 3)) for i in range(7)],
                   (1.12, thud(), 0.7), (1.13, tear(0.22), 0.8), (1.3, bell(1975.5, 1.1), 0.22), (1.42, bell(2637, 1.1), 0.18)),
    # Suga girando, engole e cospe a carta nova.
    "redemoinho": mix(1.6, (0, whoosh(1.15, 300, 2600) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t(1.15))), 1),
                      (0.95, sweep(520, 130, 0.14) * decay(0.14, 0.07), 0.9), (1.2, flick(), 1), (1.2, thud(), 0.6)),
    "bola": mix(1.1, (0, whoosh(0.52, 700, 2600), 0.8), (0, tear(0.5), 0.35), (0.5, thud(), 1.2), (0.95, thud(), 0.45)),
    "espiada": mix(1.8, (0, creak(0.4, 190, 300), 0.6), (0.42, pluck(587.3), 0.6), (0.62, pluck(784), 0.6),
                   (0.95, flick(), 1), (1.01, flick(), 0.8), (1.05, whoosh(0.6, 500, 1500), 0.4)),
    "raio": mix(1.2, (0, tear(0.5) * np.linspace(0.1, 0.6, int(0.5 * SR)), 0.6), (0.55, noise(0.12) * decay(0.12, 0.03), 1),
                (0.55, thud(), 1.2), (0.57, tear(0.5) * decay(0.5, 0.2), 0.9), (0.65, brass(110, 0.45) * decay(0.45, 0.2), 0.25)),
    # Top 10 & Duvido, Quem Sabe Mais?, Bronexão e Na Medida.
    "soco": mix(0.45, (0, whoosh(0.14, 600, 2200), 0.5), (0.13, thud(), 1.2), (0.13, noise(0.05) * decay(0.05, 0.012), 0.6)),
    "coracao": mix(1.2, (0, heart(), 0.8), (0.42, heart(), 0.9), (0.8, crack(), 1), (0.86, bell(1760, 0.3), 0.15)),
    "queda": mix(1.1, (0, crack(), 0.9), (0.09, crack(), 0.7), (0.15, sweep(1400, 320, 0.6) * np.linspace(0.8, 0.4, int(0.6 * SR)), 0.35),
                 (0.8, sweep(420, 140, 0.12) * decay(0.12, 0.05), 1)),
    "bro": mix(0.55, (0, clap(), 1), (0.012, clap(), 0.8), (0, thud(), 1), (0.05, brass(392, 0.25), 0.25), (0.05, brass(523.3, 0.25), 0.25)),
    "crava": mix(0.5, (0, flick(), 1), (0, thud(), 0.9), (0.02, tone(185, 0.45) * np.sin(2 * np.pi * 24 * t(0.45)) * decay(0.45, 0.13), 0.6)),
    # Amigo da Onça e Conversa Fiada.
    "patada": mix(1.0, (0, whoosh(0.3, 500, 2400), 0.8), (0.24, thud(), 1.2), (0.24, clap(), 0.7),
                  *[(0.36 + i * 0.09, tear(0.12), 0.8) for i in range(3)], (0.3, growl(0.65), 0.45)),
    "nariz": mix(1.05, *[(i * 0.32, creak(0.26, 170 + 70 * i, 260 + 110 * i), 0.8 + 0.1 * i) for i in range(3)]),
    "fisgou": mix(0.65, *[(i * 0.035, flick(), 0.5) for i in range(8)], (0.3, pluck(1174.7), 0.8)),
    "fantasia": mix(0.35, (0, whoosh(0.12, 800, 2400), 0.5), (0.08, sweep(260, 620, 0.12) * decay(0.12, 0.05), 1)),
    # Camaleão, Impostor Disfarçado e Quem Sou Eu?.
    "lingua": mix(0.55, (0, sweep(300, 1300, 0.09), 0.6), (0.1, sweep(900, 210, 0.09) * decay(0.09, 0.04), 1), (0.32, sweep(330, 150, 0.16) * decay(0.16, 0.07), 0.7)),
    "disfarce": mix(1.1, (0, crack(), 0.5), (0.1, crack(), 0.6), (0.17, crack(), 0.7), (0.4, crack(), 1.2), (0.4, noise(0.2) * decay(0.2, 0.05), 0.7),
                    *[(0.5 + i * 0.075, bell(f, 0.2), 0.22) for i, f in enumerate((2349, 1760, 2794, 1480, 2093, 1319))]),
    "aureola": mix(0.75, (0, bell(1568, 0.25), 0.7), (0.24, bell(1480, 0.5) + bell(1397, 0.5), 0.45)),
    "testa": mix(0.95, *[(i * 0.05, flick(), 0.35) for i in range(7)], (0.4, whoosh(0.3, 700, 2800), 0.8), (0.72, thud(), 1), (0.73, bell(1046.5, 0.2), 0.3)),
    # A bota velha sai da água.
    "bota": mix(0.75, (0, sweep(240, 760, 0.1) * decay(0.1, 0.06), 1), (0.08, whoosh(0.25, 900, 2600), 0.5), (0.42, pluck(1318.5), 0.25), (0.56, pluck(1174.7), 0.2)),
    # Quem Sabe Mais?: pergunta na mesa, palpite trancado, ficha apostada e carta virando.
    "pergunta": mix(0.8, (0, whoosh(0.32, 500, 2600), 0.7), (0.26, bell(784, 0.4), 0.6), (0.38, bell(1174.7, 0.42), 0.6)),
    "trava": mix(0.24, (0, flick(), 0.9), (0.06, sweep(340, 190, 0.1) * decay(0.1, 0.035), 1), (0.065, crack(), 0.35)),
    "ficha": mix(0.34, *[(at, (tone(f, 0.09) + 0.6 * tone(f * 1.52, 0.09)) * decay(0.09, 0.013) + 0.5 * flick_to(0.09), v)
                         for at, f, v in ((0, 2350, 1), (0.075, 2700, 0.7), (0.125, 2480, 0.45), (0.16, 2600, 0.25))]),
    "vira": mix(0.26, (0, whoosh(0.16, 900, 3200), 0.7), (0.13, flick(), 1), (0.13, thud(), 0.45)),
    # A resposta subindo: uma nota acima da outra a cada palpite que ela passa.
    **{f"sobe{i + 1}": mix(0.32, (0, pluck(f), 1), (0, pluck(f * 1.5), 0.3)) for i, f in enumerate((392, 440, 493.9, 587.3, 659.3, 784))},
    "tambor": mix(1.3, *[(i * 0.052, band(noise(0.07), 1700, 1) * decay(0.07, 0.02) + tone(105, 0.07) * decay(0.07, 0.03), 0.2 + 0.8 * (i / 24) ** 1.5) for i in range(24)]),
    "certa": mix(1.0, (0, thud(), 1), (0, clap(), 0.4), *[(0.02 + i * 0.03, bell(f, 0.8), 0.4) for i, f in enumerate((523.3, 659.3, 784, 1046.5))]),
    "moedas": mix(1.4, *[(0.04 + i * 0.075 + 0.02 * (i % 3), (tone(f, 0.3) + 0.5 * tone(f * 2.76, 0.3)) * decay(0.3, 0.06), 0.9 - 0.04 * i)
                         for i, f in enumerate((1568, 1976, 1760, 2093, 1865, 2349, 1976, 2637, 2217, 2794, 2349, 3136))]),
    # Retornos baixinhos: alguém escreveu, votou, mandou a carta, travou o ponteiro...
    "lapis": 0.55 * mix(0.42, (0, scribble(0.3, 5), 0.8), (0.32, crack(), 0.5)),
    "urna": 0.5 * mix(0.42, (0, whoosh(0.2, 1500, 700), 0.8), (0.2, sweep(230, 150, 0.12) * decay(0.12, 0.05), 1), (0.2, flick(), 0.4)),
    "entrega": 0.5 * mix(0.32, (0, whoosh(0.2, 700, 2600), 0.9), (0.19, flick(), 1), (0.19, thud(), 0.35)),
    "catraca": 0.5 * mix(0.3, *[(i * 0.045, crack(), 0.5 + 0.15 * i) for i in range(4)], (0.18, sweep(420, 300, 0.09) * decay(0.09, 0.035), 0.8)),
    "empilha": 0.5 * mix(0.36, *[(i * 0.05, sweep(260 + 50 * i, 200 + 50 * i, 0.07) * decay(0.07, 0.025), 0.8) for i in range(5)]),
    "chute": 0.5 * mix(0.26, (0, sweep(330, 620, 0.09) * decay(0.09, 0.05), 1), (0.1, sweep(620, 760, 0.09) * decay(0.09, 0.04), 0.7)),
    "errou": 0.5 * mix(0.4, (0, sweep(260, 190, 0.13) * decay(0.13, 0.06), 1), (0.17, sweep(210, 140, 0.18) * decay(0.18, 0.08), 1)),
    "furou": 0.4 * mix(1.35, *[(i * 0.26, brass_down(f, 0.24 if i < 3 else 0.5), 0.8) for i, f in enumerate((311.1, 293.7, 277.2, 261.6))]),
}

if __name__ == "__main__":
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(FILE), "-t", str(KEEP), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    base = np.frombuffer(raw, np.float32)
    out = [np.pad(base, (0, int(4.5 * SR) - len(base)))]
    at = 4.5
    for name, x in SOUNDS.items():
        d = len(x) / SR
        print(f"  {name}: [{round(at * 1000)}, {round(d * 1000)}],")
        gap = 0.25
        out.append(np.pad(x, (0, int((d + gap) * SR) - len(x))))
        at += int((d + gap) * SR) / SR
    data = np.concatenate(out).astype(np.float32).tobytes()
    tmp = FILE.with_suffix(".tmp.mp3")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "96k", str(tmp)],
                   input=data, check=True)
    tmp.replace(FILE)
