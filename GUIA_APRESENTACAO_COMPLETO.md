# GUIA COMPLETO DE APRESENTAÇÃO - PLATAFORMA LEARNAI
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
- Interagir com uma IA para tirar dúvidas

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
6. **Administração** → Admin faz login → Backend valida role 'admin' → Admin acessa painel → Backend registra logs de auditoria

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
- Conexão: Pool de conexões

---

# 2. BANCO DE DADOS - ANÁLISE DETALHADA

## 2.1 Estrutura Geral

O banco de dados `learnai` possui **7 tabelas** principais:

1. **users** - Usuários/Estudantes
2. **courses** - Cursos disponíveis
3. **lessons** - Aulas dos cursos
4. **user_lesson_progress** - Progresso por aula
5. **user_xp_history** - Histórico de ganhos de XP
6. **admins** - Administradores do sistema
7. **admin_logs** - Logs de auditoria administrativa

Além disso, possui **1 VIEW**:
- **user_course_progress** - View calculada de progresso por curso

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

### TABELA: admins

**Finalidade:** Armazena os administradores do sistema.

| Campo | Tipo | PK/FK | Descrição | Motivo da Escolha |
|-------|------|-------|-----------|-------------------|
| id | INT | PK | Identificador único | Auto-incremento |
| name | VARCHAR(255) | NOT NULL | Nome do administrador | Obrigatório |
| email | VARCHAR(255) | UNIQUE | E-mail do admin | UNIQUE impede duplicidade |
| password | VARCHAR(255) | NOT NULL | Senha criptografada | Hash bcrypt |
| created_at | TIMESTAMP | DEFAULT | Data/hora de criação | TIMESTAMP automático |

**Chave Primária:** `id`
**Chaves Estrangeiras:** Nenhuma
**Índices:** UNIQUE em `email`

---

### TABELA: admin_logs

**Finalidade:** Registro de auditoria de ações administrativas.

| Campo | Tipo | PK/FK | Descrição | Motivo da Escolha |
|-------|------|-------|-----------|-------------------|
| id | INT | PK | Identificador único | Auto-incremento |
| admin_id | INT | FK | ID do administrador | FK para admins |
| action | VARCHAR(255) | NOT NULL | Ação realizada (CREATE, UPDATE, DELETE) | VARCHAR para texto |
| target_type | ENUM | NOT NULL | Tipo de alvo (course, lesson, user) | ENUM garante valores válidos |
| target_id | INT | NOT NULL | ID do alvo da ação | Identifica o registro afetado |
| description | TEXT | NULL | Descrição detalhada | TEXT para descrições longas |
| created_at | TIMESTAMP | DEFAULT | Data/hora da ação | TIMESTAMP automático |

**Chave Primária:** `id`
**Chave Estrangeira:** `admin_id` → `admins(id)` ON DELETE CASCADE
**Relacionamento:** Muitos logs para um admin (N:1)

---

### VIEW: user_course_progress

**Finalidade:** Calcula dinamicamente o progresso de cada usuário em cada curso.

**Colunas:**
- `user_id` - ID do usuário
- `course_id` - ID do curso
- `completed_lessons` - Quantidade de aulas concluídas
- `total_lessons` - Total de aulas do curso
- `percentage` - Porcentagem de conclusão (0-100)

**Lógica da View:**
```sql
SELECT 
    u.id AS user_id,
    c.id AS course_id,
    COALESCE(SUM(CASE WHEN ulp.completed = 1 THEN 1 ELSE 0 END), 0) AS completed_lessons,
    COALESCE(c.total_lessons, 0) AS total_lessons,
    CASE 
        WHEN COALESCE(c.total_lessons, 0) = 0 THEN 0
        ELSE ROUND((COALESCE(SUM(CASE WHEN ulp.completed = 1 THEN 1 ELSE 0 END), 0) * 100.0) / c.total_lessons, 2)
    END AS percentage
FROM users u
CROSS JOIN courses c
LEFT JOIN lessons l ON l.course_id = c.id
LEFT JOIN user_lesson_progress ulp ON ulp.lesson_id = l.id AND ulp.user_id = u.id
GROUP BY u.id, c.id, c.total_lessons;
```

**Motivo da View:** Evita cálculos repetitivos nas queries e garante consistência nos dados de progresso.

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
- admins ↔ admin_logs (um admin tem muitos logs)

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
- A tabela `user_lesson_progress` é a tabela associativa (junction table)
- Possui duas FKs: uma para `users` e uma para `lessons`
- `UNIQUE KEY (user_id, lesson_id)` garante que o mesmo usuário não tenha múltiplos registros para a mesma aula
- `ON DELETE CASCADE` em ambas FKs: Se um usuário ou aula for deletado, os registros de progresso são automaticamente removidos

**Por que não é 1:N direto?**
Se fosse 1:N direto (adicionando `user_id` em `lessons`), uma aula só poderia pertencer a um usuário. Com a tabela intermediária, múltiplos usuários podem ter progresso na mesma aula.

---

## 3.3 Relacionamento 1 para 1 (1:1)

**Explicação Simples:**
Um registro de uma tabela está relacionado com exatamente um registro de outra tabela, e vice-versa.

**Exemplo no Projeto:**
Não há relacionamento 1:1 explícito no projeto atual. Em um cenário hipotético, poderíamos ter:

- users ↔ user_profiles (um usuário tem um perfil detalhado)
- courses ↔ course_metadata (um curso tem metadados específicos)

**Implementação Hipotética:**
```sql
-- Tabela users
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  -- ...
);

-- Tabela user_profiles (1:1)
CREATE TABLE user_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNIQUE NOT NULL,
  bio TEXT,
  phone VARCHAR(20),
  -- ...
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Explicação Técnica:**
- A FK `user_id` em `user_profiles` tem restrição `UNIQUE`
- Isso garante que cada usuário tenha no máximo um perfil
- `ON DELETE CASCADE`: Se o usuário for deletado, o perfil também é deletado

**Quando usar 1:1:**
- Quando você quer separar informações sensíveis ou raramente usadas
- Quando uma tabela tem muitos campos e você quer normalizar
- Quando informações opcionais não devem estar na tabela principal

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

**Por que usar .env?**
- Segurança: senhas não ficam no código
- Flexibilidade: fácil mudar entre ambientes (dev/prod)
- Boa prática: padrão da indústria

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
const adminRoutes = require("./routes/adminRoutes");

const app = express();

app.use(cors());                          // Habilita CORS
app.use(express.json());                  // Parse de JSON
app.use("/uploads", express.static(path.join(__dirname, "../uploads"))); // Arquivos estáticos

app.use("/auth", authRoutes);             // /auth/register, /auth/login
app.use("/api", courseRoutes);            // /api/courses, /api/courses/:id
app.use("/api", userRoutes);              // /api/user/stats, /api/user/profile
app.use("/api/admin", adminRoutes);       // /api/admin/login, /api/admin/stats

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
   - `/api` - Endpoints de usuários
   - `/api/admin` - Endpoints administrativos

**Exemplo de Rota:**

**Arquivo:** `backend/server/server/src/routes/courseRoutes.js`

```javascript
const express = require("express");
const router = express.Router();
const courseController = require("../controllers/courseController");
const auth = require("../middlewares/auth");

// Todos os endpoints exigem autenticação
router.get("/courses", auth, courseController.listCourses);
router.get("/courses/:id", auth, courseController.getCourseDetails);
router.get("/courses/:id/lessons", auth, courseController.listCourseLessons);
router.post("/courses/:id/lessons/:lessonId/complete", auth, courseController.completeLesson);

module.exports = router;
```

**Fluxo de uma Requisição:**

```
Frontend → GET /api/courses
         ↓
    app.js (middleware CORS)
         ↓
    courseRoutes.js (middleware auth)
         ↓
    auth.js (valida token JWT)
         ↓
    courseController.listCourses
         ↓
    Course.getCourses (model)
         ↓
    MySQL (query)
         ↓
    Retorna dados para frontend
```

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
│   ├── courseController.js   # Cursos, aulas
│   └── adminController.js    # CRUD admin
├── routes/           # Definição de endpoints
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── courseRoutes.js
│   └── adminRoutes.js
└── middlewares/      # Funções intermediárias
    ├── auth.js        # Validação de token usuário
    └── adminAuth.js   # Validação de token admin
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

**Exemplo: Concluir Aula**

```
1. Frontend: axios.post('/api/courses/1/lessons/5/complete')
   ↓
2. Backend: app.js → courseRoutes → courseController.completeLesson
   ↓
3. Controller: extrai lessonId e userId
   ↓
4. Model Progress.markLessonCompleted:
   a) Verifica se aula já foi concluída
   b) Se não concluída:
      - INSERT/UPDATE em user_lesson_progress
      - Chama User.updateXP(userId, 10, "Aula concluída")
      - Chama User.updateStreak(userId)
      - Verifica se curso atingiu 100%
      - Se 100%, adiciona bônus de 50 XP
   ↓
5. Model User.updateXP:
   - INSERT em user_xp_history
   - SELECT xp atual do usuário
   - Calcula novo XP e novo nível
   - UPDATE users SET xp=?, level=?
   ↓
6. Model User.updateStreak:
   - SELECT last_study_date
   - Calcula diferença de dias
   - Se ontem: incrementa streak
   - Se hoje: não faz nada
   - Se antes de ontem: reseta para 1
   - UPDATE users SET streak_days=?, last_study_date=?
   ↓
