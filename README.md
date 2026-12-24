# ✦ PRISMA RIFT — Arena 3D de Invocação

Um RPG mobile tático 3D em estilo anime cel-shaded (formato retrato 9:16), construído com **Three.js**, **TypeScript**, **Vite**, **Firebase Auth + Firestore** e hospedado no **Google Cloud Run**.

🌐 **Jogue ao vivo:** https://prisma-rift-1033153968847.us-west1.run.app

---

## ✨ Funcionalidades

- **Combate Tático 3D em Tempo Real:** Controle com um dedo/mouse para esquivar em slow-motion de telegraphs de chefes (*Esquiva Perfeita* + Prisma), coletar Orbes de Fenda e encadear ataques.
- **Elos de Ressonância 3D (13+ Combos):** Conecte 2 ou 3 criaturas com 100% de Prisma (arrastando ou pressionando `E`) para disparar **Cut-Ins de anime com speedlines, flash, falas de batalha, hit-stop** e **magias 3D reais** (meteoro, tornado de 6 anéis, raios em cadeia, pilares de gelo, feixe solar e vórtice de Over-Summon).
- **12 Criaturas 3D Colecionáveis:** Modelos 3D esculpidos com cel-shading de 4 bandas, contorno cel-ink, 4 estilos de expressão facial anime, armas mágicas flutuantes por função e **Visualizador 3D 360° interativo**.
- **Portal de Invocação (Gacha 3D):** Ritual interativo em Three.js onde o cristal prismático 3D estilhaça em 24 fragmentos, com sistema de Pity transparente (4★ garantido a cada 10, 5★ a cada 60).
- **Progressão de RPG:** Ganhe **Essência** para subir o nível das criaturas (`Nv. 1 → 30`), colete e equipe **6 Relíquias** com efeitos reais em batalha e escolha **Bênçãos da Fenda** roguelike durante a luta.
- **Campanha + 🗼 Torre do Eco Infinita:** Fases com 5 ondas, Escudos de Quebra/Stagger (`+75%` de dano), modo infinito com dificuldade crescente e chefes 3D com mecânicas próprias (**Drakon Solar**, **Arconte de Cristal** com totens curativos, **Soberano da Tempestade**, **Serpente Glacial** e **Golem de Musgo**).
- **Cloud Save:** Login com Google via Firebase Auth e salvamento automático no Firestore.

---

## 🎮 Controles (PC & Celular)

| Ação | Celular (Toque) | PC (Mouse / Teclado) |
|---|---|---|
| Esquivar / Mover / Coletar Orbes | Arrastar criatura | Arrastar criatura |
| Técnica Ativa Única | Toque rápido na criatura ou dock | Teclas `1`–`4` ou clique no dock |
| Elo de Ressonância (Magia 3D) | Ligar 2–3 criaturas 100% Prisma ou botão dourado | Tecla `E` ou arrastar entre aliados |
| Invocar Guardião (Over-Summon) | Arrastar Orbe do Portal (3/3 Elos) | Tecla `Espaço` ou arrastar o Orbe |
| Velocidade de Combate | Botão `1x / 1.5x` | Botão `1x / 1.5x` |

---

## 🛠️ Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Rodar servidor de desenvolvimento (Vite)
npm run dev

# Gerar build de produção (TypeScript + Vite)
npm run build

# Servir build de produção via Express
npm start
```

---

## 📁 Estrutura Principal

```text
src/
├── main.ts                 # Entrypoint da aplicação
├── firebase.ts             # Firebase Auth (Google) & Firestore Cloud Save
├── styles/main.css         # Interface cel-shaded anime responsiva (9:16)
├── ui/app.ts               # Lobby, Portal Gacha, Equipe, Torre do Eco & Modais 3D
└── game/
    ├── types.ts            # Tipos do jogo, RPG, Relíquias e VFX 3D
    ├── data.ts             # 12 criaturas, 6 relíquias, combos, fases e Torre do Eco
    ├── engine.ts           # Loop de batalha, IA de chefes, hit-stop e física 2.5D
    ├── models3d.ts         # Modelos 3D, expressões anime, Ritual 3D e Viewer 360°
    ├── renderer3d.ts       # Arena 3D Three.js, magias 3D, HUD e Cut-In anime
    ├── renderer.ts         # Fallback 2D caso WebGL não esteja disponível
    └── audio.ts            # Sintetizador Web Audio (efeitos de combate e anime)
```

## Colaboração

Consulte o [guia das três IAs](AGENTS.md), o [roteiro 3D](ROADMAP.md) e as [tarefas](TASKS.md).
