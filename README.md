# Décodeur de format viral

Comprends pourquoi un format vidéo fonctionne et adapte-le à ta niche — sans copier.

## Pré-requis

- [Node.js](https://nodejs.org/) (v18+)
- Une clé API Anthropic → [console.anthropic.com](https://console.anthropic.com/settings/keys)

## Lancer en local

```bash
npm install
npm run dev
```

Ouvre http://localhost:5173, entre ta clé API, c'est prêt.

## Déployer gratuitement (GitHub + Vercel)

### 1. Crée un repo GitHub

- Va sur [github.com/new](https://github.com/new)
- Nom : `decodeur-format-viral`
- Visibilité : Public ou Private
- Clique **Create repository**

### 2. Pousse le code

```bash
cd decodeur-format-viral
git init
git add .
git commit -m "initial commit"
git branch -M main
git remote add origin https://github.com/TON-USERNAME/decodeur-format-viral.git
git push -u origin main
```

### 3. Déploie sur Vercel (gratuit)

- Va sur [vercel.com](https://vercel.com) et connecte-toi avec GitHub
- Clique **Add New → Project**
- Sélectionne ton repo `decodeur-format-viral`
- Framework : Vite (détecté automatiquement)
- Clique **Deploy**
- En 30 secondes tu as une URL publique (ex. `decodeur-format-viral.vercel.app`)

Chaque `git push` redéploiera automatiquement.

## Fonctionnement

L'app appelle l'API Claude directement depuis le navigateur. La clé API est stockée en `sessionStorage` (disparaît quand tu fermes l'onglet) et n'est jamais envoyée ailleurs qu'à l'API Anthropic.