7. Controller: retorna resposta com mensagem e progresso
   ↓
8. Frontend: exibe feedback e atualiza UI
```

---

## 4.5 Papel de Arquivos Importantes

### app.js
- **Papel:** Entry point da aplicação
- **Responsabilidade:** Configurar Express, registrar middlewares e rotas, iniciar servidor
- **Por que importante:** É o arquivo que inicia tudo, define a estrutura base da API

### db.js
- **Papel:** Conexão com MySQL
- **Responsabilidade:** Estabelecer e exportar conexão com banco de dados
- **Por que importante:** Todos os models dependem desta conexão

### init_db.js
- **Papel:** Inicialização do banco de dados
- **Responsabilidade:** Ler schema.sql, executar queries de criação de tabelas e inserção de dados iniciais
- **Por que importante:** Garante que o banco esteja sempre com a estrutura correta

### auth.js (middleware)
- **Papel:** Autenticação de usuários
- **Responsabilidade:** Validar token JWT, extrair informações do usuário
- **Por que importante:** Protege rotas, garante que apenas usuários autenticados acessem recursos

### adminAuth.js (middleware)
- **Papel:** Autenticação de administradores
- **Responsabilidade:** Validar token JWT e verificar role 'admin'
- **Por que importante:** Protege rotas administrativas, garante privilégios

### User.js (model)
- **Papel:** Operações com usuários
- **Responsabilidade:** getUserStats, updateXP, updateStreak
- **Por que importante:** Centraliza lógica de gamificação

### Course.js (model)
- **Papel:** Operações com cursos
- **Responsabilidade:** getCourses, getCourseById, getLessonsByCourseId
- **Por que importante:** Acesso aos dados de cursos e aulas

### Progress.js (model)
- **Papel:** Operações com progresso
- **Responsabilidade:** getUserCourseProgress, getLessonProgress, markLessonCompleted
- **Por que importante:** Gerencia o progresso de aprendizado e gamificação

---

# 5. QUERIES SQL - EXEMPLOS REAIS

## 5.1 INSERT - Inserir Dados

**Exemplo 1: Inserir Novo Usuário**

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

**Explicação Linha a Linha:**

1. `const { name, email, password } = req.body;`
   - Extrai nome, email e senha do corpo da requisição

2. `const hash = await bcrypt.hash(password, 10);`
   - Criptografa a senha usando bcrypt com salt rounds = 10
   - Nunca armazenamos senhas em texto plano

3. `db.query("INSERT INTO users (name, email, password) VALUES (?, ?, ?)", [name, email, hash], ...)`
   - `INSERT INTO users`: Especifica a tabela onde inserir
   - `(name, email, password)`: Colunas que receberão valores
   - `VALUES (?, ?, ?)`: Placeholders para prevenir SQL injection
   - `[name, email, hash]`: Valores que substituem os placeholders
   - `?` é substituído pelos valores na ordem correspondente

4. `(err, result) => { ... }`
   - Callback executado após a query
   - `err`: Contém erro se houver
   - `result`: Contém resultado se sucesso

5. `if (err.code === "ER_DUP_ENTRY")`
   - Verifica se o erro é de entrada duplicada (email já existe)
   - UNIQUE constraint em email causa este erro

6. `res.status(409).json({ message: "Email já cadastrado" });`
   - Retorna HTTP 409 (Conflict) com mensagem de erro

---

**Exemplo 2: Inserir Progresso de Aula**

**Arquivo:** `backend/server/server/src/models/Progress.js`

```javascript
const upsertSql = `
  INSERT INTO user_lesson_progress (user_id, lesson_id, completed, completed_at)
  VALUES (?, ?, TRUE, NOW())
  ON DUPLICATE KEY UPDATE completed = TRUE, completed_at = NOW()
`;
await query(upsertSql, [userId, lessonId]);
```

**Explicação Linha a Linha:**

1. `INSERT INTO user_lesson_progress (user_id, lesson_id, completed, completed_at)`
   - Especifica tabela e colunas para inserção

2. `VALUES (?, ?, TRUE, NOW())`
   - `?` será substituído por userId
   - `?` será substituído por lessonId
   - `TRUE`: marca como concluída
   - `NOW()`: função do MySQL que retorna data/hora atual

3. `ON DUPLICATE KEY UPDATE completed = TRUE, completed_at = NOW()`
   - Se já existe registro com mesma combinação de user_id e lesson_id
   - (devido ao UNIQUE KEY unique_user_lesson)
   - Atualiza os campos em vez de criar novo registro
   - Isso é um "upsert" (insert ou update)

4. `await query(upsertSql, [userId, lessonId])`
   - Executa a query de forma assíncrona
   - Passa userId e lessonId como parâmetros

---

## 5.2 SELECT - Consultar Dados

**Exemplo 1: Buscar Cursos com Progresso**

**Arquivo:** `backend/server/server/src/models/Course.js`

```javascript
const getCourses = async (userId, category = null) => {
  let sql = `
    SELECT c.*, 
           COALESCE(ucp.completed_lessons, 0) AS completed_lessons,
           COALESCE(ucp.percentage, 0) AS progress_percentage
    FROM courses c
    LEFT JOIN user_course_progress ucp ON ucp.course_id = c.id AND ucp.user_id = ?
  `;
  const params = [userId];

  if (category) {
    sql += " WHERE c.category = ?";
    params.push(category);
  }

  sql += " ORDER BY c.id ASC";
  return query(sql, params);
};
```

**Explicação Linha a Linha:**

1. `SELECT c.*, COALESCE(ucp.completed_lessons, 0) AS completed_lessons, ...`
   - `c.*`: Seleciona todas as colunas da tabela courses (alias c)
   - `COALESCE(ucp.completed_lessons, 0)`: Se completed_lessons for NULL, retorna 0
   - `AS completed_lessons`: Renomeia a coluna para o resultado

2. `FROM courses c`
   - Especifica a tabela courses com alias c

3. `LEFT JOIN user_course_progress ucp ON ucp.course_id = c.id AND ucp.user_id = ?`
   - `LEFT JOIN`: Retorna todos os cursos, mesmo sem progresso
   - `user_course_progress ucp`: Tabela de progresso com alias ucp
   - `ON ucp.course_id = c.id`: Condição de junção (curso)
   - `AND ucp.user_id = ?`: Condição adicional (usuário específico)

4. `if (category) { sql += " WHERE c.category = ?"; params.push(category); }`
   - Se categoria foi fornecida, adiciona filtro
   - `WHERE c.category = ?`: Filtra por categoria
   - `params.push(category)`: Adiciona categoria ao array de parâmetros

5. `sql += " ORDER BY c.id ASC"`
   - Ordena resultados por ID do curso em ordem crescente

6. `return query(sql, params)`
   - Executa a query e retorna resultados

---

**Exemplo 2: Buscar Estatísticas do Usuário**

**Arquivo:** `backend/server/server/src/models/User.js`

```javascript
const getUserStats = async (userId) => {
  const userSql = "SELECT level, xp, streak_days, name, email, avatar_url FROM users WHERE id = ?";
  const userResult = await query(userSql, [userId]);
  if (userResult.length === 0) return null;
  const user = userResult[0];

  const activeCoursesSql = `
    SELECT COUNT(*) AS count 
    FROM user_course_progress 
    WHERE user_id = ? AND percentage > 0 AND percentage < 100
  `;
  const activeRes = await query(activeCoursesSql, [userId]);
  const active_courses = activeRes[0].count;

  const avgCompletionSql = `
    SELECT ROUND(COALESCE(AVG(percentage), 0), 2) AS avg 
    FROM user_course_progress 
    WHERE user_id = ?
  `;
  const avgRes = await query(avgCompletionSql, [userId]);
  const avg_completion = parseFloat(avgRes[0].avg);

  return {
    level: user.level,
    xp: user.xp,
    streak_days: user.streak_days,
    active_courses,
    avg_completion,
  };
};
```

**Explicação Linha a Linha:**

1. `SELECT level, xp, streak_days, name, email, avatar_url FROM users WHERE id = ?`
   - Seleciona colunas específicas da tabela users
   - `WHERE id = ?`: Filtra pelo ID do usuário

2. `if (userResult.length === 0) return null;`
   - Se usuário não encontrado, retorna null

3. `SELECT COUNT(*) AS count FROM user_course_progress WHERE user_id = ? AND percentage > 0 AND percentage < 100`
   - `COUNT(*) AS count`: Conta registros e renomeia para "count"
   - `WHERE user_id = ?`: Filtra por usuário
   - `AND percentage > 0 AND percentage < 100`: Cursos iniciados mas não concluídos

4. `SELECT ROUND(COALESCE(AVG(percentage), 0), 2) AS avg FROM user_course_progress WHERE user_id = ?`
   - `AVG(percentage)`: Calcula média de porcentagem
   - `COALESCE(AVG(percentage), 0)`: Se média for NULL, retorna 0
   - `ROUND(..., 2)`: Arredonda para 2 casas decimais

5. `parseFloat(avgRes[0].avg)`
   - Converte string para número decimal

---

## 5.3 UPDATE - Atualizar Dados

**Exemplo 1: Atualizar XP e Nível do Usuário**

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

**Explicação Linha a Linha:**

1. `INSERT INTO user_xp_history (user_id, xp_gained, reason) VALUES (?, ?, ?)`
   - Registra o ganho de XP no histórico
   - Mantém auditoria de todos os ganhos

2. `SELECT xp FROM users WHERE id = ?`
   - Busca o XP atual do usuário

3. `const currentXp = userRes[0].xp;`
   - Extrai o XP atual do resultado

4. `const newXp = currentXp + xpToAdd;`
   - Calcula o novo XP somando o ganho

5. `const newLevel = Math.floor(newXp / 100) + 1;`
   - Calcula o novo nível
   - A cada 100 XP, sobe 1 nível
   - `Math.floor(150 / 100) + 1 = 2`

6. `UPDATE users SET xp = ?, level = ? WHERE id = ?`
   - `UPDATE users`: Especifica tabela para atualizar
   - `SET xp = ?, level = ?`: Colunas e novos valores
   - `WHERE id = ?`: Condição para filtrar qual registro atualizar

---

**Exemplo 2: Atualizar Streak**

**Arquivo:** `backend/server/server/src/models/User.js`

```javascript
const updateStreak = async (userId) => {
  const sql = "SELECT last_study_date, streak_days FROM users WHERE id = ?";
  const result = await query(sql, [userId]);
  if (result.length === 0) return;

  const user = result[0];
  const lastStudyDateStr = user.last_study_date;

  const today = new Date();
  const offset = today.getTimezoneOffset();
  const localToday = new Date(today.getTime() - (offset * 60 * 1000));
  const todayStr = localToday.toISOString().split("T")[0];

  if (!lastStudyDateStr) {
    const updateSql = "UPDATE users SET streak_days = 1, last_study_date = ? WHERE id = ?";
    await query(updateSql, [todayStr, userId]);
    return;
  }

  const lastStudy = new Date(lastStudyDateStr);
  const utcToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const utcLast = Date.UTC(lastStudy.getFullYear(), lastStudy.getMonth(), lastStudy.getDate());
  const diffMs = utcToday - utcLast;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return;
  } else if (diffDays === 1) {
    const updateSql = "UPDATE users SET streak_days = streak_days + 1, last_study_date = ? WHERE id = ?";
    await query(updateSql, [todayStr, userId]);
  } else {
    const updateSql = "UPDATE users SET streak_days = 1, last_study_date = ? WHERE id = ?";
    await query(updateSql, [todayStr, userId]);
  }
};
```

**Explicação Linha a Linha:**

1. `SELECT last_study_date, streak_days FROM users WHERE id = ?`
   - Busca data do último estudo e streak atual

2. `const today = new Date();`
   - Cria objeto Date com data atual

3. `const offset = today.getTimezoneOffset();`
   - Obtém offset de fuso horário em minutos

4. `const localToday = new Date(today.getTime() - (offset * 60 * 1000));`
   - Ajusta data para fuso horário local

5. `const todayStr = localToday.toISOString().split("T")[0];`
   - Converte para string no formato YYYY-MM-DD

6. `if (!lastStudyDateStr)`
   - Se nunca estudou (NULL), inicia streak com 1

7. `const utcToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());`
   - Converte data atual para timestamp UTC (apenas data, sem hora)

8. `const diffMs = utcToday - utcLast;`
   - Calcula diferença em milissegundos

9. `const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));`
   - Converte milissegundos para dias

10. `if (diffDays === 0)` - Já estudou hoje, não faz nada
11. `else if (diffDays === 1)` - Estudou ontem, incrementa streak
12. `else` - Passou mais de 1 dia, reseta para 1

13. `UPDATE users SET streak_days = streak_days + 1, last_study_date = ? WHERE id = ?`
    - `streak_days = streak_days + 1`: Incrementa valor atual
    - `last_study_date = ?`: Atualiza data do último estudo

---

## 5.4 DELETE - Deletar Dados

**Exemplo 1: Deletar Curso (Admin)**

**Arquivo:** `backend/server/server/src/controllers/adminController.js`

```javascript
exports.deleteCourse = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const adminId = req.admin.id;

    if (isNaN(id)) {
      return res.status(400).json({ message: "ID do curso inválido." });
    }

    const checkSql = "SELECT title FROM courses WHERE id = ?";
    const courseRes = await query(checkSql, [id]);
    if (courseRes.length === 0) {
      return res.status(404).json({ message: "Curso não encontrado." });
    }
    const courseTitle = courseRes[0].title;

    const deleteSql = "DELETE FROM courses WHERE id = ?";
    await query(deleteSql, [id]);

    await logAdminAction(adminId, "DELETE", "course", id, `Curso excluído: "${courseTitle}"`);

    return res.json({ message: "Curso e dependências excluídos com sucesso." });
  } catch (error) {
    console.error("Erro ao excluir curso:", error);
    return res.status(500).json({ message: "Erro ao excluir curso.", error: error.message });
  }
};
```

**Explicação Linha a Linha:**

1. `const id = parseInt(req.params.id);`
   - Extrai ID dos parâmetros da URL e converte para inteiro

2. `if (isNaN(id))`
   - Valida se o ID é um número válido

3. `SELECT title FROM courses WHERE id = ?`
   - Busca o título antes de deletar (para log)

4. `if (courseRes.length === 0)`
   - Se curso não existe, retorna 404

5. `DELETE FROM courses WHERE id = ?`
   - `DELETE FROM courses`: Especifica tabela para deletar
   - `WHERE id = ?`: Condição para filtrar qual registro deletar
   - **IMPORTANTE:** Devido ao `ON DELETE CASCADE` na FK de lessons, todas as aulas e progressos relacionados são automaticamente deletados

6. `await logAdminAction(adminId, "DELETE", "course", id, ...)`
   - Registra a ação no log de auditoria

---

**Exemplo 2: Limpar Progresso de Aula (Init DB)**

**Arquivo:** `backend/server/server/src/database/schema.sql`

```sql
DELETE FROM user_lesson_progress WHERE user_id = 1;
DELETE FROM user_xp_history WHERE user_id = 1;
```

**Explicação Linha a Linha:**

1. `DELETE FROM user_lesson_progress WHERE user_id = 1`
   - `DELETE FROM user_lesson_progress`: Especifica tabela
   - `WHERE user_id = 1`: Condição para deletar todos os registros do usuário 1
   - Deleta todos os registros de progresso de aulas do usuário

2. `DELETE FROM user_xp_history WHERE user_id = 1`
   - Deleta todo o histórico de XP do usuário 1

**Nota:** Estas queries são usadas na inicialização do banco para resetar o progresso do usuário de teste.

---

# 6. PERGUNTAS SIMULADAS DO PROFESSOR

## BANCO DE DADOS

### P1: Por que você escolheu MySQL em vez de outro banco de dados?

**Resposta Ideal:**
Escolhi MySQL porque é um banco de dados relacional robusto, amplamente utilizado na indústria, com excelente suporte para transações ACID, integridade referencial através de chaves estrangeiras, e é ideal para aplicações web que requerem consultas estruturadas. Além disso, o driver mysql2 para Node.js é maduro e oferece bom desempenho.

**Por que está correta:**
- Demonstra conhecimento sobre características do MySQL
- Menciona integridade referencial (importante para o projeto)
- Cita compatibilidade com a stack (Node.js)
- Mostra entendimento de requisitos do projeto

---

### P2: Explique o que é uma chave estrangeira e por que você usou no projeto.

**Resposta Ideal:**
Uma chave estrangeira (FK) é um campo que referencia a chave primária de outra tabela, garantindo integridade referencial. No projeto, usei FKs para relacionar tabelas como lessons com courses (course_id), e user_lesson_progress com users e lessons. Isso impede que existam aulas de cursos inexistentes ou progresso de usuários que não existam, além de permitir operações em cascata como DELETE CASCADE.

**Por que está correta:**
- Define corretamente o conceito de FK
- Dá exemplos reais do projeto
- Explica o benefício (integridade referencial)
- Menciona CASCADE (usado no projeto)

---

### P3: O que acontece quando você deleta um curso no seu sistema?

**Resposta Ideal:**
Quando deletamos um curso, devido à configuração ON DELETE CASCADE na chave estrangeira da tabela lessons, todas as aulas daquele curso são automaticamente deletadas. Consequentemente, os registros de progresso em user_lesson_progress também são deletados porque têm ON DELETE CASCADE para lessons. Isso garante que não fiquem registros órfãos no banco.

**Por que está correta:**
- Explica o CASCADE em cascata (courses → lessons → progress)
- Demonstra entendimento de integridade referencial
- Mostra conhecimento sobre dados órfãos

---

### P4: Por que você criou uma VIEW para user_course_progress em vez de calcular na aplicação?

**Resposta Ideal:**
Criei a VIEW user_course_progress para centralizar a lógica de cálculo de progresso no banco de dados. Isso traz três benefícios: (1) Consistência - todos usam a mesma fórmula, (2) Performance - o MySQL otimiza a query da VIEW, (3) Manutenibilidade - se a fórmula mudar, altero apenas a VIEW, não múltiplas queries no código. A VIEW calcula dinamicamente a porcentagem baseada nas aulas concluídas.

**Por que está correta:**
- Explica benefícios de usar VIEWs
- Menciona consistência, performance e manutenibilidade
- Demonstra conhecimento de boas práticas

---

### P5: Qual a diferença entre VARCHAR e TEXT, e quando usar cada um?

**Resposta Ideal:**
VARCHAR armazena strings de comprimento variável até um limite especificado (ex: VARCHAR(255) até 255 caracteres), é eficiente para campos de tamanho previsível como nomes e e-mails. TEXT armazena strings longas sem limite fixo (até 65KB), ideal para descrições, conteúdo de aulas e campos que podem ter tamanho variável grande. No projeto, usei VARCHAR para títulos e TEXT para descrições e conteúdo de aulas.

**Por que está correta:**
- Define claramente a diferença
- Dá exemplos de uso de cada um
- Relaciona com o projeto

---

### P6: Por que você usou ENUM para o campo category em vez de VARCHAR?

**Resposta Ideal:**
Usei ENUM porque as categorias são valores fixos e pré-definidos: Programacao, Design e IA. ENUM garante que apenas esses valores sejam aceitos, evita erros de digitação, economiza espaço de armazenamento e torna o banco mais consistente. Se precisar adicionar uma categoria, faço um ALTER TABLE, o que é mais seguro do que permitir qualquer texto.

**Por que está correta:**
- Explica benefícios do ENUM
- Demonstra entendimento de validação a nível de banco
- Mostra conhecimento sobre trade-offs

---

### P7: O que é um índice UNIQUE e por que você usou em email?

**Resposta Ideal:**
Um índice UNIQUE garante que não haja valores duplicados em uma coluna. Usei UNIQUE no campo email da tabela users para impedir que dois usuários se cadastrem com o mesmo e-mail, o que causaria conflitos no login. Além disso, o índice torna as buscas por e-mail mais rápidas. Quando tentamos inserir um e-mail duplicado, o MySQL retorna erro ER_DUP_ENTRY, que tratamos no controller.

**Por que está correta:**
- Define corretamente o conceito
- Explica o propósito (evitar duplicidade)
- Menciona benefício de performance
- Cita tratamento de erro no código

---

### P8: Explique o relacionamento muitos-para-muitos entre users e lessons.

**Resposta Ideal:**
O relacionamento muitos-para-muitos existe porque um usuário pode assistir muitas aulas, e uma aula pode ser assistida por muitos usuários. Para implementar isso em banco relacional, criei uma tabela intermediária user_lesson_progress com duas chaves estrangeiras: user_id para users e lesson_id para lessons. Além disso, adicionei um UNIQUE KEY (user_id, lesson_id) para garantir que o mesmo usuário não tenha múltiplos registros para a mesma aula.

**Por que está correta:**
- Explica o conceito de N:N
- Descreve a implementação (tabela intermediária)
- Menciona o UNIQUE KEY (importante)
- Demonstra entendimento prático

---

### P9: Por que você criou uma tabela separada para user_xp_history em vez de apenas armazenar o XP total?

**Resposta Ideal:**
Criei user_xp_history para manter um registro auditável de todos os ganhos de XP, permitindo que o usuário veja seu histórico de conquistas. Além disso, isso permite implementar lógicas complexas como verificar se um bônus de conclusão de curso já foi pago (evitando pagamento duplicado). O XP total continua na tabela users para acesso rápido, enquanto o histórico detalhado fica em user_xp_history.

**Por que está correta:**
- Explica o propósito de auditoria
- Menciona caso de uso real (evitar pagamento duplicado)
- Demonstra pensamento sobre arquitetura

---

### P10: O que é ON DELETE CASCADE e onde você usou no projeto?

**Resposta Ideal:**
ON DELETE CASCADE é uma configuração de chave estrangeira que automaticamente deleta registros relacionados quando o registro pai é deletado. Usei em lessons.course_id (deleta aulas quando curso é deletado), user_lesson_progress.user_id e lesson_id (deleta progresso quando usuário ou aula é deletado), e user_xp_history.user_id (deleta histórico quando usuário é deletado). Isso evita registros órfãos e simplifica a lógica de deleção.

**Por que está correta:**
- Define o conceito corretamente
- Dá exemplos específicos do projeto
- Explica o benefício (evitar órfãos)

---

## BACKEND

### P11: Como funciona a autenticação JWT no seu sistema?

**Resposta Ideal:**
Quando o usuário faz login, o backend valida as credenciais no MySQL, gera um token JWT assinado com uma chave secreta (JWT_SECRET), e retorna o token ao frontend. O frontend armazena o token no localStorage e o envia no header Authorization de cada requisição. O middleware auth.js intercepta a requisição, verifica a assinatura do token usando a mesma chave secreta, e se válido, decodifica os dados do usuário e os anexa ao req.user.

**Por que está correta:**
- Explica o fluxo completo (login → token → requisições → validação)
- Menciona onde o token é armazenado
- Cita o middleware de validação
- Demonstra entendimento do ciclo

---

### P12: Qual a diferença entre o middleware auth.js e adminAuth.js?

**Resposta Ideal:**
O middleware auth.js valida se o token JWT é válido e extrai os dados do usuário, permitindo acesso a qualquer usuário autenticado. O adminAuth.js faz a mesma validação do token, mas adicionalmente verifica se o campo role no token é 'admin', garantindo que apenas administradores acessem as rotas protegidas. Se a role não for admin, retorna HTTP 403 Forbidden.

**Por que está correta:**
- Explica a diferença claramente
- Menciona a verificação de role
- Cita o código de status correto
- Demonstra entendimento de RBAC (Role-Based Access Control)

---

### P13: Por que você usou bcrypt para as senhas?

**Resposta Ideal:**
Usei bcrypt porque é uma função de hash projetada especificamente para senhas, com salt rounds que tornam o hash lento e resistente a ataques de força bruta e rainbow tables. Nunca armazenamos senhas em texto plano por segurança. Quando o usuário se registra, fazemos bcrypt.hash(password, 10) para gerar o hash, e no login usamos bcrypt.compare para verificar se a senha informada corresponde ao hash armazenado.

**Por que está correta:**
- Explica o propósito do bcrypt
- Menciona segurança (não armazenar em texto plano)
- Cita os métodos usados (hash e compare)
- Demonstra conhecimento de segurança

---

### P14: Explique o padrão MVC que você usou no backend.

**Resposta Ideal:**
O padrão MVC (Model-View-Controller) separa a aplicação em três camadas: Models (User.js, Course.js, Progress.js) acessam o banco de dados e executam queries SQL; Controllers (authController, courseController, etc.) recebem requisições HTTP, chamam os models e retornam respostas; Routes definem os endpoints HTTP e conectam as URLs aos controllers. Isso torna o código mais organizado, testável e manutenível.

**Por que está correta:**
- Define cada camada corretamente
- Dá exemplos do projeto
- Explica os benefícios
- Demonstra entendimento de arquitetura

---

### P15: Como você trata erros nas suas rotas?

**Resposta Ideal:**
Uso try-catch nos controllers para capturar erros síncronos e assíncronos. Quando ocorre um erro, retorno um status HTTP apropriado (400 para bad request, 404 para not found, 500 para erro interno) junto com uma mensagem JSON explicativa. Além disso, faço validações específicas como verificar se IDs são números válidos com isNaN(), e trato erros específicos do MySQL como ER_DUP_ENTRY para e-mails duplicados.

**Por que está correta:**
- Explica a estratégia de tratamento de erro
- Menciona códigos HTTP apropriados
- Cita validações específicas
- Demonstra boas práticas

---

### P16: Por que você usou async/await em vez de callbacks nas queries?

**Resposta Ideal:**
Inicialmente, o mysql2 usa callbacks, mas criei um helper que envolve a query em uma Promise para poder usar async/await. Isso torna o código mais legível, evita callback hell, e facilita o tratamento de erros com try-catch. Além disso, async/await é o padrão moderno do JavaScript para operações assíncronas, tornando o código mais fácil de entender e manter.

**Por que está correta:**
- Explica a adaptação de callbacks para Promises
- Menciona benefícios (legibilidade, evitar callback hell)
- Demonstra conhecimento de JavaScript moderno
- Cita o helper criado no projeto

---

### P17: O que é CORS e por que você habilitou no app.js?

**Resposta Ideal:**
CORS (Cross-Origin Resource Sharing) é um mecanismo de segurança do navegador que bloqueia requisições de origens diferentes. Como meu frontend roda em localhost:5173 e o backend em localhost:5000, são origens diferentes, então o navegador bloquearia as requisições sem CORS. Habilito o middleware cors() no Express para permitir que o frontend acesse o backend, enviando os headers apropriados.

**Por que está correta:**
- Define CORS corretamente
- Explica o problema (origens diferentes)
- Menciona as portas do projeto
- Demonstra entendimento de segurança web

---

### P18: Como funciona o upload de avatares no seu sistema?

**Resposta Ideal:**
Usei o middleware Multer para lidar com uploads de arquivos. Configurei o storage para salvar arquivos na pasta uploads/avatars, com nome gerado dinamicamente usando o ID do usuário e timestamp. Também configurei um fileFilter para aceitar apenas imagens (JPEG, PNG, WEBP) e um limite de 2MB. Quando o usuário faz upload, o arquivo é salvo no servidor e a URL pública é retornada para o frontend atualizar o avatar_url do usuário.

**Por que está correta:**
- Explica o uso do Multer
- Menciona a configuração (storage, filter, limite)
- Descreve o fluxo completo
- Demonstra conhecimento de upload de arquivos

---

### P19: Por que você usam variáveis de ambiente (.env)?

**Resposta Ideal:**
Uso variáveis de ambiente para armazenar informações sensíveis como senha do banco, segredo JWT e porta do servidor. Isso é uma prática de segurança importante porque evita expor essas informações no código fonte, que pode ser compartilhado em repositórios públicos. Além disso, facilita a configuração em diferentes ambientes (desenvolvimento, produção) sem alterar o código.

**Por que está correta:**
- Explica o propósito (segurança)
- Menciona tipos de dados sensíveis
- Cita benefícios para diferentes ambientes
- Demonstra boas práticas de segurança

---

### P20: Como você calcula o nível do usuário baseado no XP?

**Resposta Ideal:**
A fórmula é `Math.floor(xp / 100) + 1`. Isso significa que a cada 100 XP, o usuário sobe um nível. Por exemplo, com 0-99 XP = nível 1, 100-199 XP = nível 2, 200-299 XP = nível 3, e assim por diante. Quando o usuário ganha XP, somo ao XP atual, calculo o novo nível com essa fórmula, e atualizo ambos no banco de dados.

**Por que está correta:**
- Explica a fórmula claramente
- Dá exemplos numéricos
- Demonstra entendimento da lógica de gamificação
- Relaciona com o código do projeto

---

## FRONTEND

### P21: Como o frontend sabe se o usuário está autenticado?

**Resposta Ideal:**
O frontend usa um Contexto de Autenticação (AuthContext) que verifica se existe um token JWT no localStorage. Se o token existe, o usuário é considerado autenticado. Além disso, o componente ProtectedRoute verifica esse estado antes de renderizar rotas protegidas, redirecionando para /login se o usuário não estiver autenticado. O token também é enviado automaticamente em todas as requisições através de um interceptor do Axios.

**Por onde está correta:**
- Explica o uso de Context
- Menciona o ProtectedRoute
- Cita o interceptor do Axios
- Demonstra entendimento de autenticação no frontend

---

### P22: Qual a diferença entre useState e useEffect?

**Resposta Ideal:**
useState é usado para gerenciar estado local do componente - quando o estado muda, o componente re-renderiza. useEffect é usado para efeitos colaterais como buscar dados, assinar eventos ou manipular o DOM após a renderização. No Dashboard, uso useState para armazenar stats e courses, e useEffect para chamar a API quando o componente monta e configurar event listeners.

**Por que está correta:**
- Define cada hook corretamente
- Dá exemplos de uso
- Relaciona com o projeto
- Demonstra conhecimento de React

---

### P23: Por que você usou TypeScript no frontend?

**Resposta Ideal:**
Usei TypeScript para adicionar tipagem estática ao código, o que ajuda a detectar erros em tempo de desenvolvimento, melhora a autocompletação do IDE, e torna o código mais manutenível. Defini interfaces para User, Course, Lesson, etc., garantindo que os dados da API correspondam ao esperado. Isso é especialmente útil em projetos maiores onde a consistência de tipos é crucial.

**Por que está correta:**
- Explica benefícios do TypeScript
- Menciona interfaces do projeto
- Demonstra entendimento de tipagem estática
- Relaciona com manutenibilidade

---

### P24: Como o interceptor do Axios funciona no seu projeto?

**Resposta Ideal:**
Configurei um interceptor de request no Axios que é executado antes de cada requisição. O interceptor verifica se existe um token no localStorage com a chave 'learnai_token', e se existir, adiciona o token ao header Authorization. Isso automatiza o envio do token em todas as requisições, evitando ter que manualmente adicionar o header em cada chamada de API.

**Por que está correta:**
- Explica o propósito do interceptor
- Descreve a implementação
- Menciona o benefício (automação)
- Demonstra conhecimento de Axios

---

### P25: O que é React Router e como você usou no projeto?

**Resposta Ideal:**
React Router é uma biblioteca para gerenciar rotas em aplicações React single-page. Usei BrowserRouter para envolver a aplicação, Routes para definir as rotas, e Route para mapear URLs para componentes. Além disso, usei Navigate para redirecionamentos e useParams para acessar parâmetros de URL como o ID do curso. As rotas protegidas usam o componente ProtectedRoute para verificar autenticação.

**Por que está correta:**
- Define React Router corretamente
- Menciona componentes usados
- Cita exemplos do projeto
- Demonstra entendimento de routing

---

## ARQUITETURA

### P26: Explique o fluxo completo de quando um usuário conclui uma aula.

**Resposta Ideal:**
1. Frontend envia POST para /api/courses/:id/lessons/:lessonId/complete
2. Middleware auth valida o token JWT
3. Controller courseController.completeLesson recebe a requisição
4. Model Progress.markLessonCompleted verifica se aula já foi concluída
5. Se não concluída, faz upsert em user_lesson_progress
6. Model User.updateXP adiciona 10 XP e atualiza nível
7. Model User.updateStreak incrementa ou reseta streak
8. Verifica se curso atingiu 100% e adiciona bônus de 50 XP se necessário
9. Controller retorna resposta com mensagem e progresso atualizado
10. Frontend exibe feedback e atualiza UI

**Por que está correta:**
- Explica o fluxo passo a passo
- Menciona todos os componentes envolvidos
- Demonstra entendimento da arquitetura
- Mostra conhecimento do sistema de gamificação

---

### P27: Por que você separou models e controllers em vez de colocar tudo no controller?

**Resposta Ideal:**
Separei para seguir o princípio de responsabilidade única. Models são responsáveis apenas por acessar o banco de dados e executar queries SQL. Controllers são responsáveis por receber requisições HTTP, validar dados, chamar models e retornar respostas. Isso torna o código mais testável (posso testar models sem HTTP), reutilizável (mesmo model pode ser usado por múltiplos controllers), e manutenível (mudanças no banco afetam apenas models).

**Por que está correta:**
- Explica o princípio de responsabilidade única
- Menciona benefícios (testabilidade, reusabilidade)
- Demonstra entendimento de arquitetura limpa
- Relaciona com boas práticas

---

### P28: Como você garante que um usuário não ganhe XP múltiplas vezes pela mesma aula?

**Resposta Ideal:**
Antes de adicionar XP, verifico se a aula já foi concluída chamando getLessonProgress. Se o campo completed já for TRUE, retorno early sem adicionar XP. Além disso, para o bônus de conclusão de curso, verifico no histórico de XP se já existe um registro com o motivo "Curso concluído: [título]", evitando pagamento duplicado. O UNIQUE KEY (user_id, lesson_id) também impede registros duplicados no banco.

**Por que está correta:**
- Explica a verificação antes de adicionar XP
- Menciona o check do bônus de curso
- Cita a UNIQUE KEY no banco
- Demonstra pensamento sobre integridade

---

### P29: O que aconteceria se o banco de dados ficasse offline durante o uso?

**Resposta Ideal:**
Se o banco ficar offline, as queries no backend falhariam e retornariam erro. Os controllers catch esses erros e retornam HTTP 500 com mensagem de erro interno. O frontend receberia esse erro e poderia exibir uma mensagem amigável ao usuário. Para melhorar a experiência, poderia implementar retry automático, cache de dados no frontend, ou modo offline com sincronização posterior.

**Por que está correta:**
- Explica o comportamento atual
- Menciona o tratamento de erro
- Sugere melhorias
- Demonstra pensamento sobre resiliência

---

### P30: Como você faria para escalar este sistema para milhares de usuários?

**Resposta Ideal:**
Para escalar, implementaria: (1) Pool de conexões MySQL em vez de conexão única, (2) Cache com Redis para dados frequentemente acessados como cursos, (3) Paginação nas listagens para não carregar tudo de uma vez, (4) CDN para servir vídeos e imagens estáticas, (5) Load balancer para distribuir requisições entre múltiplas instâncias do backend, (6) Índices no banco para otimizar queries, (7) Separar banco de leitura e escrita se necessário.

**Por que está correta:**
- Menciona estratégias de escalabilidade reais
- Cita tecnologias apropriadas (Redis, CDN)
- Demonstra conhecimento de arquitetura de sistemas
- Relaciona com o projeto atual

---

# 7. SIMULAÇÃO DE ALTERAÇÕES

## 7.1 Adicionar um Novo Campo

**Cenário:** Professor pede para adicionar um campo `phone` (telefone) na tabela users.

### O que deve ser alterado:

**1. Banco de Dados (schema.sql)**
```sql
ALTER TABLE users ADD COLUMN phone VARCHAR(20) DEFAULT NULL;
```

**2. Model (User.js)**
Não precisa alteração, pois o model não seleciona colunas específicas (usa SELECT *)

**3. Controller (authController.js)**
```javascript
exports.register = async (req, res) => {
  const { name, email, password, phone } = req.body;  // Adiciona phone
  
  const hash = await bcrypt.hash(password, 10);
  
  db.query(
    "INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)",
    [name, email, hash, phone || null],  // Adiciona phone
    (err, result) => {
      // ... resto igual
    }
  );
};
```

**4. Frontend (types/index.ts)**
```typescript
export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;  // Adiciona phone
  level: number;
  xp: number;
  streak_days: number;
  avatar_url?: string;
  created_at?: string;
}
```

**5. Frontend (Register.tsx)**
```typescript
const [phone, setPhone] = useState("");

