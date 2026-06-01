# GUIA DE APRESENTAÇÃO - PLATAFORMA LEARNAI (VERSÃO SIMPLIFICADA)
## Preparação para Apresentação Técnica Individual
### Disciplina: Desenvolvimento de Sistemas com Banco de Dados

---

# 1. EXPLICAÇÃO COMPLETA DO PROJETO

## 1.1 Objetivo do Sistema

A **Plataforma LearnAI** é um sistema de ensino a distância (EAD) com gamificação integrada. O objetivo principal é proporcionar uma experiência de aprendizado interativa onde os usuários podem:

- Acessar cursos de programação, design e inteligência artificial
- Assistir aulas em vídeo com conteúdo textual complementar
- Acompanhar seu progresso de aprendizado
- Ganhar pontos de experiência (XP) ao completar aulas
- Subir de nível e manter sequência de estudos (streak)
- Visualizar estatísticas detalhadas de desempenho

## 1.2 Como o Sistema Funciona

**Arquitetura Cliente-Servidor:**

```
┌─────────────────┐         HTTP/JSON          ┌─────────────────┐
│   Frontend      │ ◄──────────────────────► │    Backend      │
│   (React)       │                           │   (Node.js)     │
└─────────────────┘                           └─────────────────┘
                                                        │
                                                        │ MySQL
                                                        ▼
                                              ┌─────────────────┐
                                              │  Banco de Dados │
                                              │   (learnai)     │
                                              └─────────────────┘
```

**Fluxo de Dados:**

1. **Usuário acessa o sistema** → Frontend React carrega a aplicação
2. **Login/Registro** → Frontend envia credenciais para Backend → Backend valida no MySQL → Backend gera token JWT → Frontend armazena token
3. **Navegação protegida** → Frontend envia token em cada requisição → Middleware de autenticação valida token → Backend processa requisição
4. **Acesso aos cursos** → Frontend solicita cursos → Backend consulta MySQL → Backend retorna dados com progresso calculado → Frontend exibe
5. **Conclusão de aula** → Frontend envia requisição → Backend registra progresso → Backend calcula XP → Backend atualiza streak → Frontend exibe feedback

## 1.3 Comunicação Frontend-Backend-Banco

**Frontend (React/TypeScript):**
- Base URL: `http://localhost:5000`
- Biblioteca: Axios para requisições HTTP
- Autenticação: Token JWT no header `Authorization`
- Formato de dados: JSON

**Backend (Node.js/Express):**
- Porta: 5000
- Framework: Express.js
- Middleware: CORS para permitir requisições do frontend
- Autenticação: JWT com middleware customizado
- Upload: Multer para avatares

**Banco de Dados (MySQL):**
- Host: localhost
- Banco: learnai
- Driver: mysql2
- Conexão: Conexão direta

---

# 2. BANCO DE DADOS - ANÁLISE DETALHADA

## 2.1 Estrutura Geral

O banco de dados `learnai` possui **5 tabelas** principais:

1. **users** - Usuários/Estudantes
2. **courses** - Cursos disponíveis
3. **lessons** - Aulas dos cursos
4. **user_lesson_progress** - Progresso por aula
5. **user_xp_history** - Histórico de ganhos de XP

## 2.2 Tabelas Detalhadas

### TABELA: users

**Finalidade:** Armazena informações dos estudantes/usuarios da plataforma.

