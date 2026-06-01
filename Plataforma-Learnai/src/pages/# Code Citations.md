# Code Citations

## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Sal
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Sal
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Sal
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Sal
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Sal
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Sal
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Sal
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Sal
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Salva token e usuário no localStorage
  localStorage.setItem("learnai_token", data.token);
  localStorage.setItem("learnai_user", JSON.stringify(data.user));
  
  // 3. Atualiza estado
  setUser(data.user);
};
```

---

### **5. O que é dotenv?**

**dotenv** = carrega variáveis secretas de um arquivo `.env`

**Por que usar?**
```javascript
// ❌ NUNCA faça isso:
const DB_PASSWORD = "super_secret_123";
const API_KEY = "abc123xyz...";
// Se subir no GitHub, hackers veem!

// ✅ CORRETO:
// Arquivo .env (não sobe no GitHub)
DB_PASSWORD=super_secret_123
API_KEY=abc123xyz...

// No código:
require('dotenv').config();
const password = process.env.DB_PASSWORD;
```

**No seu LearnAI:**
```javascript
// .env (NUNCA sobe no GitHub)
PORT=5000
NODE_ENV=development
DB_URL=mongodb://localhost:27017/learnai
JWT_SECRET=minha_chave_super_secreta_123

// Código
app.listen(process.env.PORT);
```

---

### **6. O que é Nodemon?**

**Nodemon** = reinicia server automaticamente quando você edita arquivo

```bash
# Sem Nodemon (precisa parar e reiniciar):
node server.js
# (edita arquivo)
# Ctrl+C → para
# node server.js → reinicia

# Com Nodemon (automático):
nodemon server.js
# (edita arquivo)
# ← Detecta mudança e reinicia sozinho!
```

**Package.json no seu projeto:**
```json
{
  "scripts": {
    "dev": "nodemon server.js"  ← Usa nodemon em desenvolvimento
  }
}
```

---

## 🎨 **EXPLICAÇÃO DO FRONTEND**

### **1. O que é React?**

**React** = biblioteca JavaScript para criar interfaces interativas

**Conceitos:**
- **Componentes** = pedaços de UI reutilizáveis
- **JSX/TSX** = HTML dentro de JavaScript
- **Props** = dados que passamos entre componentes
- **State** = dados que mudam
- **Re-render** = React redesenha quando algo muda

**Analogia:** React é como LEGO:
- Cada bloco = componente
- Você junta blocos = cria interface
- Se muda um bloco = LEGO redesenha tudo

**Exemplo:**
```typescript
// Componente = função que retorna JSX
const Button = ({ text, onClick }) => {
  return (
    <button onClick={onClick}>
      {text}
    </button>
  );
};

// Usar componente:
<Button text="Clique aqui" onClick={() => alert('Clicou!')} />
```

---

### **2. useState - Gerenciar Estado**

**State** = dados que mudam e fazem React redesenhar

```typescript
import { useState } from 'react';

const Counter = () => {
  // [variável, função para mudar] = useState(valor inicial)
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Contagem: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Aumentar
      </button>
      {/* Ao clicar, setCount(1) → React redesenha → p mostra 1 */}
    </div>
  );
};
```

**Em seu LoginForm:**
```typescript
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");

const handleChange = (e) => {
  setEmail(e.target.value);  // ← Atualiza state
  // ↓ React redesenha input com novo valor
};
```

---

### **3. useEffect - Efeitos Colaterais**

**useEffect** = executa código quando componente monta/atualiza

```typescript
useEffect(() => {
  // Código que roda quando componente monta
  console.log("Componente apareceu na tela!");
  
  // Fazer requisição à API
  fetch('/api/data').then(r => r.json()).then(setData);
}, []); // [] = só roda 1 vez no início
```

**Seu AuthContext usa:**
```typescript
useEffect(() => {
  // Quando app abre, tenta restaurar usuário do localStorage
  const storedUser = localStorage.getItem("learnai_user");
  if (storedUser) {
    setUser(JSON.parse(storedUser));
  }
  setLoading(false);
}, []); // Roda só 1 vez
```

---

### **4. React Router - Navegação SPA**

**React Router** = navegar entre páginas sem recarregar

```typescript
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

const App = () => {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Clica em Link → muda URL → React mostra componente diferente */}
      </Routes>
    </BrowserRouter>
  );
};
```

**Seu App.tsx:**
```typescript
<Route path="/dashboard" element={
  <ProtectedRoute>  {/* Verifica se logado */}
    <Dashboard />
  </ProtectedRoute>
} />
```

---

### **5. Axios - Comunicação com API**

**Axios** = biblioteca para fazer requisições HTTP

```typescript
import axios from 'axios';

// Configurar base URL
const api = axios.create({
  baseURL: "http://localhost:5000"
});

// GET
const dados = await api.get('/api/users');

// POST
await api.post('/api/auth/login', {
  email: "teste@example.com",
  password: "123456"
});

// PUT
await api.put('/api/users/1', { name: "João" });

// DELETE
await api.delete('/api/courses/1');
```

**Seu LearnAI faz requisições assim:**
```typescript
const login = async (email: string, password: string) => {
  try {
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    
    if
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Salva token e usuário no localStorage
  localStorage.setItem("learnai_token", data.token);
  localStorage.setItem("learnai_user", JSON.stringify(data.user));
  
  // 3. Atualiza estado
  setUser(data.user);
};
```

---

### **5. O que é dotenv?**

**dotenv** = carrega variáveis secretas de um arquivo `.env`

**Por que usar?**
```javascript
// ❌ NUNCA faça isso:
const DB_PASSWORD = "super_secret_123";
const API_KEY = "abc123xyz...";
// Se subir no GitHub, hackers veem!

// ✅ CORRETO:
// Arquivo .env (não sobe no GitHub)
DB_PASSWORD=super_secret_123
API_KEY=abc123xyz...

// No código:
require('dotenv').config();
const password = process.env.DB_PASSWORD;
```

**No seu LearnAI:**
```javascript
// .env (NUNCA sobe no GitHub)
PORT=5000
NODE_ENV=development
DB_URL=mongodb://localhost:27017/learnai
JWT_SECRET=minha_chave_super_secreta_123

// Código
app.listen(process.env.PORT);
```

---

### **6. O que é Nodemon?**

**Nodemon** = reinicia server automaticamente quando você edita arquivo

```bash
# Sem Nodemon (precisa parar e reiniciar):
node server.js
# (edita arquivo)
# Ctrl+C → para
# node server.js → reinicia

# Com Nodemon (automático):
nodemon server.js
# (edita arquivo)
# ← Detecta mudança e reinicia sozinho!
```

**Package.json no seu projeto:**
```json
{
  "scripts": {
    "dev": "nodemon server.js"  ← Usa nodemon em desenvolvimento
  }
}
```

---

## 🎨 **EXPLICAÇÃO DO FRONTEND**

### **1. O que é React?**

**React** = biblioteca JavaScript para criar interfaces interativas

**Conceitos:**
- **Componentes** = pedaços de UI reutilizáveis
- **JSX/TSX** = HTML dentro de JavaScript
- **Props** = dados que passamos entre componentes
- **State** = dados que mudam
- **Re-render** = React redesenha quando algo muda

**Analogia:** React é como LEGO:
- Cada bloco = componente
- Você junta blocos = cria interface
- Se muda um bloco = LEGO redesenha tudo

**Exemplo:**
```typescript
// Componente = função que retorna JSX
const Button = ({ text, onClick }) => {
  return (
    <button onClick={onClick}>
      {text}
    </button>
  );
};

// Usar componente:
<Button text="Clique aqui" onClick={() => alert('Clicou!')} />
```

---

### **2. useState - Gerenciar Estado**

**State** = dados que mudam e fazem React redesenhar

```typescript
import { useState } from 'react';

const Counter = () => {
  // [variável, função para mudar] = useState(valor inicial)
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Contagem: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Aumentar
      </button>
      {/* Ao clicar, setCount(1) → React redesenha → p mostra 1 */}
    </div>
  );
};
```

**Em seu LoginForm:**
```typescript
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");

