---
trigger: always_on
---

# Treino Express 5D — Contexto e Regras do Projeto

## Objetivo
Aplicativo móvel Android 100% offline (empacotado via Capacitor a partir de `www/index.html`) para treinos de musculação express + esteira diária, otimizado para uso com uma mão na academia.

## Estrutura de Treino (PPLUL — 5 dias, 4 exercícios/dia, 3 séries)
- **Dia 1 — Empurrar** (Peito, Ombro, Tríceps) — Tema: Black Clover
- **Dia 2 — Puxar** (Costas, Post. Ombro, Bíceps) — Tema: Bleach
- **Dia 3 — Pernas A** (Foco Quadríceps) — Tema: Inazuma Eleven
- **Dia 4 — Superiores** (Express) — Tema: Haikyuu!!
- **Dia 5 — Pernas B** (Foco Posterior e Core) — Tema: Hunter x Hunter
- **Aba Esteira (todos os 5 dias)** — Temas: Kaze ga Tsuyoku Fuiteiru e Mob Psycho 100 (modos Livre, Meta e HIIT, cálculo de velocidade/pace/calorias e campo manual para calorias da Huawei Band 10)
- **Aba Histórico** — Tema: Botafogo (com backup/restauração JSON)

## Regras de UX e Visual (Obrigatórias)
1. **Troca de dias apenas por gesto lateral (swipe):** NÃO usar barra de botões D1–D5; manter apenas 5 tracinhos indicadores discretos.
2. **Artes em tela inteira:** usar as imagens locais da pasta `www/artes/{tema}/` em plano de fundo full-screen com crossfade suave, efeito Ken Burns e paleta de destaque (`--accent`) adaptada à cor dominante de cada imagem.
3. **Visual fluido e limpo:** sem caixas opacas, bordas pesadas ou emojis; superfícies translúcidas finas, divisórias sutis de `1px`, inputs apenas com linha inferior e tipografia numérica moderna (`tabular-nums`) com brilho discreto na cor do tema.
4. **Funcionalidades essenciais:** descanso recomendado explícito por exercício (com cápsula flutuante automática ao marcar série concluída), cronômetro geral da sessão (meta < 35 min), acordeão (1 exercício expandido por vez) e Progressão Dupla automática.
5. **Offline-first:** zero dependências de CDN/links externos.