| Campo | Tipo | PK/FK | Descrição | Motivo da Escolha |
|-------|------|-------|-----------|-------------------|
| id | INT | PK | Identificador único do usuário | Auto-incremento garante unicidade |
| name | VARCHAR(255) | - | Nome completo do usuário | Tamanho suficiente para nomes completos |
| email | VARCHAR(255) | UNIQUE | E-mail do usuário (único) | UNIQUE impede duplicidade de cadastro |
| password | VARCHAR(255) | - | Senha criptografada (bcrypt) | Armazena hash, não senha em texto plano |
| avatar_url | VARCHAR(255) | NULL | URL da foto de perfil | NULL permite usuário sem avatar |
| level | INT | DEFAULT 1 | Nível do usuário (gamificação) | INT permite cálculo de níveis |
| xp | INT | DEFAULT 0 | Pontos de experiência acumulados | INT para acumular pontos |
| streak_days | INT | DEFAULT 0 | Dias consecutivos de estudo | INT para contar dias |
| last_study_date | DATE | NULL | Data do último estudo | DATE permite cálculo de streak |
| created_at | TIMESTAMP | DEFAULT | Data/hora de criação | TIMESTAMP registra automaticamente |

**Chave Primária:** `id`
**Chaves Estrangeiras:** Nenhuma
**Índices:** UNIQUE em `email`

---

### TABELA: courses

**Finalidade:** Armazena os cursos disponíveis na plataforma.

| Campo | Tipo | PK/FK | Descrição | Motivo da Escolha |
|-------|------|-------|-----------|-------------------|
| id | INT | PK | Identificador único do curso | Auto-incremento |
| title | VARCHAR(255) | NOT NULL | Título do curso | Obrigatório para identificação |
| description | TEXT | NOT NULL | Descrição detalhada | TEXT permite descrições longas |
| category | ENUM | NOT NULL | Categoria (Programacao, Design, IA) | ENUM garante valores válidos |
| icon_url | VARCHAR(255) | NULL | URL do ícone/emoji do curso | NULL permite curso sem ícone |
| is_free | BOOLEAN | DEFAULT TRUE | Se o curso é gratuito | BOOLEAN para flag simples |
| total_lessons | INT | DEFAULT 0 | Total de aulas do curso | Atualizado dinamicamente |
| created_at | TIMESTAMP | DEFAULT | Data/hora de criação | TIMESTAMP automático |

**Chave Primária:** `id`
**Chaves Estrangeiras:** Nenhuma
**Relacionamento:** Um curso pode ter muitas aulas (1:N)

---

### TABELA: lessons

**Finalidade:** Armazena as aulas individuais de cada curso.

| Campo | Tipo | PK/FK | Descrição | Motivo da Escolha |
|-------|------|-------|-----------|-------------------|
| id | INT | PK | Identificador único da aula | Auto-incremento |
| course_id | INT | FK | ID do curso pertencente | FK para courses |
| title | VARCHAR(255) | NOT NULL | Título da aula | Obrigatório |
| description | TEXT | NOT NULL | Descrição da aula | TEXT para descrições longas |
| video_url | VARCHAR(255) | NULL | URL do vídeo (YouTube embed) | NULL permite aula sem vídeo |
| duration_seconds | INT | DEFAULT 0 | Duração em segundos | INT para cálculos de tempo |
| order_index | INT | NOT NULL | Ordem da aula no curso | Define sequência |
| content_text | TEXT | NOT NULL | Conteúdo textual da aula | TEXT para conteúdo longo |
| created_at | TIMESTAMP | DEFAULT | Data/hora de criação | TIMESTAMP automático |

**Chave Primária:** `id`
**Chave Estrangeira:** `course_id` → `courses(id)` ON DELETE CASCADE
**Relacionamento:** Muitas aulas pertencem a um curso (N:1)

---

### TABELA: user_lesson_progress

**Finalidade:** Rastreia o progresso de cada usuário em cada aula.

| Campo | Tipo | PK/FK | Descrição | Motivo da Escolha |
|-------|------|-------|-----------|-------------------|
| id | INT | PK | Identificador único | Auto-incremento |
| user_id | INT | FK | ID do usuário | FK para users |
| lesson_id | INT | FK | ID da aula | FK para lessons |
| watched_seconds | INT | DEFAULT 0 | Segundos assistidos | Para rastrear progresso parcial |
| completed | BOOLEAN | DEFAULT FALSE | Se a aula foi concluída | BOOLEAN para status simples |
| completed_at | DATETIME | NULL | Data/hora de conclusão | NULL permite não concluído |