const handleChange = (e) => {
  setEmail(e.target.value);  // ← Atualiza state
  // ↓ React redesenha input com novo valor
};
```

---

### **3. useEffect - Efeitos Colaterais**

**useEffect** = executa código quando componente monta/atualiza

```typescript
useEffect(() => {
  // Código que roda quando componente monta
  console.log("Componente apareceu na tela!");
  
  // Fazer requisição à API
  fetch('/api/data').then(r => r.json()).then(setData);
}, []); // [] = só roda 1 vez no início
```

**Seu AuthContext usa:**
```typescript
useEffect(() => {
  // Quando app abre, tenta restaurar usuário do localStorage
  const storedUser = localStorage.getItem("learnai_user");
  if (storedUser) {
    setUser(JSON.parse(storedUser));
  }
  setLoading(false);
}, []); // Roda só 1 vez
```

---

### **4. React Router - Navegação SPA**

**React Router** = navegar entre páginas sem recarregar

```typescript
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

const App = () => {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Clica em Link → muda URL → React mostra componente diferente */}
      </Routes>
    </BrowserRouter>
  );
};
```

**Seu App.tsx:**
```typescript
<Route path="/dashboard" element={
  <ProtectedRoute>  {/* Verifica se logado */}
    <Dashboard />
  </ProtectedRoute>
} />
```

---

### **5. Axios - Comunicação com API**

**Axios** = biblioteca para fazer requisições HTTP

```typescript
import axios from 'axios';

// Configurar base URL
const api = axios.create({
  baseURL: "http://localhost:5000"
});

// GET
const dados = await api.get('/api/users');

// POST
await api.post('/api/auth/login', {
  email: "teste@example.com",
  password: "123456"
});

// PUT
await api.put('/api/users/1', { name: "João" });

// DELETE
await api.delete('/api/courses/1');
```

**Seu LearnAI faz requisições assim:**
```typescript
const login = async (email: string, password: string) => {
  try {
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    
    if
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Salva token e usuário no localStorage
  localStorage.setItem("learnai_token", data.token);
  localStorage.setItem("learnai_user", JSON.stringify(data.user));
  
  // 3. Atualiza estado
  setUser(data.user);
};
```

---

### **5. O que é dotenv?**

**dotenv** = carrega variáveis secretas de um arquivo `.env`

**Por que usar?**
```javascript
// ❌ NUNCA faça isso:
const DB_PASSWORD = "super_secret_123";
const API_KEY = "abc123xyz...";
// Se subir no GitHub, hackers veem!

// ✅ CORRETO:
// Arquivo .env (não sobe no GitHub)
DB_PASSWORD=super_secret_123
API_KEY=abc123xyz...

// No código:
require('dotenv').config();
const password = process.env.DB_PASSWORD;
```

**No seu LearnAI:**
```javascript
// .env (NUNCA sobe no GitHub)
PORT=5000
NODE_ENV=development
DB_URL=mongodb://localhost:27017/learnai
JWT_SECRET=minha_chave_super_secreta_123

// Código
app.listen(process.env.PORT);
```

---

### **6. O que é Nodemon?**

**Nodemon** = reinicia server automaticamente quando você edita arquivo

```bash
# Sem Nodemon (precisa parar e reiniciar):
node server.js
# (edita arquivo)
# Ctrl+C → para
# node server.js → reinicia

# Com Nodemon (automático):
nodemon server.js
# (edita arquivo)
# ← Detecta mudança e reinicia sozinho!
```

**Package.json no seu projeto:**
```json
{
  "scripts": {
    "dev": "nodemon server.js"  ← Usa nodemon em desenvolvimento
  }
}
```

---

## 🎨 **EXPLICAÇÃO DO FRONTEND**

### **1. O que é React?**

**React** = biblioteca JavaScript para criar interfaces interativas

**Conceitos:**
- **Componentes** = pedaços de UI reutilizáveis
- **JSX/TSX** = HTML dentro de JavaScript
- **Props** = dados que passamos entre componentes
- **State** = dados que mudam
- **Re-render** = React redesenha quando algo muda

**Analogia:** React é como LEGO:
- Cada bloco = componente
- Você junta blocos = cria interface
- Se muda um bloco = LEGO redesenha tudo

**Exemplo:**
```typescript
// Componente = função que retorna JSX
const Button = ({ text, onClick }) => {
  return (
    <button onClick={onClick}>
      {text}
    </button>
  );
};

// Usar componente:
<Button text="Clique aqui" onClick={() => alert('Clicou!')} />
```

---

### **2. useState - Gerenciar Estado**

**State** = dados que mudam e fazem React redesenhar

```typescript
import { useState } from 'react';

const Counter = () => {
  // [variável, função para mudar] = useState(valor inicial)
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Contagem: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Aumentar
      </button>
      {/* Ao clicar, setCount(1) → React redesenha → p mostra 1 */}
    </div>
  );
};
```

**Em seu LoginForm:**
```typescript
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");

const handleChange = (e) => {
  setEmail(e.target.value);  // ← Atualiza state
  // ↓ React redesenha input com novo valor
};
```

---

### **3. useEffect - Efeitos Colaterais**

**useEffect** = executa código quando componente monta/atualiza

```typescript
useEffect(() => {
  // Código que roda quando componente monta
  console.log("Componente apareceu na tela!");
  
  // Fazer requisição à API
  fetch('/api/data').then(r => r.json()).then(setData);
}, []); // [] = só roda 1 vez no início
```

**Seu AuthContext usa:**
```typescript
useEffect(() => {
  // Quando app abre, tenta restaurar usuário do localStorage
  const storedUser = localStorage.getItem("learnai_user");
  if (storedUser) {
    setUser(JSON.parse(storedUser));
  }
  setLoading(false);
}, []); // Roda só 1 vez
```

---

### **4. React Router - Navegação SPA**

**React Router** = navegar entre páginas sem recarregar

```typescript
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

const App = () => {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Clica em Link → muda URL → React mostra componente diferente */}
      </Routes>
    </BrowserRouter>
  );
};
```

**Seu App.tsx:**
```typescript
<Route path="/dashboard" element={
  <ProtectedRoute>  {/* Verifica se logado */}
    <Dashboard />
  </ProtectedRoute>
} />
```

---

### **5. Axios - Comunicação com API**

**Axios** = biblioteca para fazer requisições HTTP

```typescript
import axios from 'axios';

// Configurar base URL
const api = axios.create({
  baseURL: "http://localhost:5000"
});

// GET
const dados = await api.get('/api/users');

// POST
await api.post('/api/auth/login', {
  email: "teste@example.com",
  password: "123456"
});

// PUT
await api.put('/api/users/1', { name: "João" });