// No formulário, adicionar input de telefone
<input
  type="tel"
  placeholder="Telefone"
  value={phone}
  onChange={(e) => setPhone(e.target.value)}
/>

// No submit, incluir phone
await register(name, email, password, phone);
```

**Impacto da Mudança:**
- Usuários existentes terão phone NULL (compatível com DEFAULT NULL)
- Novos registros poderão informar telefone
- Frontend precisa validar formato do telefone
- Backend deve sanitizar o input

---

## 7.2 Criar uma Nova Tabela

**Cenário:** Professor pede para criar uma tabela de certificados quando usuário completa um curso.

### O que deve ser alterado:

**1. Banco de Dados (schema.sql)**
```sql
CREATE TABLE IF NOT EXISTS certificates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  certificate_url VARCHAR(255) DEFAULT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_course (user_id, course_id)
);
```

**2. Model (criar Certificate.js)**
```javascript
const db = require("../database/db");

const query = (sql, params) => {
  return new Promise((resolve, reject) => {
    db.query(sql, params, (err, results) => {
      if (err) return reject(err);
      resolve(results);
    });
  });
};

const issueCertificate = async (userId, courseId) => {
  const sql = `
    INSERT INTO certificates (user_id, course_id)
    VALUES (?, ?)
    ON DUPLICATE KEY UPDATE issued_at = NOW()
  `;
  return query(sql, [userId, courseId]);
};