**Chave Primária:** `id`
**Chaves Estrangeiras:** 
- `user_id` → `users(id)` ON DELETE CASCADE
- `lesson_id` → `lessons(id)` ON DELETE CASCADE
**Índice Único:** `UNIQUE KEY unique_user_lesson (user_id, lesson_id)`
**Motivo do Índice Único:** Impede que o mesmo usuário tenha múltiplos registros para a mesma aula

---

### TABELA: user_xp_history

**Finalidade:** Histórico de todos os ganhos de XP do usuário.

| Campo | Tipo | PK/FK | Descrição | Motivo da Escolha |
|-------|------|-------|-----------|-------------------|
| id | INT | PK | Identificador único | Auto-incremento |
| user_id | INT | FK | ID do usuário | FK para users |
| xp_gained | INT | NOT NULL | Quantidade de XP ganha | INT para valores positivos |
| reason | VARCHAR(255) | NOT NULL | Motivo do ganho | Descreve a ação |
| created_at | TIMESTAMP | DEFAULT | Data/hora do ganho | TIMESTAMP automático |

**Chave Primária:** `id`
**Chave Estrangeira:** `user_id` → `users(id)` ON DELETE CASCADE
**Relacionamento:** Muitos registros de XP para um usuário (N:1)

---

# 3. RELACIONAMENTOS

## 3.1 Relacionamento 1 para Muitos (1:N)

**Explicação Simples:**
Um registro de uma tabela pode estar relacionado com vários registros de outra tabela, mas cada registro da segunda tabela pertence a apenas um registro da primeira.

**Exemplo no Projeto: courses ↔ lessons**

- **Um curso** pode ter **muitas aulas**
- **Uma aula** pertence a **apenas um curso**

**Implementação:**
```sql
-- Tabela courses (lado 1)
CREATE TABLE courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  -- ...
);

-- Tabela lessons (lado N)
CREATE TABLE lessons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  -- ...
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);
```

**Explicação Técnica:**
- A FK `course_id` na tabela `lessons` aponta para a PK `id` da tabela `courses`
- `ON DELETE CASCADE`: Se um curso for deletado, todas as aulas relacionadas são automaticamente deletadas
- Isso garante integridade referencial

**Outros Exemplos 1:N no Projeto:**
- users ↔ user_lesson_progress (um usuário tem muitos registros de progresso)
- users ↔ user_xp_history (um usuário tem muitos registros de XP)

---

## 3.2 Relacionamento Muitos para Muitos (N:N)

**Explicação Simples:**
Vários registros de uma tabela podem estar relacionados com vários registros de outra tabela, e vice-versa. Isso requer uma tabela intermediária.

**Exemplo no Projeto: users ↔ lessons**

- **Um usuário** pode assistir **muitas aulas**
- **Uma aula** pode ser assistida por **muitos usuários**

**Implementação:**
```sql
-- Tabela users
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  -- ...
);

-- Tabela lessons
CREATE TABLE lessons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  -- ...
);

-- Tabela intermediária user_lesson_progress
CREATE TABLE user_lesson_progress (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  lesson_id INT NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  -- ...
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_lesson (user_id, lesson_id)
);
```

**Explicação Técnica:**
- A tabela `user_lesson_progress` é a tabela intermediária (junction table)
- Possui duas FKs: uma para `users` e uma para `lessons`
- `UNIQUE KEY (user_id, lesson_id)` garante que o mesmo usuário não tenha múltiplos registros para a mesma aula
- `ON DELETE CASCADE` em ambas FKs: Se um usuário ou aula for deletado, os registros de progresso são automaticamente removidos