// DELETE
await api.delete('/api/courses/1');
```

**Seu LearnAI faz requisições assim:**
```typescript
const login = async (email: string, password: string) => {
  try {
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    
    if
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Salva token e usuário no localStorage
  localStorage.setItem("learnai_token", data.token);
  localStorage.setItem("learnai_user", JSON.stringify(data.user));
  
  // 3. Atualiza estado
  setUser(data.user);
};
```

---

### **5. O que é dotenv?**

**dotenv** = carrega variáveis secretas de um arquivo `.env`

**Por que usar?**
```javascript
// ❌ NUNCA faça isso:
const DB_PASSWORD = "super_secret_123";
const API_KEY = "abc123xyz...";
// Se subir no GitHub, hackers veem!

// ✅ CORRETO:
// Arquivo .env (não sobe no GitHub)
DB_PASSWORD=super_secret_123
API_KEY=abc123xyz...

// No código:
require('dotenv').config();
const password = process.env.DB_PASSWORD;
```

**No seu LearnAI:**
```javascript
// .env (NUNCA sobe no GitHub)
PORT=5000
NODE_ENV=development
DB_URL=mongodb://localhost:27017/learnai
JWT_SECRET=minha_chave_super_secreta_123

// Código
app.listen(process.env.PORT);
```

---

### **6. O que é Nodemon?**

**Nodemon** = reinicia server automaticamente quando você edita arquivo

```bash
# Sem Nodemon (precisa parar e reiniciar):
node server.js
# (edita arquivo)
# Ctrl+C → para
# node server.js → reinicia

# Com Nodemon (automático):
nodemon server.js
# (edita arquivo)
# ← Detecta mudança e reinicia sozinho!
```

**Package.json no seu projeto:**
```json
{
  "scripts": {
    "dev": "nodemon server.js"  ← Usa nodemon em desenvolvimento
  }
}
```

---

## 🎨 **EXPLICAÇÃO DO FRONTEND**

### **1. O que é React?**

**React** = biblioteca JavaScript para criar interfaces interativas

**Conceitos:**
- **Componentes** = pedaços de UI reutilizáveis
- **JSX/TSX** = HTML dentro de JavaScript
- **Props** = dados que passamos entre componentes
- **State** = dados que mudam
- **Re-render** = React redesenha quando algo muda

**Analogia:** React é como LEGO:
- Cada bloco = componente
- Você junta blocos = cria interface
- Se muda um bloco = LEGO redesenha tudo

**Exemplo:**
```typescript
// Componente = função que retorna JSX
const Button = ({ text, onClick }) => {
  return (
    <button onClick={onClick}>
      {text}
    </button>
  );
};

// Usar componente:
<Button text="Clique aqui" onClick={() => alert('Clicou!')} />
```

---

### **2. useState - Gerenciar Estado**

**State** = dados que mudam e fazem React redesenhar

```typescript
import { useState } from 'react';

const Counter = () => {
  // [variável, função para mudar] = useState(valor inicial)
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Contagem: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Aumentar
      </button>
      {/* Ao clicar, setCount(1) → React redesenha → p mostra 1 */}
    </div>
  );
};
```

**Em seu LoginForm:**
```typescript
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");

const handleChange = (e) => {
  setEmail(e.target.value);  // ← Atualiza state
  // ↓ React redesenha input com novo valor
};
```

---

### **3. useEffect - Efeitos Colaterais**

**useEffect** = executa código quando componente monta/atualiza

```typescript
useEffect(() => {
  // Código que roda quando componente monta
  console.log("Componente apareceu na tela!");
  
  // Fazer requisição à API
  fetch('/api/data').then(r => r.json()).then(setData);
}, []); // [] = só roda 1 vez no início
```

**Seu AuthContext usa:**
```typescript
useEffect(() => {
  // Quando app abre, tenta restaurar usuário do localStorage
  const storedUser = localStorage.getItem("learnai_user");
  if (storedUser) {
    setUser(JSON.parse(storedUser));
  }
  setLoading(false);
}, []); // Roda só 1 vez
```

---

### **4. React Router - Navegação SPA**

**React Router** = navegar entre páginas sem recarregar

```typescript
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

const App = () => {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Clica em Link → muda URL → React mostra componente diferente */}
      </Routes>
    </BrowserRouter>
  );
};
```

**Seu App.tsx:**
```typescript
<Route path="/dashboard" element={
  <ProtectedRoute>  {/* Verifica se logado */}
    <Dashboard />
  </ProtectedRoute>
} />
```

---

### **5. Axios - Comunicação com API**

**Axios** = biblioteca para fazer requisições HTTP

```typescript
import axios from 'axios';

// Configurar base URL
const api = axios.create({
  baseURL: "http://localhost:5000"
});

// GET
const dados = await api.get('/api/users');

// POST
await api.post('/api/auth/login', {
  email: "teste@example.com",
  password: "123456"
});

// PUT
await api.put('/api/users/1', { name: "João" });

// DELETE
await api.delete('/api/courses/1');
```

**Seu LearnAI faz requisições assim:**
```typescript
const login = async (email: string, password: string) => {
  try {
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    
    if
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Salva token e usuário no localStorage
  localStorage.setItem("learnai_token", data.token);
  localStorage.setItem("learnai_user", JSON.stringify(data.user));
  
  // 3. Atualiza estado
  setUser(data.user);
};
```

---

### **5. O que é dotenv?**

**dotenv** = carrega variáveis secretas de um arquivo `.env`

**Por que usar?**
```javascript
// ❌ NUNCA faça isso:
const DB_PASSWORD = "super_secret_123";
const API_KEY = "abc123xyz...";
// Se subir no GitHub, hackers veem!

// ✅ CORRETO:
// Arquivo .env (não sobe no GitHub)
DB_PASSWORD=super_secret_123
API_KEY=abc123xyz...

// No código:
require('dotenv').config();
const password = process.env.DB_PASSWORD;
```

**No seu LearnAI:**
```javascript
// .env (NUNCA sobe no GitHub)
PORT=5000
NODE_ENV=development
DB_URL=mongodb://localhost:27017/learnai
JWT_SECRET=minha_chave_super_secreta_123

// Código
app.listen(process.env.PORT);
```

---

### **6. O que é Nodemon?**

**Nodemon** = reinicia server automaticamente quando você edita arquivo

```bash
# Sem Nodemon (precisa parar e reiniciar):
node server.js
# (edita arquivo)
# Ctrl+C → para
# node server.js → reinicia

# Com Nodemon (automático):
nodemon server.js
# (edita arquivo)
# ← Detecta mudança e reinicia sozinho!
```

**Package.json no seu projeto:**
```json
{
  "scripts": {
    "dev": "nodemon server.js"  ← Usa nodemon em desenvolvimento
  }
}
```

---

## 🎨 **EXPLICAÇÃO DO FRONTEND**

### **1. O que é React?**

**React** = biblioteca JavaScript para criar interfaces interativas

**Conceitos:**
- **Componentes** = pedaços de UI reutilizáveis
- **JSX/TSX** = HTML dentro de JavaScript
- **Props** = dados que passamos entre componentes
- **State** = dados que mudam
- **Re-render** = React redesenha quando algo muda

**Analogia:** React é como LEGO:
- Cada bloco = componente
- Você junta blocos = cria interface
- Se muda um bloco = LEGO redesenha tudo

**Exemplo:**
```typescript
// Componente = função que retorna JSX
const Button = ({ text, onClick }) => {
  return (
    <button onClick={onClick}>
      {text}
    </button>
  );
};

// Usar componente:
<Button text="Clique aqui" onClick={() => alert('Clicou!')} />
```

---

### **2. useState - Gerenciar Estado**

**State** = dados que mudam e fazem React redesenhar

```typescript
import { useState } from 'react';

const Counter = () => {
  // [variável, função para mudar] = useState(valor inicial)
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Contagem: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Aumentar
      </button>
      {/* Ao clicar, setCount(1) → React redesenha → p mostra 1 */}
    </div>
  );
};
```

**Em seu LoginForm:**
```typescript
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");