const getUserCertificates = async (userId) => {
  const sql = `
    SELECT c.*, co.title AS course_title, co.icon_url
    FROM certificates c
    JOIN courses co ON co.id = c.course_id
    WHERE c.user_id = ?
    ORDER BY c.issued_at DESC
  `;
  return query(sql, [userId]);
};

module.exports = {
  issueCertificate,
  getUserCertificates,
  query
};
```

**3. Controller (courseController.js)**
```javascript
const Certificate = require("../models/Certificate");

exports.completeLesson = async (req, res) => {
  // ... código existente
  
  const result = await Progress.markLessonCompleted(userId, lessonId);
  
  // Adicionar verificação de conclusão de curso
  if (result.courseCompletedBonus) {
    await Certificate.issueCertificate(userId, courseId);
  }
  
  return res.json({
    message: result.alreadyCompleted ? "Aula já estava concluída!" : "Aula concluída com sucesso! +10 XP",
    alreadyCompleted: result.alreadyCompleted,
    courseCompletedBonus: result.courseCompletedBonus,
    progress: result.progress,
  });
};
```

**4. Routes (userRoutes.js)**
```javascript
const Certificate = require("../models/Certificate");

router.get("/user/certificates", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const certificates = await Certificate.getUserCertificates(userId);
    return res.json(certificates);
  } catch (error) {
    console.error("Erro ao buscar certificados:", error);
    return res.status(500).json({ 
      message: "Erro ao buscar certificados", 
      error: error.message 
    });
  }
});
```

**5. Frontend (types/index.ts)**
```typescript
export interface Certificate {
  id: number;
  user_id: number;
  course_id: number;
  course_title: string;
  icon_url: string;
  issued_at: string;
  certificate_url?: string;
}
```

**6. Frontend (services/api.ts)**
```typescript
export const getUserCertificates = async (): Promise<Certificate[]> => {
  const response = await api.get<Certificate[]>("/api/user/certificates");
  return response.data;
};
```

**Impacto da Mudança:**
- Certificados são emitidos automaticamente ao completar curso
- UNIQUE KEY impede múltiplos certificados para mesmo curso
- CASCADE deleta certificados se usuário ou curso for deletado
- Nova rota para listar certificados do usuário

---

## 7.3 Criar um Novo Relacionamento

**Cenário:** Professor pede para permitir que usuários possam favoritar cursos.

### O que deve ser alterado:

**1. Banco de Dados (schema.sql)**
```sql
CREATE TABLE IF NOT EXISTS user_favorites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_course (user_id, course_id)
);
```

**2. Model (criar Favorite.js)**
```javascript
const { query } = require("./Course");