**Por que não é 1:N direto?**
Se fosse 1:N direto (adicionando `user_id` em `lessons`), uma aula só poderia pertencer a um usuário. Com a tabela intermediária, múltiplos usuários podem ter progresso na mesma aula.

---

# 4. BACKEND - ANÁLISE DETALHADA

## 4.1 Conexão com MySQL

**Arquivo:** `backend/server/server/src/database/db.js`

```javascript
const mysql = require("mysql2");

const connection = mysql.createConnection({
  host: process.env.DB_HOST,        // localhost
  user: process.env.DB_USER,        // root
  password: process.env.DB_PASSWORD,// senha do MySQL
  database: process.env.DB_NAME,    // learnai
});

connection.connect((err) => {
  if (err) {
    console.log(err);
  } else {
    console.log("MySQL conectado");
  }
});

module.exports = connection;
```

**Como Funciona:**
1. Importa o driver `mysql2`
2. Cria uma conexão usando credenciais do arquivo `.env`
3. Tenta conectar e loga sucesso ou erro
4. Exporta a conexão para uso em outros arquivos

**Variáveis de Ambiente (.env):**
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=4323430p
DB_NAME=learnai
JWT_SECRET=learnai_secret
```

---

## 4.2 Estrutura de Rotas

**Arquivo Principal:** `backend/server/server/src/app.js`

```javascript
const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const courseRoutes = require("./routes/courseRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(cors());                          // Habilita CORS
app.use(express.json());                  // Parse de JSON
app.use("/uploads", express.static(path.join(__dirname, "../uploads"))); // Arquivos estáticos

app.use("/auth", authRoutes);             // /auth/register, /auth/login
app.use("/api", courseRoutes);            // /api/courses, /api/courses/:id
app.use("/api", userRoutes);              // /api/user/stats, /api/user/profile

app.listen(process.env.PORT, () => {
  console.log("Servidor rodando");
});
```

**Como as Rotas Funcionam:**

1. **Middleware CORS:** Permite que o frontend (localhost:5173) acesse o backend (localhost:5000)
2. **Middleware express.json():** Converte o corpo das requisições para JSON
3. **Middleware static:** Serve arquivos estáticos (avatares) em `/uploads`
4. **Rotas agrupadas:** Usa prefixos para organizar endpoints
   - `/auth` - Autenticação (login, registro)
   - `/api` - Endpoints de usuários e cursos

---

## 4.3 Estrutura da API

**Padrão MVC (Model-View-Controller):**

```
src/
├── app.js              # Entry point, configuração do Express
├── database/           # Conexão e schema do banco
│   ├── db.js          # Conexão MySQL
│   ├── init_db.js     # Inicialização do banco
│   └── schema.sql     # Estrutura das tabelas
├── models/            # Lógica de acesso a dados
│   ├── User.js        # Operações com usuários
│   ├── Course.js      # Operações com cursos
│   └── Progress.js    # Operações com progresso
├── controllers/       # Lógica de negócio
│   ├── authController.js    # Login, registro
│   ├── userController.js    # Perfil, avatar
│   └── courseController.js   # Cursos, aulas
├── routes/           # Definição de endpoints
│   ├── authRoutes.js
│   ├── userRoutes.js
│   └── courseRoutes.js
└── middlewares/      # Funções intermediárias
    └── auth.js        # Validação de token usuário
```

**Responsabilidade de Cada Camada:**

- **Models:** Acessam o banco de dados, executam queries SQL
- **Controllers:** Recebem requisições, chamam models, retornam respostas
- **Routes:** Definem endpoints HTTP, aplicam middlewares, chamam controllers
- **Middlewares:** Executam lógica antes dos controllers (autenticação, validação)

---

## 4.4 Fluxo de Dados (Entrada e Saída)

**Exemplo: Listar Cursos**

```
1. Frontend: axios.get('/api/courses')
   ↓
2. Backend: app.js recebe requisição
   ↓
3. Middleware CORS: permite origem
   ↓
4. Middleware auth.js: valida token JWT
   - Extrai token do header Authorization
   - Verifica assinatura com JWT_SECRET
   - Decodifica e anexa user.id ao req
   ↓
5. courseRoutes.js: router.get('/courses', auth, courseController.listCourses)
   ↓
6. courseController.listCourses:
   - Extrai userId de req.user.id
   - Chama Course.getCourses(userId, category)
   ↓
7. Model Course.getCourses:
   - Executa query SQL com LEFT JOIN
   - Retorna array de cursos com progresso
   ↓
8. Controller: res.json(courses)
   ↓
9. Frontend: recebe dados e renderiza
```

---

# 5. QUERIES SQL - EXEMPLOS REAIS

## 5.1 INSERT - Inserir Dados

**Exemplo: Inserir Novo Usuário**

**Arquivo:** `backend/server/server/src/controllers/authController.js`

```javascript
exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  const hash = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
    [name, email, hash],
    (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(409).json({ message: "Email já cadastrado" });
        }
        return res.status(500).json({ message: "Erro ao criar usuário" });
      }
      res.json({ message: "Usuário criado" });
    }
  );
};
```

**Explicação:**
- `INSERT INTO users`: Especifica a tabela onde inserir
- `(name, email, password)`: Colunas que receberão valores
- `VALUES (?, ?, ?)`: Placeholders para prevenir SQL injection
- `[name, email, hash]`: Valores que substituem os placeholders
- `ER_DUP_ENTRY`: Erro quando e-mail já existe (UNIQUE constraint)

---

## 5.2 SELECT - Consultar Dados

**Exemplo: Buscar Cursos**

**Arquivo:** `backend/server/server/src/models/Course.js`

```javascript
const getCourses = async (userId, category = null) => {
  let sql = "SELECT c.*, 0 AS completed_lessons, c.total_lessons, 0 AS progress_percentage FROM courses c";
  const params = [];

  if (category) {
    sql += " WHERE c.category = ?";
    params.push(category);
  }

  sql += " ORDER BY c.id ASC";
  return query(sql, params);
};
```

**Explicação:**
- `SELECT c.*`: Seleciona todas as colunas da tabela courses
- `0 AS completed_lessons`: Valor hardcoded para aulas concluídas (exemplo)
- `c.total_lessons`: Total de aulas do curso
- `0 AS progress_percentage`: Valor hardcoded para porcentagem (exemplo)
- `WHERE c.category = ?`: Filtra por categoria se fornecida
- `ORDER BY c.id ASC`: Ordena por ID em ordem crescente

---

## 5.3 UPDATE - Atualizar Dados

**Exemplo: Atualizar XP e Nível do Usuário**

**Arquivo:** `backend/server/server/src/models/User.js`

```javascript
const updateXP = async (userId, xpToAdd, reason) => {
  const historySql = "INSERT INTO user_xp_history (user_id, xp_gained, reason) VALUES (?, ?, ?)";
  await query(historySql, [userId, xpToAdd, reason]);

  const userSql = "SELECT xp FROM users WHERE id = ?";
  const userRes = await query(userSql, [userId]);
  if (userRes.length === 0) return;

  const currentXp = userRes[0].xp;
  const newXp = currentXp + xpToAdd;
  
  const newLevel = Math.floor(newXp / 100) + 1;

  const updateSql = "UPDATE users SET xp = ?, level = ? WHERE id = ?";
  await query(updateSql, [newXp, newLevel, userId]);
};
```

**Explicação:**
- `INSERT INTO user_xp_history`: Registra o ganho de XP no histórico
- `SELECT xp FROM users`: Busca o XP atual do usuário
- `const newXp = currentXp + xpToAdd`: Calcula o novo XP
- `Math.floor(newXp / 100) + 1`: Calcula o novo nível (a cada 100 XP)
- `UPDATE users SET xp = ?, level = ?`: Atualiza XP e nível

---

## 5.4 DELETE - Deletar Dados

**Exemplo: Limpar Progresso de Aula (Init DB)**

**Arquivo:** `backend/server/server/src/database/schema.sql`

```sql
DELETE FROM user_lesson_progress WHERE user_id = 1;
DELETE FROM user_xp_history WHERE user_id = 1;
```

**Explicação:**
- `DELETE FROM user_lesson_progress`: Especifica tabela
- `WHERE user_id = 1`: Condição para deletar registros do usuário 1
- Deleta todos os registros de progresso do usuário

---

# 6. SISTEMA DE GAMIFICAÇÃO

## 6.1 Como Funciona

**XP (Experience Points):**
- +10 XP por aula concluída
- +50 XP bônus ao completar um curso (100%)
- Nível = Math.floor(XP / 100) + 1
- Exemplo: 0-99 XP = nível 1, 100-199 XP = nível 2

**Streak (Sequência de Dias):**
- Incrementa se estudou ontem
- Reseta para 1 se passou mais de 1 dia
- Não muda se estudou hoje
- Calculado com base em `last_study_date`

**Histórico de XP:**
- Todos os ganhos são registrados em `user_xp_history`
- Permite auditoria e visualização de conquistas
- Evita pagamento duplicado de bônus

## 6.2 Fluxo de Conclusão de Aula

```
1. Usuário clica em "Concluir Aula"
   ↓