const handleChange = (e) => {
  setEmail(e.target.value);  // ← Atualiza state
  // ↓ React redesenha input com novo valor
};
```

---

### **3. useEffect - Efeitos Colaterais**

**useEffect** = executa código quando componente monta/atualiza

```typescript
useEffect(() => {
  // Código que roda quando componente monta
  console.log("Componente apareceu na tela!");
  
  // Fazer requisição à API
  fetch('/api/data').then(r => r.json()).then(setData);
}, []); // [] = só roda 1 vez no início
```

**Seu AuthContext usa:**
```typescript
useEffect(() => {
  // Quando app abre, tenta restaurar usuário do localStorage
  const storedUser = localStorage.getItem("learnai_user");
  if (storedUser) {
    setUser(JSON.parse(storedUser));
  }
  setLoading(false);
}, []); // Roda só 1 vez
```

---

### **4. React Router - Navegação SPA**

**React Router** = navegar entre páginas sem recarregar

```typescript
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

const App = () => {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Clica em Link → muda URL → React mostra componente diferente */}
      </Routes>
    </BrowserRouter>
  );
};
```

**Seu App.tsx:**
```typescript
<Route path="/dashboard" element={
  <ProtectedRoute>  {/* Verifica se logado */}
    <Dashboard />
  </ProtectedRoute>
} />
```

---

### **5. Axios - Comunicação com API**

**Axios** = biblioteca para fazer requisições HTTP

```typescript
import axios from 'axios';

// Configurar base URL
const api = axios.create({
  baseURL: "http://localhost:5000"
});

// GET
const dados = await api.get('/api/users');

// POST
await api.post('/api/auth/login', {
  email: "teste@example.com",
  password: "123456"
});

// PUT
await api.put('/api/users/1', { name: "João" });

// DELETE
await api.delete('/api/courses/1');
```

**Seu LearnAI faz requisições assim:**
```typescript
const login = async (email: string, password: string) => {
  try {
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    
    if
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Salva token e usuário no localStorage
  localStorage.setItem("learnai_token", data.token);
  localStorage.setItem("learnai_user", JSON.stringify(data.user));
  
  // 3. Atualiza estado
  setUser(data.user);
};
```

---

### **5. O que é dotenv?**

**dotenv** = carrega variáveis secretas de um arquivo `.env`

**Por que usar?**
```javascript
// ❌ NUNCA faça isso:
const DB_PASSWORD = "super_secret_123";
const API_KEY = "abc123xyz...";
// Se subir no GitHub, hackers veem!

// ✅ CORRETO:
// Arquivo .env (não sobe no GitHub)
DB_PASSWORD=super_secret_123
API_KEY=abc123xyz...

// No código:
require('dotenv').config();
const password = process.env.DB_PASSWORD;
```

**No seu LearnAI:**
```javascript
// .env (NUNCA sobe no GitHub)
PORT=5000
NODE_ENV=development
DB_URL=mongodb://localhost:27017/learnai
JWT_SECRET=minha_chave_super_secreta_123

// Código
app.listen(process.env.PORT);
```

---

### **6. O que é Nodemon?**

**Nodemon** = reinicia server automaticamente quando você edita arquivo

```bash
# Sem Nodemon (precisa parar e reiniciar):
node server.js
# (edita arquivo)
# Ctrl+C → para
# node server.js → reinicia

# Com Nodemon (automático):
nodemon server.js
# (edita arquivo)
# ← Detecta mudança e reinicia sozinho!
```

**Package.json no seu projeto:**
```json
{
  "scripts": {
    "dev": "nodemon server.js"  ← Usa nodemon em desenvolvimento
  }
}
```

---

## 🎨 **EXPLICAÇÃO DO FRONTEND**

### **1. O que é React?**

**React** = biblioteca JavaScript para criar interfaces interativas

**Conceitos:**
- **Componentes** = pedaços de UI reutilizáveis
- **JSX/TSX** = HTML dentro de JavaScript
- **Props** = dados que passamos entre componentes
- **State** = dados que mudam
- **Re-render** = React redesenha quando algo muda

**Analogia:** React é como LEGO:
- Cada bloco = componente
- Você junta blocos = cria interface
- Se muda um bloco = LEGO redesenha tudo

**Exemplo:**
```typescript
// Componente = função que retorna JSX
const Button = ({ text, onClick }) => {
  return (
    <button onClick={onClick}>
      {text}
    </button>
  );
};

// Usar componente:
<Button text="Clique aqui" onClick={() => alert('Clicou!')} />
```

---

### **2. useState - Gerenciar Estado**

**State** = dados que mudam e fazem React redesenhar

```typescript
import { useState } from 'react';

const Counter = () => {
  // [variável, função para mudar] = useState(valor inicial)
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Contagem: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Aumentar
      </button>
      {/* Ao clicar, setCount(1) → React redesenha → p mostra 1 */}
    </div>
  );
};
```

**Em seu LoginForm:**
```typescript
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");

const handleChange = (e) => {
  setEmail(e.target.value);  // ← Atualiza state
  // ↓ React redesenha input com novo valor
};
```

---

### **3. useEffect - Efeitos Colaterais**

**useEffect** = executa código quando componente monta/atualiza

```typescript
useEffect(() => {
  // Código que roda quando componente monta
  console.log("Componente apareceu na tela!");
  
  // Fazer requisição à API
  fetch('/api/data').then(r => r.json()).then(setData);
}, []); // [] = só roda 1 vez no início
```

**Seu AuthContext usa:**
```typescript
useEffect(() => {
  // Quando app abre, tenta restaurar usuário do localStorage
  const storedUser = localStorage.getItem("learnai_user");
  if (storedUser) {
    setUser(JSON.parse(storedUser));
  }
  setLoading(false);
}, []); // Roda só 1 vez
```

---

### **4. React Router - Navegação SPA**

**React Router** = navegar entre páginas sem recarregar

```typescript
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

const App = () => {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Clica em Link → muda URL → React mostra componente diferente */}
      </Routes>
    </BrowserRouter>
  );
};
```

**Seu App.tsx:**
```typescript
<Route path="/dashboard" element={
  <ProtectedRoute>  {/* Verifica se logado */}
    <Dashboard />
  </ProtectedRoute>
} />
```

---

### **5. Axios - Comunicação com API**

**Axios** = biblioteca para fazer requisições HTTP

```typescript
import axios from 'axios';

// Configurar base URL
const api = axios.create({
  baseURL: "http://localhost:5000"
});

// GET
const dados = await api.get('/api/users');

// POST
await api.post('/api/auth/login', {
  email: "teste@example.com",
  password: "123456"
});

// PUT
await api.put('/api/users/1', { name: "João" });