const addFavorite = async (userId, courseId) => {
  const sql = "INSERT INTO user_favorites (user_id, course_id) VALUES (?, ?)";
  return query(sql, [userId, courseId]);
};

const removeFavorite = async (userId, courseId) => {
  const sql = "DELETE FROM user_favorites WHERE user_id = ? AND course_id = ?";
  return query(sql, [userId, courseId]);
};

const getUserFavorites = async (userId) => {
  const sql = `
    SELECT c.*, f.created_at AS favorited_at
    FROM user_favorites f
    JOIN courses c ON c.id = f.course_id
    WHERE f.user_id = ?
    ORDER BY f.created_at DESC
  `;
  return query(sql, [userId]);
};

const isFavorite = async (userId, courseId) => {
  const sql = "SELECT * FROM user_favorites WHERE user_id = ? AND course_id = ?";
  const results = await query(sql, [userId, courseId]);
  return results.length > 0;
};

module.exports = {
  addFavorite,
  removeFavorite,
  getUserFavorites,
  isFavorite
};
```

**3. Controller (userController.js)**
```javascript
const Favorite = require("../models/Favorite");

exports.addFavorite = async (req, res) => {
  try {
    const userId = req.user.id;
    const { course_id } = req.body;
    
    await Favorite.addFavorite(userId, course_id);
    
    return res.json({ message: "Curso adicionado aos favoritos" });
  } catch (error) {
    console.error("Erro ao adicionar favorito:", error);
    return res.status(500).json({ 
      message: "Erro ao adicionar favorito", 
      error: error.message 
    });
  }
};