2. Frontend: POST /api/courses/:id/lessons/:lessonId/complete
   ↓
3. Backend: Verifica se aula já foi concluída
   ↓
4. Se não concluída:
   - UPSERT em user_lesson_progress (completed = TRUE)
   - +10 XP (User.updateXP)
   - Atualizar streak (User.updateStreak)
   ↓
5. Verificar se curso atingiu 100%
   ↓
6. Se 100% e bônus não pago:
   - +50 XP bônus
   - Registrar no histórico
   ↓
7. Retornar resposta ao frontend
   ↓
8. Frontend exibe feedback e atualiza UI
```

---

# 7. ROTEIRO DE APRESENTAÇÃO (5-10 MINUTOS)

## Estrutura Sugerida

### 1. Introdução (1 minuto)
- Bom dia/boa tarde, meu nome é [Seu Nome]
- Vou apresentar a Plataforma LearnAI
- Sistema de ensino a distância com gamificação
- Desenvolvido com React (frontend) e Node.js (backend)
- Banco de dados MySQL para persistência

### 2. Objetivo do Sistema (30 segundos)
- Permitir que usuários acessem cursos de programação, design e IA
- Acompanhar progresso de aprendizado
- Sistema de gamificação com XP, níveis e streaks
- Experiência interativa e motivadora

### 3. Arquitetura (1 minuto)
- **Frontend:** React + TypeScript + Vite
- **Backend:** Node.js + Express
- **Banco de Dados:** MySQL
- **Comunicação:** REST API com JSON
- **Autenticação:** JWT (JSON Web Tokens)

### 4. Banco de Dados (2 minutos)
- **5 tabelas principais:**
  - `users`: Usuários/estudantes
  - `courses`: Cursos disponíveis
  - `lessons`: Aulas dos cursos
  - `user_lesson_progress`: Progresso por aula
  - `user_xp_history`: Histórico de XP
- **Relacionamentos:**
  - courses ↔ lessons (1:N)
  - users ↔ lessons (N:N via user_lesson_progress)

### 5. Backend e API (2 minutos)
- **Padrão MVC:** Models, Controllers, Routes
- **Models:** Acessam banco de dados, executam queries SQL
- **Controllers:** Recebem requisições, chamam models, retornam respostas
- **Routes:** Definem endpoints HTTP
- **Middleware auth.js:** Valida token JWT de usuários
- **Endpoints principais:**
  - `/auth/login`, `/auth/register`
  - `/api/courses` (listar cursos)
  - `/api/courses/:id/lessons` (listar aulas)
  - `/api/courses/:id/lessons/:lessonId/complete` (concluir aula)
  - `/api/user/stats` (estatísticas do usuário)

### 6. Sistema de Gamificação (1 minuto)
- **XP (Experience Points):**
  - +10 XP por aula concluída
  - +50 XP bônus ao completar curso
  - Nível = Math.floor(XP / 100) + 1
- **Streak (Sequência de Dias):**
  - Incrementa se estudou ontem
  - Reseta se passou mais de 1 dia
  - Calculado com base em last_study_date
- **Histórico:** Todos os ganhos registrados em user_xp_history

### 7. Relacionamentos (1 minuto)
- **1 para Muitos (1:N):**
  - Um curso tem muitas aulas
  - Implementado com FK em lessons apontando para courses
  - ON DELETE CASCADE deleta aulas quando curso é deletado
- **Muitos para Muitos (N:N):**
  - Um usuário assiste muitas aulas
  - Uma aula é assistida por muitos usuários
  - Implementado com tabela intermediária user_lesson_progress
  - UNIQUE KEY (user_id, lesson_id) impede duplicidade

### 8. CRUD Funcionando (1 minuto)
- **Create:**
  - Registro de usuário (INSERT em users)
- **Read:**
  - Listar cursos (SELECT com LEFT JOIN para progresso)
  - Buscar estatísticas (SELECT com agregações)
- **Update:**
  - Atualizar perfil (UPDATE em users)
  - Concluir aula (UPSERT em user_lesson_progress)
  - Atualizar XP (UPDATE em users + INSERT em user_xp_history)
- **Delete:**
  - (Não implementado para usuários - apenas progresso pode ser resetado)

### 9. Conclusão (30 segundos)
- Sistema funcional e completo
- Boas práticas de segurança (bcrypt, JWT)
- Integridade referencial no banco (FKs, CASCADE)
- Gamificação engajadora
- Pronto para uso em ambiente de produção

---

# 8. PERGUNTAS FREQUENTES DO PROFESSOR

## Banco de Dados

### P1: Por que você escolheu MySQL?
**Resposta:** MySQL é um banco relacional robusto, amplamente utilizado, com excelente suporte para transações ACID e integridade referencial através de chaves estrangeiras. Ideal para aplicações web com consultas estruturadas.

### P2: O que é uma chave estrangeira?
**Resposta:** Uma FK é um campo que referencia a PK de outra tabela, garantindo integridade referencial. No projeto, uso FKs para relacionar lessons com courses, impedindo aulas de cursos inexistentes.

### P3: O que é ON DELETE CASCADE?
**Resposta:** Configuração de FK que automaticamente deleta registros relacionados quando o registro pai é deletado. Usei em lessons.course_id: se um curso for deletado, todas as aulas são automaticamente deletadas.

### P4: Qual a diferença entre VARCHAR e TEXT?
**Resposta:** VARCHAR armazena strings de tamanho previsível (até limite especificado), ideal para nomes e e-mails. TEXT armazena strings longas sem limite fixo, ideal para descrições e conteúdo longo.

## Backend

### P6: Como funciona a autenticação JWT?
**Resposta:** No login, o backend valida credenciais, gera token JWT assinado com chave secreta, e retorna ao frontend. O frontend armazena o token e o envia no header Authorization de cada requisição. O middleware auth.js valida a assinatura e decodifica os dados.

### P7: Por que você usou bcrypt para as senhas?
**Resposta:** bcrypt é uma função de hash projetada para senhas, com salt rounds que tornam o hash resistente a ataques de força bruta. Nunca armazenamos senhas em texto plano por segurança.

### P8: Explique o padrão MVC.
**Resposta:** MVC separa a aplicação em três camadas: Models (acessam banco), Controllers (recebem requisições e chamam models), Routes (definem endpoints). Isso torna o código organizado, testável e manutenível.

### P9: Por que você usou async/await?
**Resposta:** Para tornar o código mais legível, evitar callback hell, e facilitar tratamento de erros com try-catch. É o padrão moderno do JavaScript para operações assíncronas.

### P10: O que é CORS?
**Resposta:** CORS é um mecanismo de segurança do navegador que bloqueia requisições de origens diferentes. Habilito o middleware cors() para permitir que o frontend (localhost:5173) acesse o backend (localhost:5000).

## Frontend

### P11: Como o frontend sabe se o usuário está autenticado?
**Resposta:** O frontend usa um Contexto de Autenticação que verifica se existe um token JWT no localStorage. O componente ProtectedRoute verifica esse estado antes de renderizar rotas protegidas.

### P12: Qual a diferença entre useState e useEffect?
**Resposta:** useState gerencia estado local do componente - quando o estado muda, o componente re-renderiza. useEffect é usado para efeitos colaterais como buscar dados ou assinar eventos após a renderização.

### P13: Por que você usou TypeScript?
**Resposta:** Para adicionar tipagem estática, ajudando a detectar erros em tempo de desenvolvimento, melhorar autocompletação do IDE, e tornar o código mais manutenível.

### P14: Como funciona o interceptor do Axios?
**Resposta:** Configurei um interceptor que é executado antes de cada requisição. Ele verifica se existe um token no localStorage e o adiciona ao header Authorization, automatizando o envio do token.

### P15: O que é React Router?
**Resposta:** Biblioteca para gerenciar rotas em aplicações React single-page. Usei BrowserRouter para envolver a aplicação, Routes para definir as rotas, e Route para mapear URLs para componentes.

---

# 9. GUIA DE EMERGÊNCIA

## Como Identificar Onde Alterar

```
Professor pede alteração
         ↓