// DELETE
await api.delete('/api/courses/1');
```

**Seu LearnAI faz requisições assim:**
```typescript
const login = async (email: string, password: string) => {
  try {
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    
    if
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Salva token e usuário no localStorage
  localStorage.setItem("learnai_token", data.token);
  localStorage.setItem("learnai_user", JSON.stringify(data.user));
  
  // 3. Atualiza estado
  setUser(data.user);
};
```

---

### **5. O que é dotenv?**

**dotenv** = carrega variáveis secretas de um arquivo `.env`

**Por que usar?**
```javascript
// ❌ NUNCA faça isso:
const DB_PASSWORD = "super_secret_123";
const API_KEY = "abc123xyz...";
// Se subir no GitHub, hackers veem!

// ✅ CORRETO:
// Arquivo .env (não sobe no GitHub)
DB_PASSWORD=super_secret_123
API_KEY=abc123xyz...

// No código:
require('dotenv').config();
const password = process.env.DB_PASSWORD;
```

**No seu LearnAI:**
```javascript
// .env (NUNCA sobe no GitHub)
PORT=5000
NODE_ENV=development
DB_URL=mongodb://localhost:27017/learnai
JWT_SECRET=minha_chave_super_secreta_123

// Código
app.listen(process.env.PORT);
```

---

### **6. O que é Nodemon?**

**Nodemon** = reinicia server automaticamente quando você edita arquivo

```bash
# Sem Nodemon (precisa parar e reiniciar):
node server.js
# (edita arquivo)
# Ctrl+C → para
# node server.js → reinicia

# Com Nodemon (automático):
nodemon server.js
# (edita arquivo)
# ← Detecta mudança e reinicia sozinho!
```

**Package.json no seu projeto:**
```json
{
  "scripts": {
    "dev": "nodemon server.js"  ← Usa nodemon em desenvolvimento
  }
}
```

---

## 🎨 **EXPLICAÇÃO DO FRONTEND**

### **1. O que é React?**

**React** = biblioteca JavaScript para criar interfaces interativas

**Conceitos:**
- **Componentes** = pedaços de UI reutilizáveis
- **JSX/TSX** = HTML dentro de JavaScript
- **Props** = dados que passamos entre componentes
- **State** = dados que mudam
- **Re-render** = React redesenha quando algo muda

**Analogia:** React é como LEGO:
- Cada bloco = componente
- Você junta blocos = cria interface
- Se muda um bloco = LEGO redesenha tudo

**Exemplo:**
```typescript
// Componente = função que retorna JSX
const Button = ({ text, onClick }) => {
  return (
    <button onClick={onClick}>
      {text}
    </button>
  );
};

// Usar componente:
<Button text="Clique aqui" onClick={() => alert('Clicou!')} />
```

---

### **2. useState - Gerenciar Estado**

**State** = dados que mudam e fazem React redesenhar

```typescript
import { useState } from 'react';

const Counter = () => {
  // [variável, função para mudar] = useState(valor inicial)
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Contagem: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Aumentar
      </button>
      {/* Ao clicar, setCount(1) → React redesenha → p mostra 1 */}
    </div>
  );
};
```

**Em seu LoginForm:**
```typescript
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");

const handleChange = (e) => {
  setEmail(e.target.value);  // ← Atualiza state
  // ↓ React redesenha input com novo valor
};
```

---

### **3. useEffect - Efeitos Colaterais**

**useEffect** = executa código quando componente monta/atualiza

```typescript
useEffect(() => {
  // Código que roda quando componente monta
  console.log("Componente apareceu na tela!");
  
  // Fazer requisição à API
  fetch('/api/data').then(r => r.json()).then(setData);
}, []); // [] = só roda 1 vez no início
```

**Seu AuthContext usa:**
```typescript
useEffect(() => {
  // Quando app abre, tenta restaurar usuário do localStorage
  const storedUser = localStorage.getItem("learnai_user");
  if (storedUser) {
    setUser(JSON.parse(storedUser));
  }
  setLoading(false);
}, []); // Roda só 1 vez
```

---

### **4. React Router - Navegação SPA**

**React Router** = navegar entre páginas sem recarregar

```typescript
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

const App = () => {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Clica em Link → muda URL → React mostra componente diferente */}
      </Routes>
    </BrowserRouter>
  );
};
```

**Seu App.tsx:**
```typescript
<Route path="/dashboard" element={
  <ProtectedRoute>  {/* Verifica se logado */}
    <Dashboard />
  </ProtectedRoute>
} />
```

---

### **5. Axios - Comunicação com API**

**Axios** = biblioteca para fazer requisições HTTP

```typescript
import axios from 'axios';

// Configurar base URL
const api = axios.create({
  baseURL: "http://localhost:5000"
});

// GET
const dados = await api.get('/api/users');

// POST
await api.post('/api/auth/login', {
  email: "teste@example.com",
  password: "123456"
});

// PUT
await api.put('/api/users/1', { name: "João" });

// DELETE
await api.delete('/api/courses/1');
```

**Seu LearnAI faz requisições assim:**
```typescript
const login = async (email: string, password: string) => {
  try {
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) throw
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Salva token e usuário no localStorage
  localStorage.setItem("learnai_token", data.token);
  localStorage.setItem("learnai_user", JSON.stringify(data.user));
  
  // 3. Atualiza estado
  setUser(data.user);
};
```

---

### **5. O que é dotenv?**

**dotenv** = carrega variáveis secretas de um arquivo `.env`

**Por que usar?**
```javascript
// ❌ NUNCA faça isso:
const DB_PASSWORD = "super_secret_123";
const API_KEY = "abc123xyz...";
// Se subir no GitHub, hackers veem!

// ✅ CORRETO:
// Arquivo .env (não sobe no GitHub)
DB_PASSWORD=super_secret_123
API_KEY=abc123xyz...

// No código:
require('dotenv').config();
const password = process.env.DB_PASSWORD;
```

**No seu LearnAI:**
```javascript
// .env (NUNCA sobe no GitHub)
PORT=5000
NODE_ENV=development
DB_URL=mongodb://localhost:27017/learnai
JWT_SECRET=minha_chave_super_secreta_123

// Código
app.listen(process.env.PORT);
```

---

### **6. O que é Nodemon?**

**Nodemon** = reinicia server automaticamente quando você edita arquivo

```bash
# Sem Nodemon (precisa parar e reiniciar):
node server.js
# (edita arquivo)
# Ctrl+C → para
# node server.js → reinicia

# Com Nodemon (automático):
nodemon server.js
# (edita arquivo)
# ← Detecta mudança e reinicia sozinho!
```

**Package.json no seu projeto:**
```json
{
  "scripts": {
    "dev": "nodemon server.js"  ← Usa nodemon em desenvolvimento
  }
}
```

---

## 🎨 **EXPLICAÇÃO DO FRONTEND**

### **1. O que é React?**

**React** = biblioteca JavaScript para criar interfaces interativas

**Conceitos:**
- **Componentes** = pedaços de UI reutilizáveis
- **JSX/TSX** = HTML dentro de JavaScript
- **Props** = dados que passamos entre componentes
- **State** = dados que mudam
- **Re-render** = React redesenha quando algo muda

**Analogia:** React é como LEGO:
- Cada bloco = componente
- Você junta blocos = cria interface
- Se muda um bloco = LEGO redesenha tudo

**Exemplo:**
```typescript
// Componente = função que retorna JSX
const Button = ({ text, onClick }) => {
  return (
    <button onClick={onClick}>
      {text}
    </button>
  );
};

// Usar componente:
<Button text="Clique aqui" onClick={() => alert('Clicou!')} />
```

---

### **2. useState - Gerenciar Estado**

**State** = dados que mudam e fazem React redesenhar

```typescript
import { useState } from 'react';

const Counter = () => {
  // [variável, função para mudar] = useState(valor inicial)
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Contagem: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Aumentar
      </button>
      {/* Ao clicar, setCount(1) → React redesenha → p mostra 1 */}
    </div>
  );
};
```

**Em seu LoginForm:**
```typescript
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");

const handleChange = (e) => {
  setEmail(e.target.value);  // ← Atualiza state
  // ↓ React redesenha input com novo valor
};
```

---

### **3. useEffect - Efeitos Colaterais**

**useEffect** = executa código quando componente monta/atualiza

```typescript
useEffect(() => {
  // Código que roda quando componente monta
  console.log("Componente apareceu na tela!");
  
  // Fazer requisição à API
  fetch('/api/data').then(r => r.json()).then(setData);
}, []); // [] = só roda 1 vez no início
```

**Seu AuthContext usa:**
```typescript
useEffect(() => {
  // Quando app abre, tenta restaurar usuário do localStorage
  const storedUser = localStorage.getItem("learnai_user");
  if (storedUser) {
    setUser(JSON.parse(storedUser));
  }
  setLoading(false);
}, []); // Roda só 1 vez
```

---

### **4. React Router - Navegação SPA**

**React Router** = navegar entre páginas sem recarregar

```typescript
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