exports.removeFavorite = async (req, res) => {
  try {
    const userId = req.user.id;
    const courseId = parseInt(req.params.courseId);
    
    await Favorite.removeFavorite(userId, courseId);
    
    return res.json({ message: "Curso removido dos favoritos" });
  } catch (error) {
    console.error("Erro ao remover favorito:", error);
    return res.status(500).json({ 
      message: "Erro ao remover favorito", 
      error: error.message 
    });
  }
};
```

**4. Routes (userRoutes.js)**
```javascript
router.post("/user/favorites", auth, userController.addFavorite);
router.delete("/user/favorites/:courseId", auth, userController.removeFavorite);
```

**5. Frontend (services/api.ts)**
```typescript
export const addFavorite = async (courseId: number): Promise<any> => {
  const response = await api.post("/api/user/favorites", { course_id: courseId });
  return response.data;
};

export const removeFavorite = async (courseId: number): Promise<any> => {
  const response = await api.delete(`/api/user/favorites/${courseId}`);
  return response.data;
};
```

**Impacto da Mudança:**
- Relacionamento N:N entre users e courses (similar a lessons)
- UNIQUE KEY impede duplicidade
- CASCADE mantém integridade
- Usuários podem favoritar/desfavoritar cursos

---

## 7.4 Alterar um Tipo de Dado

**Cenário:** Professor pede para mudar o campo `level` de INT para SMALLINT para economizar espaço.

### O que deve ser alterado:

**1. Banco de Dados (schema.sql)**
```sql
ALTER TABLE users MODIFY COLUMN level SMALLINT DEFAULT 1;
```

**2. Model (User.js)**
Não precisa alteração, pois JavaScript não distingue INT de SMALLINT

**3. Frontend (types/index.ts)**
Não precisa alteração, TypeScript number aceita ambos

**Impacto da Mudança:**
- SMALLINT usa 2 bytes em vez de 4 bytes (50% economia)
- Aceita valores de -32768 a 32767 (suficiente para níveis)
- Dados existentes são preservados
- Aplicação continua funcionando normalmente

---

## 7.5 Criar uma Nova Rota

**Cenário:** Professor pede para criar uma rota que lista os cursos mais populares (mais alunos).

### O que deve ser alterado:

**1. Model (Course.js)**
```javascript
const getPopularCourses = async (limit = 5) => {
  const sql = `
    SELECT c.*, 
           COUNT(DISTINCT ucp.user_id) AS student_count
    FROM courses c
    LEFT JOIN user_lesson_progress ulp ON ulp.lesson_id IN (
      SELECT id FROM lessons WHERE course_id = c.id
    )
    LEFT JOIN user_course_progress ucp ON ucp.course_id = c.id AND ucp.percentage > 0
    GROUP BY c.id
    ORDER BY student_count DESC
    LIMIT ?
  `;
  return query(sql, [limit]);
};
```

**2. Controller (courseController.js)**
```javascript
exports.getPopularCourses = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const courses = await Course.getPopularCourses(limit);
    return res.json(courses);
  } catch (error) {
    console.error("Erro ao listar cursos populares:", error);
    return res.status(500).json({
      message: "Erro ao listar cursos populares",
      error: error.message,
    });
  }
};
```

**3. Routes (courseRoutes.js)**
```javascript
router.get("/courses/popular", auth, courseController.getPopularCourses);
```

**4. Frontend (services/api.ts)**
```typescript
export const getPopularCourses = async (limit?: number): Promise<Course[]> => {
  const response = await api.get<Course[]>("/api/courses/popular", {
    params: limit ? { limit } : {}
  });
  return response.data;
};
```

**Impacto da Mudança:**
- Nova rota GET /api/courses/popular
- Retorna cursos ordenados por número de alunos
- Parâmetro opcional limit para controlar quantidade
- Pode ser usado na home page para destacar cursos populares

---

## 7.6 Criar uma Nova Query

**Cenário:** Professor pede para criar uma query que busca o ranking dos usuários por XP.

### O que deve ser alterado:

**1. Model (User.js)**
```javascript
const getXPLeaderboard = async (limit = 10) => {
  const sql = `
    SELECT id, name, level, xp, avatar_url
    FROM users
    ORDER BY xp DESC
    LIMIT ?
  `;
  return query(sql, [limit]);
};
```

**2. Controller (userController.js)**
```javascript
exports.getLeaderboard = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const leaderboard = await User.getXPLeaderboard(limit);
    return res.json(leaderboard);
  } catch (error) {
    console.error("Erro ao buscar ranking:", error);
    return res.status(500).json({ 
      message: "Erro ao buscar ranking", 
      error: error.message 
    });
  }
};
```

**3. Routes (userRoutes.js)**
```javascript
router.get("/user/leaderboard", auth, userController.getLeaderboard);
```

**4. Frontend (services/api.ts)**
```typescript
export const getLeaderboard = async (limit?: number): Promise<User[]> => {
  const response = await api.get<User[]>("/api/user/leaderboard", {
    params: limit ? { limit } : {}
  });
  return response.data;
};
```

**Impacto da Mudança:**
- Nova funcionalidade de ranking
- Ordena usuários por XP (maior para menor)
- Pode ser usado para gamificação adicional
- Limit controla quantidade de posições exibidas

---

# 8. PONTOS FRACOS - ANÁLISE CRÍTICA

## 8.1 O que você provavelmente teria dificuldade para explicar

### 1. Lógica de Cálculo de Streak com Fuso Horário
**Dificuldade:** A lógica em `User.updateStreak` envolve cálculos complexos de data com timezone offset, UTC conversion, e diferença de dias.

**Como preparar:**
- Estude a função `updateStreak` linha por linha
- Entenda por que usamos `Date.UTC()` em vez de diferença direta
- Pratique explicando os três casos: estudou hoje, ontem, ou antes

### 2. VIEW user_course_progress
**Dificuldade:** A VIEW usa CROSS JOIN, LEFT JOIN aninhados, COALESCE, e CASE complexos.

**Como preparar:**
- Desenhe o diagrama de tabelas envolvidas
- Explique cada parte da query separadamente
- Entenda por que CROSS JOIN (todos usuários com todos cursos)

### 3. ON DUPLICATE KEY UPDATE
**Dificuldade:** Sintaxe específica do MySQL para upsert pode não ser intuitiva.

**Como preparar:**
- Memorize a sintaxe: `INSERT ... ON DUPLICATE KEY UPDATE`
- Entenda quando é usado (tabela com UNIQUE KEY)
- Dê exemplos de quando seria útil

### 4. Lógica de Gamificação (XP + Nível + Bônus)
**Dificuldade:** Múltiplas interações: aula concluída → XP → streak → verificação de curso → bônus.

**Como preparar:**
- Crie um fluxograma do processo
- Explique cada passo em ordem
- Entenda por que verificamos se bônus já foi pago

### 5. Interceptor do Axios
**Dificuldade:** Conceito de interceptor pode ser abstrato se nunca viu antes.

**Como preparar:**
- Entenda que interceptor é middleware no cliente
- Explique que é executado antes de cada requisição
- Dê exemplos de outros usos (logging, error handling)

---

## 8.2 Conceitos que precisa estudar melhor

### 1. Transações no MySQL
**O que é:** Grupo de queries que devem ser executadas todas ou nenhuma (ACID).

**Por que estudar:** Seu sistema não usa transações, mas o professor pode perguntar.

**Exemplo de uso:**
```javascript
connection.beginTransaction();
try {
  await connection.query(query1);
  await connection.query(query2);
  await connection.commit();
} catch (err) {
  await connection.rollback();
}
```

### 2. Índices no MySQL
**O que é:** Estruturas que aceleram buscas, mas tornam escritas mais lentas.

**Por que estudar:** Você tem poucos índices, o professor pode perguntar sobre otimização.

**Exemplo:**
```sql
CREATE INDEX idx_user_lesson ON user_lesson_progress(user_id, lesson_id);
```

### 3. JOIN Types (INNER, LEFT, RIGHT, FULL)
**O que é:** Diferentes formas de combinar tabelas.

**Por que estudar:** Você usa LEFT JOIN, mas pode precisar explicar diferenças.

**Resumo rápido:**
- INNER JOIN: apenas registros com match em ambas tabelas
- LEFT JOIN: todos da tabela esquerda, match da direita (NULL se não)
- RIGHT JOIN: todos da tabela direita, match da esquerda
- FULL JOIN: todos de ambas (MySQL não suporta nativamente)

### 4. Normalização de Banco de Dados
**O que é:** Processo de organizar tabelas para reduzir redundância.

**Por que estudar:** Professor pode perguntar se seu banco está normalizado.

**Seu banco:**
- 1NF: Sim (todos os campos são atômicos)
- 2NF: Sim (dependências parciais resolvidas)
- 3NF: Sim (dependências transitivas resolvidas)

### 5. Pool de Conexões
**O que é:** Conjunto de conexões reutilizáveis em vez de criar uma nova cada vez.

**Por que estudar:** Seu sistema usa conexão única, não pool. Professor pode perguntar sobre escalabilidade.

**Implementação com mysql2:**
```javascript
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10
});
```

---

## 8.3 Possíveis perguntas que poderiam pegar desprevenido

### P1: "Por que você não usou transações ao atualizar XP e streak?"
**Resposta preparada:**
"Não usei transações porque as operações são independentes: se o XP for atualizado mas o streak falhar, não há problema crítico. No entanto, para maior integridade, poderia envolver ambas em uma transação para garantir atomicidade."

### P2: "Se dois usuários concluírem a mesma aula ao mesmo tempo, o que acontece?"
**Resposta preparada:**
"O UNIQUE KEY (user_id, lesson_id) impede conflitos porque cada usuário tem seu próprio registro. Se fosse o mesmo usuário tentando concluir a mesma aula duas vezes simultaneamente, o ON DUPLICATE KEY UPDATE garantiria consistência."

### P3: "Por que você não usou ORM como Sequelize ou Prisma?"
**Resposta preparada:**
"Optei por queries SQL diretas para ter controle total sobre o SQL, melhor entendimento do que está acontecendo, e evitar overhead de abstração. ORM seria útil para projetos maiores com equipes, mas para este projeto, SQL direto é mais apropriado."

### P4: "Como você faria backup do banco de dados?"
**Resposta preparada:**
"Usaria mysqldump para exportar: `mysqldump -u root -p learnai > backup.sql`. Para restaurar: `mysql -u root -p learnai < backup.sql`. Em produção, configuraria backups automáticos com cron jobs."

### P5: "Seu sistema não tem validação de e-mail. Como você implementaria?"
**Resposta preparada:**
"Adicionaria um campo email_verified (BOOLEAN) na tabela users. No registro, enviaria um e-mail com token de verificação. Quando usuário clicar no link, validaria o token e setaria email_verified = TRUE. O middleware auth verificaria esse campo."

### P6: "Por que você armazena o token no localStorage e não em cookies httpOnly?"
**Resposta preparada:**
"LocalStorage é mais simples de implementar, mas cookies httpOnly seriam mais seguros contra XSS. Para melhorar segurança, poderia mudar para cookies com flag httpOnly e sameSite."

### P7: "Como você implementaria recuperação de senha?"
**Resposta preparada:**
"Adicionaria tabela password_reset_tokens com user_id, token (UUID), expires_at. No esqueci senha, geraria token com expiração de 1 hora e enviaria por e-mail. Na rota de reset, validaria token e atualizaria senha."

### P8: "Seu sistema não tem rate limiting. O que aconteceria em caso de ataque?"
**Resposta preparada:**
"Sem rate limiting, um atacante poderia fazer milhares de requisições por segundo, sobrecarregando o servidor. Implementaria express-rate-limit para limitar requisições por IP, especialmente em rotas de login e registro."

### P9: "Por que você não usam TypeScript no backend?"
**Resposta preparada:**
"Usei JavaScript para simplicidade e rapidez de desenvolvimento. TypeScript adicionaria tipagem estática, melhorando autocompletação e detectando erros em tempo de compilação. Para projetos maiores ou em equipe, seria recomendável."

### P10: "Como você monitoraria erros em produção?"
**Resposta preparada:**
"Integraria serviço como Sentry ou Bugsnag para capturar erros automaticamente. Também usaria Winston para logging estruturado no backend, com diferentes níveis (error, warn, info, debug)."

---

# 9. ROTEIRO DE APRESENTAÇÃO (5-10 MINUTOS)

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
- Painel administrativo para gerenciamento de conteúdo

### 3. Arquitetura (1 minuto)
- **Frontend:** React + TypeScript + Vite
- **Backend:** Node.js + Express
- **Banco de Dados:** MySQL
- **Comunicação:** REST API com JSON
- **Autenticação:** JWT (JSON Web Tokens)

### 4. Banco de Dados (2 minutos)
- **7 tabelas principais:**
  - `users`: Usuários/estudantes
  - `courses`: Cursos disponíveis
  - `lessons`: Aulas dos cursos
  - `user_lesson_progress`: Progresso por aula
  - `user_xp_history`: Histórico de XP
  - `admins`: Administradores
  - `admin_logs`: Logs de auditoria
- **1 VIEW:** `user_course_progress` (calcula progresso dinamicamente)
- **Relacionamentos:**
  - courses ↔ lessons (1:N)
  - users ↔ lessons (N:N via user_lesson_progress)
  - users ↔ user_xp_history (1:N)

### 5. Backend e API (2 minutos)
- **Padrão MVC:** Models, Controllers, Routes
- **Models:** Acessam banco de dados, executam queries SQL
- **Controllers:** Recebem requisições, chamam models, retornam respostas
- **Routes:** Definem endpoints HTTP
- **Middlewares:**
  - `auth.js`: Valida token JWT de usuários
  - `adminAuth.js`: Valida token e role de admin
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
  - Criação de curso/aula (admin)
- **Read:**
  - Listar cursos (SELECT com LEFT JOIN para progresso)
  - Buscar estatísticas (SELECT com agregações)
- **Update:**
  - Atualizar perfil (UPDATE em users)
  - Concluir aula (UPSERT em user_lesson_progress)
  - Atualizar XP (UPDATE em users + INSERT em user_xp_history)
- **Delete:**
  - Deletar curso (DELETE com CASCADE)
  - Deletar usuário (DELETE com CASCADE)

### 9. Conclusão (30 segundos)
- Sistema funcional e completo
- Boas práticas de segurança (bcrypt, JWT)
- Integridade referencial no banco (FKs, CASCADE)
- Escalável para crescimento futuro
- Pronto para uso em ambiente de produção

---

# 10. GUIA DE EMERGÊNCIA

## 10.1 Como Identificar Onde Alterar

### Fluxo de Decisão:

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

### Dicas Rápidas:

- **Mudança em tabela/coluna:** schema.sql
- **Nova query SQL:** Model correspondente
- **Novo endpoint:** Route + Controller
- **Lógica complexa:** Controller
- **Acesso direto ao banco:** Model
- **Validação de token:** Middleware
- **Interface visual:** Frontend (pages/components)
- **Tipo de dado:** types/index.ts
- **Chamada de API:** services/api.ts

---

## 10.2 Como Modificar Tabelas

### Passo 1: Identificar a tabela
- Pergunte: "Qual tabela precisa ser alterada?"
- Exemplo: users, courses, lessons

### Passo 2: Escrever o ALTER TABLE
```sql
-- Adicionar coluna
ALTER TABLE nome_tabela ADD COLUMN nome_coluna tipo_dado;