É relacionado a dados/estrutura?
   SIM → Banco de Dados (schema.sql)
   NÃO ↓
É relacionado a lógica de negócio?
   SIM → Controller ou Model
   NÃO ↓
É relacionado a acesso/segurança?
   SIM → Middleware ou Route
   NÃO ↓
É relacionado a interface?
   SIM → Frontend (componente/página)
```

## Como Modificar Tabelas

```sql
-- Adicionar coluna
ALTER TABLE nome_tabela ADD COLUMN nome_coluna tipo_dado;

-- Modificar coluna
ALTER TABLE nome_tabela MODIFY COLUMN nome_coluna novo_tipo;
```

## Como Modificar Rotas

```javascript
// Adicionar nova rota em courseRoutes.js
router.get("/cursos/nova-rota", auth, courseController.novaFuncao);

// Criar função no controller
exports.novaFuncao = async (req, res) => {
  // Lógica aqui
  return res.json({ message: "Sucesso" });
};
```

## Como Modificar Queries

```javascript
// Localizar a função no Model correspondente
// Modificar a query SQL
// Atualizar parâmetros se necessário
```

## Como Testar

```bash
# Backend
cd backend/server/server
npm run dev

# Frontend
cd Plataforma-Learnai
npm run dev

# Testar com curl
curl http://localhost:5000/api/courses
```

---

# CONCLUSÃO

Este guia simplificado preparou você para apresentar a Plataforma LearnAI focando apenas na parte de usuário, sem administração. O sistema agora é mais simples e adequado para o escopo do trabalho acadêmico.

**Dicas Finais:**

- **Pratique em voz alta** - Explique o projeto como se estivesse apresentando
- **Use o sistema** - Navegue pela aplicação enquanto explica
- **Seja confiante** - Você construiu um sistema funcional
- **Seja honesto** - Se não souber algo, admita e explique seu raciocínio
- **Foque no essencial** - Destaque os pontos fortes: gamificação, relacionamentos, CRUD

**Boa sorte na apresentação! 🚀**