const App = () => {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Clica em Link → muda URL → React mostra componente diferente */}
      </Routes>
    </BrowserRouter>
  );
};
```

**Seu App.tsx:**
```typescript
<Route path="/dashboard" element={
  <ProtectedRoute>  {/* Verifica se logado */}
    <Dashboard />
  </ProtectedRoute>
} />
```

---

### **5. Axios - Comunicação com API**

**Axios** = biblioteca para fazer requisições HTTP

```typescript
import axios from 'axios';

// Configurar base URL
const api = axios.create({
  baseURL: "http://localhost:5000"
});

// GET
const dados = await api.get('/api/users');

// POST
await api.post('/api/auth/login', {
  email: "teste@example.com",
  password: "123456"
});

// PUT
await api.put('/api/users/1', { name: "João" });

// DELETE
await api.delete('/api/courses/1');
```

**Seu LearnAI faz requisições assim:**
```typescript
const login = async (email: string, password: string) => {
  try {
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) throw new Error("Erro no login");
    
    const data = await response.json();
    setUser(data.user);
    localStorage.setItem("learnai_token", data.token);
  } catch (error) {
    console.error(error);
  }
};
```

---

### **6. TypeScript - Tipagem Segura**

**TypeScript** = JavaScript com tipos

```typescript
// ❌ JavaScript puro (sem tipos):
function add(a, b) {
  return a + b;
}
add("5", 3); // Retorna "53" (string!) ← BUG!

// ✅ TypeScript (com tipos):
function add(a: number, b: number): number {
  return a + b;
}
add("5", 3); // ❌ ERRO em tempo de desenvolvimento!
add(5, 3);   // ✅ OK

// Interfaces para objetos:
interface User {
  id: string;
  name: string;
  email: string;
  xp: number;
}

const user: User = {
  id: "123",
  name: "João",
  email: "joao@example.com",
  xp: 500
};

user.email = 123; // ❌ ERRO! email deve ser string
```

**Em seu projeto:**
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  xp: number;
  level: number;
  coursesCompleted: number;
}

const [user, setUser] = useState<User | null>(null);
// ↑ TypeScript sabe que user pode ser User ou null
```

---

## 📁 **EXPLICAÇÃO LINHA POR LINHA - ARQUIVOS PRINCIPAIS**

### **1. AuthContext.tsx - Gerenciamento Global**

```typescript
// Cria contexto para compartilhar autenticação em toda app
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Componente que envolve a app
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Quando app abre, tenta restaurar usuário
  useEffect(() => {
    const storedUser = localStorage.getItem("learnai_user");
    if (storedUser) {
      setUser(JSON.parse(storedUser)); // Converte string em objeto
    }
    setLoading(false); // Carregamento terminou
  }, []);

  // Função de login
  const login = async (email: string, password: string) => {
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Salva token e usuário no localStorage
  localStorage.setItem("learnai_token", data.token);
  localStorage.setItem("learnai_user", JSON.stringify(data.user));
  
  // 3. Atualiza estado
  setUser(data.user);
};
```

---

### **5. O que é dotenv?**

**dotenv** = carrega variáveis secretas de um arquivo `.env`

**Por que usar?**
```javascript
// ❌ NUNCA faça isso:
const DB_PASSWORD = "super_secret_123";
const API_KEY = "abc123xyz...";
// Se subir no GitHub, hackers veem!

// ✅ CORRETO:
// Arquivo .env (não sobe no GitHub)
DB_PASSWORD=super_secret_123
API_KEY=abc123xyz...

// No código:
require('dotenv').config();
const password = process.env.DB_PASSWORD;
```

**No seu LearnAI:**
```javascript
// .env (NUNCA sobe no GitHub)
PORT=5000
NODE_ENV=development
DB_URL=mongodb://localhost:27017/learnai
JWT_SECRET=minha_chave_super_secreta_123

// Código
app.listen(process.env.PORT);
```

---

### **6. O que é Nodemon?**

**Nodemon** = reinicia server automaticamente quando você edita arquivo

```bash
# Sem Nodemon (precisa parar e reiniciar):
node server.js
# (edita arquivo)
# Ctrl+C → para
# node server.js → reinicia

# Com Nodemon (automático):
nodemon server.js
# (edita arquivo)
# ← Detecta mudança e reinicia sozinho!
```

**Package.json no seu projeto:**
```json
{
  "scripts": {
    "dev": "nodemon server.js"  ← Usa nodemon em desenvolvimento
  }
}
```

---

## 🎨 **EXPLICAÇÃO DO FRONTEND**

### **1. O que é React?**

**React** = biblioteca JavaScript para criar interfaces interativas

**Conceitos:**
- **Componentes** = pedaços de UI reutilizáveis
- **JSX/TSX** = HTML dentro de JavaScript
- **Props** = dados que passamos entre componentes
- **State** = dados que mudam
- **Re-render** = React redesenha quando algo muda

**Analogia:** React é como LEGO:
- Cada bloco = componente
- Você junta blocos = cria interface
- Se muda um bloco = LEGO redesenha tudo

**Exemplo:**
```typescript
// Componente = função que retorna JSX
const Button = ({ text, onClick }) => {
  return (
    <button onClick={onClick}>
      {text}
    </button>
  );
};

// Usar componente:
<Button text="Clique aqui" onClick={() => alert('Clicou!')} />
```

---

### **2. useState - Gerenciar Estado**

**State** = dados que mudam e fazem React redesenhar

```typescript
import { useState } from 'react';

const Counter = () => {
  // [variável, função para mudar] = useState(valor inicial)
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Contagem: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Aumentar
      </button>
      {/* Ao clicar, setCount(1) → React redesenha → p mostra 1 */}
    </div>
  );
};
```

**Em seu LoginForm:**
```typescript
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");

const handleChange = (e) => {
  setEmail(e.target.value);  // ← Atualiza state
  // ↓ React redesenha input com novo valor
};
```

---

### **3. useEffect - Efeitos Colaterais**

**useEffect** = executa código quando componente monta/atualiza

```typescript
useEffect(() => {
  // Código que roda quando componente monta
  console.log("Componente apareceu na tela!");
  
  // Fazer requisição à API
  fetch('/api/data').then(r => r.json()).then(setData);
}, []); // [] = só roda 1 vez no início
```

**Seu AuthContext usa:**
```typescript
useEffect(() => {
  // Quando app abre, tenta restaurar usuário do localStorage
  const storedUser = localStorage.getItem("learnai_user");
  if (storedUser) {
    setUser(JSON.parse(storedUser));
  }
  setLoading(false);
}, []); // Roda só 1 vez
```

---

### **4. React Router - Navegação SPA**

**React Router** = navegar entre páginas sem recarregar

```typescript
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

const App = () => {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Clica em Link → muda URL → React mostra componente diferente */}
      </Routes>
    </BrowserRouter>
  );
};
```

**Seu App.tsx:**
```typescript
<Route path="/dashboard" element={
  <ProtectedRoute>  {/* Verifica se logado */}
    <Dashboard />
  </ProtectedRoute>
} />
```

---

### **5. Axios - Comunicação com API**

**Axios** = biblioteca para fazer requisições HTTP

```typescript
import axios from 'axios';

// Configurar base URL
const api = axios.create({
  baseURL: "http://localhost:5000"
});

// GET
const dados = await api.get('/api/users');

// POST
await api.post('/api/auth/login', {
  email: "teste@example.com",
  password: "123456"
});

// PUT
await api.put('/api/users/1', { name: "João" });

// DELETE
await api.delete('/api/courses/1');
```

**Seu LearnAI faz requisições assim:**
```typescript
const login = async (email: string, password: string) => {
  try {
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) throw new Error("Erro no login");
    
    const data = await response.json();
    setUser(data.user);
    localStorage.setItem("learnai_token", data.token);
  } catch (error) {
    console.error(error);
  }
};
```

---

### **6. TypeScript - Tipagem Segura**

**TypeScript** = JavaScript com tipos

