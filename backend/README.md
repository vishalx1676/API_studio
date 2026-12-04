# API Studio Backend

Express + MongoDB REST API. See the root README for setup.

```bash
cp .env.example .env
npm install
npm run dev
```

The API uses JWT bearer authentication. History records are always queried with the authenticated user's ID. Do not commit `.env`.
