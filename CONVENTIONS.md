# CONVENTIONS.md
Read this before writing any code. These rules are fixed — do not change them without telling the group first.

---

## 1. Folder Structure (do not rename or restructure)

```
student-support-llm/
├── backend/
│   ├── main.py
│   ├── llm_client.py
│   ├── config.py
│   └── logs/
│       └── app.log
├── frontend/                  (React + Vite project, NOT a single app.py)
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── ...
│   ├── index.html
│   ├── package.json
│   └── .env
├── tests/
│   └── test_api.py
├── docs/
│   ├── screenshots/
│   └── report.md
├── requirements.txt
├── CONVENTIONS.md
└── README.md
```

---

## 2. Tools Decided (and why)

| Tool | Choice | Why |
|---|---|---|
| Backend framework | FastAPI | Already decided — fast, auto-generates Swagger docs at `/docs`, which the assignment requires screenshots of. |
| Local LLM | Ollama, model `llama3.2:1b` | Smallest, fastest model that still gives sane answers — good for laptops without strong GPUs. Easy to swap later if needed. |
| Frontend | React + Vite | Group already knows React. Vite is the modern standard way to start a React project — much faster to start up than the older "Create React App," and it's what almost everyone uses today. |
| Package manager | npm | Comes installed with Node.js automatically, no extra setup. Avoids mixing npm and yarn lock files between teammates' machines. |
| HTTP client (React → backend) | fetch | Built into the browser/JavaScript already — no extra library to install. Good enough for our simple needs (one POST request). |
| API testing (manual, while building) | Postman | Good for quickly clicking and checking `/health` and `/ask` while developing, and for screenshots in Task 2/3. |
| API testing (required script — Task 5) | pytest | The assignment requires an actual test *script*, not just manual Postman clicks. Pytest gives clean PASS/FAIL output in the terminal — good evidence screenshot. |

---

## 3. Fixed Ports & Names

| Thing            | Value                     |
|------------------|---------------------------|
| Backend (FastAPI)| http://localhost:8000     |
| Ollama (LLM)     | http://localhost:11434    |
| Frontend (React/Vite) | http://localhost:5173 |
| Model name       | llama3.2:1b                |

Do not hardcode these in random places. Backend reads them from `backend/config.py`. Frontend reads the backend URL from `frontend/.env` (`VITE_API_URL=http://localhost:8000`), not typed directly inside components.

---

## 4. CORS (important — React and FastAPI run on different ports)

Because React (port 5173) and FastAPI (port 8000) are different origins, the browser will block requests unless the backend explicitly allows it.

**Backend dev must add this in `main.py`:**
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```
Allowed frontend origin: `http://localhost:5173`

---

## 5. API Contract (fixed — frontend and backend both follow this exactly)

### GET /health
Success (200):
```json
{"status": "ok", "model": "llama3.2:1b"}
```
LLM not reachable (503):
```json
{"status": "error", "detail": "LLM not reachable"}
```

### POST /ask
Request body:
```json
{"question": "How do I register for courses?"}
```
Success (200):
```json
{"answer": "string", "timestamp": "2026-06-25T10:00:00"}
```
Empty question (400):
```json
{"detail": "Question cannot be empty"}
```
Model/LLM down (503):
```json
{"detail": "Model is not running"}
```

**Frontend developers: build against this exact shape, even with a fake/stub response, before the real backend is ready.**

---

## 6. Git Rules

- `main` = stable branch. Nobody pushes directly to `main`.
- Each person works on their own branch (e.g. `backend-dev`, `frontend-dev`, `tests-dev`, `llm-setup`).
- Commit small and often. Do not wait until everything is "done" to commit.
- Push your branch regularly: `git push -u origin your-branch-name`
- When a piece works (even partially), open a **Pull Request** into `main`. Do not wait until the deadline to merge.
- After any merge into `main`, everyone runs `git checkout main && git pull` before continuing work.
- If you must edit a shared file (`requirements.txt`, `config.py`, `.env`), say so in the group chat first.

---

## 7. requirements.txt (backend, Python) — add to this, don't remove others' entries

```
fastapi
uvicorn
requests
python-dotenv
pytest
```

## 8. frontend package.json — installed via npm, not edited by hand
Installed with `npm install` inside `frontend/`. Don't manually add packages without telling the group — extra dependencies should be agreed first.

---

## 9. Naming conventions

- Branch names: `backend-dev`, `frontend-dev`, `tests-dev`, `llm-setup`, `docs-dev`
- Commit messages: short, present tense — e.g. `add /ask endpoint`, `fix empty question handling`
- No spaces in filenames.

---

## 10. Who owns what file (avoid overlapping edits)

| File                     | Owner          |
|--------------------------|----------------|
| backend/main.py          | Backend pair   |
| backend/llm_client.py    | Backend pair   |
| backend/config.py        | Backend pair (shared edits announced) |
| frontend/src/*           | Frontend pair  |
| tests/test_api.py        | Tests person   |
| docs/report.md           | Docs/coordinator |
| README.md                | Docs/coordinator |