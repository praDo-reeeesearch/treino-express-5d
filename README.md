# Treino Express 5D

Aplicativo Android **100% offline** (Capacitor + Fluid Liquid Glass HUD) para treinos de musculacao express (PPLUL 5 dias) + esteira diaria.

## Estrutura do Projeto

```text
treino-express-5d/
├── .agents/rules/projeto.md                 # Regras permanentes do projeto no Antigravity
├── .github/workflows/build-android-apk.yml  # Build automatico do .apk na nuvem (GitHub Actions)
├── assets/icon.png                          # Icone 1024x1024 do aplicativo Android
├── capacitor.config.json                    # Configuracao Capacitor (webDir: www)
├── package.json                             # Dependencias Capacitor
├── scripts/
│   ├── gerar_manifesto_artes.py             # Gera www/artes-manifest.js + cores dominantes
│   ├── otimizar_artes.py                    # Converte artes JPG/PNG novas para WebP
│   ├── gerar-manifesto-artes.js             # Versao Node.js do gerador
│   └── configure-android.py                 # Aplica icone, tema escuro e modo retrato no Android
└── www/
    ├── index.html                           # Estrutura das telas
    ├── css/styles.css                       # Visual do app
    ├── js/                                  # Codigo por assunto (treino, cardio, ranking...); ordem definida no index.html
    ├── fonts/                               # Fontes locais
    ├── artes-thumbs/                        # Miniaturas da galeria (geradas automaticamente)
    ├── icon.png                             # Favicon / icone 192px
    ├── artes-manifest.js                    # Manifesto automatico das imagens locais
    └── artes/
        ├── black-clover/                    # Dia 1 — Empurrar
        ├── bleach/                          # Dia 2 — Puxar
        ├── inazuma/                         # Dia 3 — Pernas A
        ├── haikyuu/                         # Dia 4 — Superiores
        ├── hxh/                             # Dia 5 — Pernas B
        ├── kaze-ga/                         # Aba Esteira (Modo 1)
        ├── mob-psycho/                      # Aba Esteira (Modo 2)
        └── botafogo/                        # Aba Historico
```

## Como gerar o `.apk` Android sem instalar Android Studio (GitHub Actions)

1. **Adicione as artes** desejadas nas subpastas de `www/artes/` (opcional: rode `python scripts/otimizar_artes.py` para deixa-las mais leves e `python scripts/gerar_manifesto_artes.py` para testar localmente antes).
2. **Crie um repositorio no GitHub** (pode ser **Privado**, e gratuito!) chamado `treino-express-5d`.
3. **Envie esta pasta para o repositorio** (via GitHub Desktop, upload pelo navegador ou `git push` na branch `main`).
4. No GitHub, abra a aba **Actions** → clique em **Build Android APK (Treino Express 5D)** (ele ja roda automaticamente no push, ou clique em **Run workflow**).
5. Ao terminar (~3 minutos), role ate **Artifacts** e baixe **`Treino-Express-5D-APK`**.
6. Descompacte o `.zip`, envie `Treino-Express-5D.apk` para o seu Android e toque para instalar!

> Sempre que adicionar novas artes ou editar o app e enviar para o GitHub, um novo `.apk` atualizado sera gerado automaticamente.