```typescript
// ❌ JavaScript puro (sem tipos):
function add(a, b) {
  return a + b;
}
add("5", 3); // Retorna "53" (string!) ← BUG!

// ✅ TypeScript (com tipos):
function add(a: number, b: number): number {
  return a + b;
}
add("5", 3); // ❌ ERRO em tempo de desenvolvimento!
add(5, 3);   // ✅ OK

// Interfaces para objetos:
interface User {
  id: string;
  name: string;
  email: string;
  xp: number;
}

const user: User = {
  id: "123",
  name: "João",
  email: "joao@example.com",
  xp: 500
};

user.email = 123; // ❌ ERRO! email deve ser string
```

**Em seu projeto:**
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  xp: number;
  level: number;
  coursesCompleted: number;
}

const [user, setUser] = useState<User | null>(null);
// ↑ TypeScript sabe que user pode ser User ou null
```

---

## 📁 **EXPLICAÇÃO LINHA POR LINHA - ARQUIVOS PRINCIPAIS**

### **1. AuthContext.tsx - Gerenciamento Global**

```typescript
// Cria contexto para compartilhar autenticação em toda app
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Componente que envolve a app
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Quando app abre, tenta restaurar usuário
  useEffect(() => {
    const storedUser = localStorage.getItem("learnai_user");
    if (storedUser) {
      setUser(JSON.parse(storedUser)); // Converte string em objeto
    }
    setLoading(false); // Carregamento terminou
  }, []);

  // Função de login
  const login = async (email: string, password: string) => {
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const
```


## License: unknown
https://github.com/haroon8391/MERN-Ecommerce/blob/2dd3bbdfd6e7139af6f80b1a648cb731c636e2bc/frontend/src/Components/Login.jsx

```
Agora vou criar um documento completo para você apresentar o projeto. Deixa eu preparar tudo:

## 🚀 **PROJETO LEARNAI - DOCUMENTAÇÃO COMPLETA**

Criei todo o **LearnAI** para você. Aqui está a documentação que você precisa para **explicar o projeto inteiro** para professor, entrevista ou apresentação.

---

### **📊 ESTRUTURA DO PROJETO**

```
LearnAI/
├── src/
│   ├── components/        # Componentes React reutilizáveis
│   │   ├── Sidebar.tsx    # Menu lateral com navegação
│   │   ├── Navbar.tsx     # Barra superior com info do usuário
│   │   ├── StatsCard.tsx  # Card de estatísticas
│   │   ├── CourseCard.tsx # Card de cursos
│   │   ├── QuizCard.tsx   # Card de quizzes com feedback
│   │   ├── ChatBox.tsx    # Chat com IA
│   │   ├── StudyTimer.tsx # Timer Pomodoro
│   │   └── ProtectedRoute.tsx # Proteção de rotas
│   ├── context/
│   │   └── AuthContext.tsx # Gerenciamento de autenticação
│   ├── pages/             # Páginas completas
│   │   ├── Home.tsx       # Landing page
│   │   ├── Login.tsx      # Página de login
│   │   ├── Register.tsx   # Página de registro
│   │   ├── Dashboard.tsx  # Dashboard principal
│   │   ├── Courses.tsx    # Lista de cursos
│   │   ├── Profile.tsx    # Perfil do usuário
│   │   ├── StudyRoom.tsx  # Sala de estudos
│   │   └── AIChat.tsx     # Chat com IA
│   ├── services/
│   │   └── api.ts         # Configuração Axios
│   ├── styles/            # Estilos CSS
│   ├── App.tsx            # Rotas principais
│   └── main.tsx           # Entrada da aplicação
├── package.json           # Dependências
└── tsconfig.json          # Configuração TypeScript
```

---

## 🎯 **EXPLICAÇÃO DO BACKEND**

### **1. O que é Express?**

**Express** é um framework JavaScript para criar servidores web e APIs REST. Ele funciona como um "intermediário" entre o cliente (seu navegador) e o banco de dados.

**Analogia:** Express é como um garçom em um restaurante:
- Cliente chega (requisição HTTP)
- Garçom anota o pedido (Express recebe)
- Cozinha prepara (lógica do backend)
- Garçom entrega (resposta)

**Como funciona:**
```javascript
// Express cria um servidor
const express = require('express');
const app = express();

// app.use() - executamiddlewares (processam requisições)
app.use(express.json()); // transforma JSON em objeto

// app.post() - define rota
app.post('/api/auth/login', (req, res) => {
  // req = dados que vem do cliente
  // res = resposta que vamos mandar
  res.json({ message: 'Login bem-sucedido' });
});

// Servidor fica escutando
app.listen(5000);
```

**O que você deve saber:**
- `app.use()` = função que roda em TODA requisição (middleware)
- `app.post()` = rota para ENVIAR dados
- `app.get()` = rota para RECEBER dados
- `req` = requisição (dados do cliente)
- `res` = resposta (o que voltamos)

---

### **2. O que é API REST?**

**REST** = Representational State Transfer (forma de organizar APIs)

**Conceitos:**
- **Endpoint** = URL que faz algo (ex: `/api/auth/login`)
- **GET** = PEGA dados do servidor (ler)
- **POST** = ENVIA dados para servidor (criar)
- **PUT** = ATUALIZA dados (editar)
- **DELETE** = REMOVE dados

**Como seu LearnAI usa:**
```
GET    /api/users/profile      → Pega dados do usuário
POST   /api/auth/login         → Faz login
POST   /api/auth/register      → Cria nova conta
PUT    /api/users/xp           → Atualiza XP
DELETE /api/courses/1          → Deleta um curso
```

**JSON Request/Response:**
```javascript
// Cliente ENVIA:
{
  "email": "teste@example.com",
  "password": "123456"
}

// Servidor RESPONDE:
{
  "success": true,
  "user": {
    "id": "123",
    "name": "João",
    "xp": 500
  },
  "token": "abc123xyz..."
}
```

**Status Codes importantes:**
- `200` = OK (sucesso)
- `201` = Created (criado com sucesso)
- `400` = Bad Request (dados inválidos)
- `401` = Unauthorized (sem permissão)
- `404` = Not Found (não existe)
- `500` = Server Error (erro no servidor)

---

### **3. O que é bcrypt?**

**bcrypt** = algoritmo para CRIPTOGRAFAR senhas

**Por que não salvar senha pura?**
```
ERRADO:
usuario = {
  email: "teste@example.com",
  password: "123456"  ← Se hacker roubar DB, vê tudo!
}

CERTO:
usuario = {
  email: "teste@example.com",
  password: "$2b$10$abc123xyz..."  ← Criptografado!
}
```

**Como funciona bcrypt:**

```javascript
const bcrypt = require('bcrypt');

// 1. CRIPTOGRAFAR (salvar no BD)
const senha = "123456";
const senhaHash = await bcrypt.hash(senha, 10);
// salva no BD: $2b$10$N9qo8ucowan...

// 2. VERIFICAR (fazer login)
const usuarioDigitou = "123456";
const senhaNoSistema = "$2b$10$N9qo8ucowan...";

const senhaCorreta = await bcrypt.compare(
  usuarioDigitou,      // o que o usuário digitou
  senhaNoSistema       // o que está no BD
);

if (senhaCorreta) {
  console.log("✅ Login bem-sucedido!");
} else {
  console.log("❌ Senha incorreta!");
}
```

**O "salt" = número aleatório que torna cada hash único**
```
mesma senha, hashes diferentes:
"123456" →  $2b$10$abc...
"123456" →  $2b$10$xyz...  ← Diferente!
```

---

### **4. Fluxo de Autenticação (Login/Registro)**

**REGISTRO:**
```
Cliente clica "Registrar"
    ↓
Frontend envia: { name, email, password }
    ↓
Backend recebe POST /api/auth/register
    ↓
Valida dados (email já existe?)
    ↓
Criptografa senha com bcrypt
    ↓
Salva no BD: { name, email, passwordHash }
    ↓
Gera TOKEN de segurança (JWT)
    ↓
Responde: { success: true, token, user }
    ↓
Frontend salva token no localStorage
    ↓
Usuario faz login automaticamente
```

**LOGIN:**
```
Usuario digita email + senha
    ↓
Frontend envia: { email, password }
    ↓
Backend recebe POST /api/auth/login
    ↓
Procura usuario no BD por email
    ↓
Compara senha digitada com hash no BD (bcrypt.compare)
    ↓
Se correto → Gera token JWT
Se errado → Responde erro 401
    ↓
Frontend armazena token no localStorage
    ↓
Proximas requisições levam o token no header
```

**Seu código AuthContext.tsx faz isso:**
```typescript
const login = async (email: string, password: string) => {
  // 1. Envia para backend
  const response = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  
  // 2. Salva token e usuário no localStorage
  localStorage.setItem("learnai_token", data.token);
  localStorage.setItem("learnai_user", JSON.stringify(data.user));
  
  // 3. Atualiza estado
  setUser(data.user);
};
```

---

### **5. O que é dotenv?**

**dotenv** = carrega variáveis secretas de um arquivo `.env`

**Por que usar?**
```javascript
// ❌ NUNCA faça isso:
const DB_PASSWORD = "super_secret_123";
const API_KEY = "abc123xyz...";
// Se subir no GitHub, hackers veem!

// ✅ CORRETO:
// Arquivo .env (não sobe no GitHub)
DB_PASSWORD=super_secret_123
API_KEY=abc123xyz...

// No código:
require('dotenv').config();
const password = process.env.DB_PASSWORD;
```

**No seu LearnAI:**
```javascript
// .env (NUNCA sobe no GitHub)
PORT=5000
NODE_ENV=development
DB_URL=mongodb://localhost:27017/learnai
JWT_SECRET=minha_chave_super_secreta_123

// Código
app.listen(process.env.PORT);
```

---

### **6. O que é Nodemon?**

**Nodemon** = reinicia server automaticamente quando você edita arquivo

```bash
# Sem Nodemon (precisa parar e reiniciar):
node server.js
# (edita arquivo)
# Ctrl+C → para
# node server.js → reinicia

# Com Nodemon (automático):
nodemon server.js
# (edita arquivo)
# ← Detecta mudança e reinicia sozinho!
```

**Package.json no seu projeto:**
```json
{
  "scripts": {
    "dev": "nodemon server.js"  ← Usa nodemon em desenvolvimento
  }
}
```

---

## 🎨 **EXPLICAÇÃO DO FRONTEND**

### **1. O que é React?**

**React** = biblioteca JavaScript para criar interfaces interativas

**Conceitos:**
- **Componentes** = pedaços de UI reutilizáveis
- **JSX/TSX** = HTML dentro de JavaScript
- **Props** = dados que passamos entre componentes
- **State** = dados que mudam
- **Re-render** = React redesenha quando algo muda

**Analogia:** React é como LEGO:
- Cada bloco = componente
- Você junta blocos = cria interface
- Se muda um bloco = LEGO redesenha tudo

**Exemplo:**
```typescript
// Componente = função que retorna JSX
const Button = ({ text, onClick }) => {
  return (
    <button onClick={onClick}>
      {text}
    </button>
  );
};

// Usar componente:
<Button text="Clique aqui" onClick={() => alert('Clicou!')} />
```

---

### **2. useState - Gerenciar Estado**

**State** = dados que mudam e fazem React redesenhar

```typescript
import { useState } from 'react';

const Counter = () => {
  // [variável, função para mudar] = useState(valor inicial)
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Contagem: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Aumentar
      </button>
      {/* Ao clicar, setCount(1) → React redesenha → p mostra 1 */}
    </div>
  );
};
```

**Em seu LoginForm:**
```typescript
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");

const handleChange = (e) => {
  setEmail(e.target.value);  // ← Atualiza state
  // ↓ React redesenha input com novo valor
};
```

---

### **3. useEffect - Efeitos Colaterais**

**useEffect** = executa código quando componente monta/atualiza

```typescript
useEffect(() => {
  // Código que roda quando componente monta
  console.log("Componente apareceu na tela!");
  
  // Fazer requisição à API
  fetch('/api/data').then(r => r.json()).then(setData);
}, []); // [] = só roda 1 vez no início
```

**Seu AuthContext usa:**
```typescript
useEffect(() => {
  // Quando app abre, tenta restaurar usuário do localStorage
  const storedUser = localStorage.getItem("learnai_user");
  if (storedUser) {
    setUser(JSON.parse(storedUser));
  }
  setLoading(false);
}, []); // Roda só 1 vez
```

---

### **4. React Router - Navegação SPA**

**React Router** = navegar entre páginas sem recarregar

```typescript
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

const App = () => {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* Clica em Link → muda URL → React mostra componente diferente */}
      </Routes>
    </BrowserRouter>
  );
};
```

**Seu App.tsx:**
```typescript
<Route path="/dashboard" element={
  <ProtectedRoute>  {/* Verifica se logado */}
    <Dashboard />
  </ProtectedRoute>
} />
```

---

### **5. Axios - Comunicação com API**

**Axios** = biblioteca para fazer requisições HTTP

```typescript
import axios from 'axios';

// Configurar base URL
const api = axios.create({
  baseURL: "http://localhost:5000"
});

// GET
const dados = await api.get('/api/users');

// POST
await api.post('/api/auth/login', {
  email: "teste@example.com",
  password: "123456"
});

// PUT
await api.put('/api/users/1', { name: "João" });

// DELETE
await api.delete('/api/courses/1');
```

**Seu LearnAI faz requisições assim:**
```typescript
const login = async (email: string, password: string) => {
  try {
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) throw new Error("Erro no login");
    
    const data = await response.json();
    setUser(data.user);
    localStorage.setItem("learnai_token", data.token);
  } catch (error) {
    console.error(error);
  }
};
```

---

### **6. TypeScript - Tipagem Segura**

**TypeScript** = JavaScript com tipos

```typescript
// ❌ JavaScript puro (sem tipos):
function add(a, b) {
  return a + b;
}
add("5", 3); // Retorna "53" (string!) ← BUG!

// ✅ TypeScript (com tipos):
function add(a: number, b: number): number {
  return a + b;
}
add("5", 3); // ❌ ERRO em tempo de desenvolvimento!
add(5, 3);   // ✅ OK

// Interfaces para objetos:
interface User {
  id: string;
  name: string;
  email: string;
  xp: number;
}

const user: User = {
  id: "123",
  name: "João",
  email: "joao@example.com",
  xp: 500
};

user.email = 123; // ❌ ERRO! email deve ser string
```

**Em seu projeto:**
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  xp: number;
  level: number;
  coursesCompleted: number;
}

const [user, setUser] = useState<User | null>(null);
// ↑ TypeScript sabe que user pode ser User ou null
```

---

## 📁 **EXPLICAÇÃO LINHA POR LINHA - ARQUIVOS PRINCIPAIS**

### **1. AuthContext.tsx - Gerenciamento Global**

```typescript
// Cria contexto para compartilhar autenticação em toda app
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Componente que envolve a app
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Quando app abre, tenta restaurar usuário
  useEffect(() => {
    const storedUser = localStorage.getItem("learnai_user");
    if (storedUser) {
      setUser(JSON.parse(storedUser)); // Converte string em objeto
    }
    setLoading(false); // Carregamento terminou
  }, []);

  // Função de login
  const login = async (email: string, password: string) => {
    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const
```

