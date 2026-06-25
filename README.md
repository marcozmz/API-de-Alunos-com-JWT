# Avaliação 3 — API de Alunos com JWT

## Instalação

```bash
npm install
node index.js
```

O servidor sobe na porta **3000**.

---

## Autenticação

Todos os endpoints de `/alunos` exigem token JWT no header:

```
Authorization: Bearer <token>
```

---

## Endpoints

### POST /register
Cria um usuário no sistema.

**Body:**
```json
{ "username": "admin", "password": "123456" }
```

---

### POST /login
Autentica o usuário e retorna o token JWT.

**Body:**
```json
{ "username": "admin", "password": "123456" }
```

**Resposta:**
```json
{ "token": "eyJ..." }
```

---

### GET /alunos
Retorna todos os alunos cadastrados.

---

### GET /alunos/medias
Retorna nome e média de cada aluno.

---

### GET /alunos/aprovados
Retorna nome e status (`"aprovado"` / `"reprovado"`) de cada aluno. Média ≥ 6 = aprovado.

---

### GET /alunos/:id
Retorna os dados de um aluno específico.

---

### POST /alunos
Cria um aluno. O `id` deve ser fornecido no body.

**Body:**
```json
{ "id": 1, "nome": "Marco", "ra": "SP12345", "nota1": 8.0, "nota2": 7.5 }
```

---

### PUT /alunos/:id
Atualiza os dados de um aluno (campos opcionais).

**Body:**
```json
{ "nota1": 9.0 }
```

---

### DELETE /alunos/:id
Remove um aluno.