-- Modificar coluna
ALTER TABLE nome_tabela MODIFY COLUMN nome_coluna novo_tipo;

-- Deletar coluna
ALTER TABLE nome_tabela DROP COLUMN nome_coluna;

-- Adicionar FK
ALTER TABLE nome_tabela 
ADD CONSTRAINT nome_fk 
FOREIGN KEY (coluna) REFERENCES tabela_ref(id);

-- Adicionar índice
CREATE INDEX nome_idx ON nome_tabela(coluna);
```

### Passo 3: Executar no MySQL
```bash
mysql -u root -p learnai < schema.sql
```
Ou via MySQL Workbench/phpMyAdmin

### Passo 4: Atualizar código se necessário
- Model: Se query seleciona colunas específicas
- Controller: Se usa a coluna alterada
- Frontend: Se exibe a coluna

### Passo 5: Testar
- Reinicie o backend
- Faça uma requisição que usa a tabela
- Verifique se funciona

---

## 10.3 Como Modificar Rotas

### Passo 1: Identificar o arquivo de rota
- `/auth/*` → authRoutes.js
- `/api/courses/*` → courseRoutes.js
- `/api/user/*` → userRoutes.js
- `/api/admin/*` → adminRoutes.js

### Passo 2: Adicionar nova rota
```javascript
// Exemplo em courseRoutes.js
router.get("/cursos/nova-rota", auth, courseController.novaFuncao);
```

### Passo 3: Criar/Modificar controller
```javascript
// Exemplo em courseController.js
exports.novaFuncao = async (req, res) => {
  try {
    // Lógica aqui
    return res.json({ message: "Sucesso" });
  } catch (error) {
    return res.status(500).json({ message: "Erro" });
  }
};
```

### Passo 4: Se necessário, criar/Modificar model
```javascript
// Exemplo em Course.js
const novaQuery = async (param) => {
  const sql = "SELECT * FROM tabela WHERE coluna = ?";
  return query(sql, [param]);
};
```

### Passo 5: Testar
- Reinicie o backend
- Use Postman/Insomnia para testar a rota
- Verifique resposta

---

## 10.4 Como Modificar Queries

### Passo 1: Identificar o model
- Operações com users → User.js
- Operações com courses → Course.js
- Operações com progresso → Progress.js

### Passo 2: Localizar a query
- Procure pela função que faz a operação desejada
- Exemplo: getCourses, getUserStats, markLessonCompleted

### Passo 3: Modificar a query
```javascript
// Antes
const sql = "SELECT * FROM courses";

// Depois (adicionando filtro)
const sql = "SELECT * FROM courses WHERE category = ?";
const params = [category];
```

### Passo 4: Atualizar parâmetros
- Se adicionou placeholders (?), adicione parâmetros ao array
- Mantenha ordem correta

### Passo 5: Testar
- Reinicie o backend
- Faça uma requisição que usa a query
- Verifique resultado

---

## 10.5 Como Testar se Funcionou

### Testes Manuais:

#### 1. Testar Backend
```bash
# Reiniciar servidor
cd backend/server/server
npm run dev

# Testar com curl
curl http://localhost:5000/api/courses
curl -H "Authorization: token" http://localhost:5000/api/user/stats
```

#### 2. Testar com Postman/Insomnia
- Importe a coleção de requisições
- Configure o token JWT
- Execute cada requisição
- Verifique status code e response body

#### 3. Testar Frontend
```bash
cd Plataforma-Learnai
npm run dev
```
- Abra http://localhost:5173
- Navegue pela aplicação
- Verifique se a alteração aparece

#### 4. Testar Banco de Dados
```bash
mysql -u root -p learnai
```
```sql
-- Verificar se tabela foi alterada
DESCRIBE nome_tabela;

-- Verificar dados
SELECT * FROM nome_tabela LIMIT 10;

-- Verificar se query funciona
SELECT * FROM view_nome;
```

### Testes Automatizados (se tiver tempo):

#### 1. Testar Model
```javascript
// test/models/course.test.js
const Course = require("../src/models/Course");

test("getCourses retorna cursos", async () => {
  const courses = await Course.getCourses(1);
  expect(courses.length).toBeGreaterThan(0);
});
```

#### 2. Testar Controller
```javascript
// test/controllers/courseController.test.js
const request = require("supertest");
const app = require("../src/app");

test("GET /api/courses retorna 200", async () => {
  const response = await request(app)
    .get("/api/courses")
    .set("Authorization", "valid_token");
  expect(response.status).toBe(200);
});
```

### Checklist de Validação:

- [ ] Backend iniciou sem erros
- [ ] Rota retorna status code correto (200, 201, 400, 404, 500)
- [ ] Response body tem estrutura esperada
- [ ] Dados no banco estão corretos
- [ ] Frontend exibe os dados corretamente
- [ ] Não há erros no console do navegador
- [ ] Funciona com usuário autenticado
- [ ] Funciona sem usuário autenticado (se aplicável)
- [ ] CASCADE funciona (se deletou algo)
- [ ] Validações funcionam (se adicionou)

---

## 10.6 Comportar-se se Não Souber

### Estratégias:

#### 1. Seja honesto
"Não tenho certeza sobre isso, mas posso explicar o que entendo..."

#### 2. Relacione com o que sabe
"Não implementei X, mas implementei Y que é similar..."

#### 3. Peça esclarecimento
"Você poderia dar um exemplo de como isso funcionaria?"

#### 4. Explique seu raciocínio
"Eu faria assim porque... mas pode haver outras abordagens."

#### 5. Admita limitações
"Para este projeto, optei por X por simplicidade, mas em produção usaria Y."

### Frases de Emergência:

- "Essa é uma excelente pergunta. No meu projeto, eu fiz dessa forma, mas entendo que poderia ser feito de outra maneira..."
- "Não implementei essa funcionalidade específica, mas a arquitetura atual permitiria adicionar facilmente..."
- "Para manter o escopo do projeto gerenciável, optei por uma abordagem mais simples, mas reconheço que em um sistema de produção seria necessário..."
- "Essa é uma área onde eu gostaria de aprofundar mais. Para este projeto, usei uma solução básica, mas estou ciente de que existem abordagens mais robustas."

---

# CONCLUSÃO

Este guia preparou você para uma apresentação técnica completa da Plataforma LearnAI. Você agora tem:

1. **Entendimento profundo do sistema** - Do frontend ao banco de dados
2. **Explicações técnicas detalhadas** - Para cada componente e decisão
3. **30 perguntas simuladas com respostas** - Para praticar
4. **Exemplos de alterações** - Para mostrar flexibilidade
5. **Identificação de pontos fracos** - Para estudar mais
6. **Roteiro de apresentação** - Para estruturar sua fala
7. **Guia de emergência** - Para lidar com imprevistos

**Dicas Finais:**

- **Pratique em voz alta** - Explique o projeto como se estivesse apresentando
- **Use o sistema** - Navegue pela aplicação enquanto explica
- **Seja confiante** - Você construiu um sistema funcional e completo
- **Seja honesto** - Se não souber algo, admita e explique seu raciocínio
- **Foque no essencial** - Não tente explicar tudo, destaque os pontos fortes

**Boa sorte na apresentação! 🚀**
