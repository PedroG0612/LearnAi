-- =====================================================================
-- SCHEMA DE BANCO DE DADOS - PLATAFORMA LEARNAI
-- =====================================================================

CREATE DATABASE IF NOT EXISTS learnai;
USE learnai;

-- Drop views and tables if they exist to avoid column mismatch errors
-- Disable foreign key checks to drop tables with dependencies
SET FOREIGN_KEY_CHECKS = 0;
DROP VIEW IF EXISTS user_course_progress;
DROP TABLE IF EXISTS user_lesson_progress;
DROP TABLE IF EXISTS user_xp_history;
DROP TABLE IF EXISTS lessons;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS admin_logs;
DROP TABLE IF EXISTS admins;
DROP TABLE IF EXISTS users;
-- Also drop any old tables that might exist from previous implementations
DROP TABLE IF EXISTS progress;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Tabela de Usuários (Cria se não existir, ou garante integridade)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  avatar_url VARCHAR(255) DEFAULT NULL,
  level INT DEFAULT 1,
  xp INT DEFAULT 0,
  streak_days INT DEFAULT 0,
  last_study_date DATE DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Garante que, se a tabela já existir de implementações anteriores, ela tenha as colunas extras necessárias para a gamificação
-- Nota: Opcional dependendo do estado atual, mas adicionado para compatibilidade máxima e segurança.
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS level INT DEFAULT 1;
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS xp INT DEFAULT 0;
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS streak_days INT DEFAULT 0;
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS last_study_date DATE DEFAULT NULL;
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(255) DEFAULT NULL;

-- 2. Tabela de Cursos
CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category ENUM('Programacao', 'Design', 'IA') NOT NULL,
  icon_url VARCHAR(255) DEFAULT NULL,
  is_free BOOLEAN DEFAULT TRUE,
  total_lessons INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabela de Aulas (Lessons)
CREATE TABLE IF NOT EXISTS lessons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  video_url VARCHAR(255) DEFAULT NULL,
  duration_seconds INT DEFAULT 0,
  order_index INT NOT NULL,
  content_text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- 4. Tabela de Progresso do Usuário por Aula
CREATE TABLE IF NOT EXISTS user_lesson_progress (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  lesson_id INT NOT NULL,
  watched_seconds INT DEFAULT 0,
  completed BOOLEAN DEFAULT FALSE,
  completed_at DATETIME DEFAULT NULL,
  UNIQUE KEY unique_user_lesson (user_id, lesson_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
);

-- 5. Tabela de Histórico de XP do Usuário
CREATE TABLE IF NOT EXISTS user_xp_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  xp_gained INT NOT NULL,
  reason VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 6. VIEW de Progresso do Usuário por Curso (Calcula dinamicamente a % real do banco)
CREATE OR REPLACE VIEW user_course_progress AS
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


-- =====================================================================
-- INSERÇÃO DE DADOS DE SEED REAIS (CURSOS E AULAS)
-- =====================================================================

-- Limpa os dados existentes nos cursos para evitar duplicidade de IDs no seed limpo
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE user_lesson_progress;
TRUNCATE TABLE user_xp_history;
TRUNCATE TABLE lessons;
TRUNCATE TABLE courses;
SET FOREIGN_KEY_CHECKS = 1;

-- Inserir os 4 Cursos Reais
INSERT INTO courses (id, title, description, category, icon_url, is_free, total_lessons) VALUES
(1, 'React Avançado', 'Domine padrões de projeto, arquitetura de componentes, hooks personalizados, gerenciamento de estado global e otimizações de performance no React.', 'Programacao', '⚛️', 1, 4),
(2, 'TypeScript na Prática', 'Aprenda tipagem estática do básico ao avançado com generics, utility types, decoradores e integrações em aplicações modernas.', 'Programacao', '📘', 1, 3),
(3, 'Node.js API com Express', 'Construa APIs REST eficientes, escaláveis e seguras usando Express, arquitetura MVC, banco de dados MySQL com padrões assíncronos e autenticação JWT.', 'Programacao', '🟢', 1, 3),
(4, 'Machine Learning com Python', 'Uma introdução prática à inteligência artificial e aprendizado de máquina, utilizando algoritmos clássicos de regressão, classificação e florestas aleatórias.', 'IA', '🤖', 1, 3);

-- Inserir Aulas do Curso 1: React Avançado
INSERT INTO lessons (id, course_id, title, description, video_url, duration_seconds, order_index, content_text) VALUES
(1, 1, 'Estado Global com Context API', 'Entenda como compartilhar estados entre múltiplos componentes sem "prop drilling" usando a Context API nativa do React.', 'https://www.youtube.com/embed/Yt-jO4GjN6I', 420, 1, 
'A Context API é uma funcionalidade nativa do React desenvolvida para resolver o problema clássico de "prop drilling", que ocorre quando precisamos passar propriedades por múltiplos níveis de componentes aninhados. Ao criar um contexto com createContext(), nós definimos um provedor (Provider) que encapsula nossa árvore de componentes. Qualquer componente filho dentro desse provedor pode consumir as informações diretamente através do hook useContext(), simplificando o compartilhamento de estados globais como preferências de tema, dados do usuário autenticado ou itens de um carrinho de compras de maneira limpa e sustentável. No entanto, deve-se tomar cuidado para evitar re-renderizações desnecessárias em árvores complexas.'),

(2, 1, 'Performance com useMemo e useCallback', 'Aprenda a otimizar a performance da sua aplicação React memorizando valores calculados e referências de funções.', 'https://www.youtube.com/embed/3wVnI2C5KQA', 600, 2, 
'No React, toda vez que o estado de um componente muda, ele e seus filhos são re-renderizados. Para otimizar esse comportamento e evitar processamentos custosos desnecessários, utilizamos a memorização. O hook useMemo armazena o resultado de uma computação pesada, recalculando-o apenas quando suas dependências declaradas sofrem alterações. Já o hook useCallback memoriza a própria referência de uma função, garantindo que ela não seja recriada a cada ciclo de renderização. Isso é crucial quando passamos funções como propriedades para componentes filhos otimizados com React.memo, mantendo a igualdade referencial e impulsionando a velocidade de renderização da interface.'),

(3, 1, 'Hooks Customizados Personalizados', 'Aprenda a encapsular e reutilizar lógicas de estado complexas criando seus próprios hooks personalizados.', 'https://www.youtube.com/embed/J-g9ZJEMcTE', 480, 3, 
'Os hooks customizados (custom hooks) são funções JavaScript cujos nomes começam obrigatoriamente com a palavra "use" e que podem chamar outros hooks do React. Eles representam um divisor de águas na arquitetura de aplicações React, pois permitem extrair a lógica de estado e efeitos de dentro dos componentes visuais para arquivos reutilizáveis e isolados. Por exemplo, você pode criar um hook chamado useFetch para gerenciar requisições HTTP, estados de erro e loading de forma centralizada. Isso deixa o seu componente visual extremamente enxuto, focado apenas em renderizar o JSX, promovendo uma base de código modular, legível e fácil de testar.'),

(4, 1, 'Padrões de Renderização e Suspense', 'Descubra como gerenciar estados de carregamento assíncronos e utilizar o React Suspense para melhorar a UX.', 'https://www.youtube.com/embed/h_G9X5gqL8s', 540, 4, 
'O React Suspense é um recurso revolucionário que permite aos desenvolvedores gerenciar declarativamente estados de carregamento assíncrono para seus componentes. Em vez de gerenciar manualmente variáveis booleanas como isLoading em cada componente, o Suspense permite suspender a renderização de uma subárvore de componentes até que seus recursos associados (como dados de uma API ou códigos carregados via lazy-loading) estejam totalmente prontos. Enquanto os recursos carregam, o React exibe um componente de fallback fornecido pelo desenvolvedor (ex: um skeleton screen ou spinner). Isso resulta em uma experiência de usuário (UX) muito mais suave, unificada e integrada.');

-- Inserir Aulas do Curso 2: TypeScript na Prática
INSERT INTO lessons (id, course_id, title, description, video_url, duration_seconds, order_index, content_text) VALUES
(5, 2, 'Tipagem Avançada e Generics', 'Eleve o nível do seu código TypeScript aprendendo a criar tipos dinâmicos e reutilizáveis com Generics.', 'https://www.youtube.com/embed/nVi5MTJ864c', 500, 1, 
'Generics (Genéricos) são um dos recursos mais poderosos do TypeScript. Eles permitem que os desenvolvedores criem componentes, funções, classes e interfaces reutilizáveis que operam sobre uma variedade de tipos, ao mesmo tempo em que preservam a segurança de tipo estático. Pense em um generic como uma variável de tipo. Quando você define uma função generic como function identity<T>(arg: T): T, o TypeScript captura o tipo dinamicamente no momento da chamada da função. Isso evita o uso do tipo inseguro "any" e permite criar estruturas genéricas altamente flexíveis, como repositórios de banco de dados, manipuladores de requisições de API e coleções de dados tipadas.'),

(6, 2, 'Interfaces vs Type Aliases', 'Compare os dois métodos principais de modelagem de dados no TypeScript e saiba quando usar cada um.', 'https://www.youtube.com/embed/fdS_h8l8eQ0', 450, 2, 
'Interfaces e Type Aliases (apelidos de tipos) são as duas principais maneiras de definir contratos de dados e formas de objetos no TypeScript. Embora pareçam idênticos em muitos casos simples, eles possuem diferenças fundamentais. As interfaces são projetadas principalmente para modelar objetos e são extensíveis através de herança (extends) e mesclagem de declarações (declaration merging) - ou seja, declarar a mesma interface duas vezes unirá seus campos. Já os Type Aliases são mais versáteis: permitem definir uniões, interseções, tuplas e tipos primitivos. A boa prática moderna sugere usar interfaces para objetos públicos que possam precisar de extensão e types para uniões de estados complexos.'),

(7, 2, 'Utility Types Essenciais', 'Aprenda a manipular tipos de forma ágil utilizando utilitários nativos como Partial, Pick, Omit e Readonly.', 'https://www.youtube.com/embed/3vVnI2C5KQA', 400, 3, 
'O TypeScript fornece diversos tipos utilitários (Utility Types) globais para facilitar transformações de tipo comuns. Entre os mais importantes, destacam-se: Partial<T>, que torna todas as propriedades de um tipo opcionais; Required<T>, que faz o oposto; Readonly<T>, que impede que propriedades sejam reatribuídas após a criação; Pick<T, K>, que cria um novo tipo selecionando apenas um conjunto de propriedades especificadas; e Omit<T, K>, que remove propriedades selecionadas de um tipo existente. Dominar esses utilitários poupa o desenvolvedor de escrever definições redundantes e garante transformações rápidas de payload de APIs.');

-- Inserir Aulas do Curso 3: Node.js API com Express
INSERT INTO lessons (id, course_id, title, description, video_url, duration_seconds, order_index, content_text) VALUES
(8, 3, 'Estrutura de Pastas Profissional', 'Aprenda a organizar um projeto Node.js baseado em padrões profissionais como MVC e divisão de responsabilidades.', 'https://www.youtube.com/embed/vH4k1x2T-c8', 410, 1, 
'Uma boa estrutura de pastas é vital para manter um projeto Express sustentável e fácil de expandir à medida que a equipe e as funcionalidades crescem. Uma estrutura profissional padrão adota a separação de conceitos. Dividimos nossa aplicação em: models (interação direta com o banco de dados e lógica de dados), controllers (recepção das requisições HTTP, invocação dos models correspondentes e resposta ao cliente), routes (mapeamento dos endpoints e aplicação de middlewares), middlewares (funções auxiliares executadas no fluxo da requisição, como autenticação ou validação), e config/database (configurações do banco e variáveis de ambiente). Isso isola cada camada lógica do sistema.'),

(9, 3, 'Middlewares e Tratamento de Erros', 'Entenda o ciclo de vida de requisição e resposta do Express e crie middlewares robustos e tratamento de erros global.', 'https://www.youtube.com/embed/H0LgK7-pErs', 480, 2, 
'Middlewares são o coração do Express. Eles são funções que têm acesso aos objetos de requisição (req), resposta (res) e à próxima função middleware no ciclo de solicitação-resposta da aplicação (next). Um middleware pode executar qualquer código, fazer alterações nos objetos de requisição e de resposta, e terminar o ciclo ou chamar a próxima função com next(). Além disso, o Express suporta middlewares de tratamento de erro especializados, que possuem quatro argumentos: (err, req, res, next). Ao criar um tratador de erros centralizado no final do fluxo do Express, capturamos exceções assíncronas de forma elegante, impedindo que a aplicação caia e retornando mensagens de erro padronizadas aos clientes.'),

(10, 3, 'Integração e Autenticação JWT', 'Implemente autenticação segura sem estado baseada em JSON Web Tokens para proteger seus endpoints.', 'https://www.youtube.com/embed/7Q17tHCvy8s', 600, 3, 
'JSON Web Token (JWT) é um padrão aberto (RFC 7519) que define uma maneira compacta e autossuficiente para transmitir informações com segurança entre as partes como um objeto JSON. Na autenticação baseada em JWT, quando o usuário efetua login com sucesso, o servidor assina um token contendo dados identificadores não-sensíveis (ex: ID e e-mail) com uma chave secreta e o envia ao cliente. O cliente armazena esse token (geralmente em localStorage) e o envia no cabeçalho das requisições subsequentes. O servidor Express, por meio de um middleware de autenticação, intercepta a requisição, valida a assinatura do token usando a mesma chave secreta e anexa os dados decodificados em req.user, protegendo a rota sem precisar manter sessões no banco.');

-- Inserir Aulas do Curso 4: Machine Learning com Python
INSERT INTO lessons (id, course_id, title, description, video_url, duration_seconds, order_index, content_text) VALUES
(11, 4, 'Introdução ao Aprendizado Supervisionado', 'Aprenda os fundamentos da inteligência artificial sob o paradigma supervisionado e prepare seus conjuntos de dados.', 'https://www.youtube.com/embed/t9Q2tS2B0S4', 550, 1, 
'O Aprendizado Supervisionado é a vertente mais comum e comercialmente bem-sucedida do Aprendizado de Máquina (Machine Learning). Nesse paradigma, treinamos algoritmos utilizando um conjunto de dados rotulados, ou seja, dados históricos onde cada exemplo de entrada já possui um resultado conhecido associado (o "gabarito"). O modelo analisa esses dados, descobre padrões matemáticos subjacentes e ajusta seus parâmetros internos para mapear as entradas para as saídas. Quando exposto a dados novos e nunca vistos antes, o modelo é capaz de fazer previsões precisas. Os problemas de aprendizado supervisionado dividem-se principalmente em Classificação (prever uma categoria/classe discreta) e Regressão (prever um valor numérico contínuo).'),

(12, 4, 'Algoritmos de Regressão Clássica', 'Domine o funcionamento matemático da Regressão Linear e Logística e saiba como avaliá-las na prática.', 'https://www.youtube.com/embed/3z59m9K12tS', 650, 2, 
'Regressão Linear e Regressão Logística são dois dos algoritmos mais antigos, elegantes e amplamente utilizados em ciência de dados. A Regressão Linear é utilizada para prever variáveis numéricas contínuas (como o preço de um imóvel com base no tamanho). Ela estabelece uma relação linear entre os atributos de entrada e a variável dependente através de uma reta de ajuste mínimo. Por outro lado, a Regressão Logística, apesar do nome, é um algoritmo de classificação. Ela usa a função sigmoide para esmagar qualquer valor numérico de entrada para um intervalo entre 0 e 1, que representa a probabilidade de uma amostra pertencer a uma determinada classe binária (ex: e-mail ser spam ou não spam).'),

(13, 4, 'Modelos Baseados em Florestas Aleatórias', 'Entenda como algoritmos baseados em árvores de decisão combinadas criam previsões robustas e estáveis.', 'https://www.youtube.com/embed/4H9zW21YF3M', 700, 3, 
'Florestas Aleatórias (Random Forest) representam um algoritmo de aprendizado de máquina extremamente popular e robusto baseado em métodos de conjunto (ensemble methods). Em vez de contar com apenas uma única árvore de decisão (que é propensa ao sobreajuste ou "overfitting"), a Floresta Aleatória treina uma multidão de árvores de decisão independentes em subconjuntos aleatórios dos dados de treino. No momento da previsão, o algoritmo combina as respostas de todas as árvores individuais: para classificação, adota o voto da maioria; para regressão, calcula a média das previsões. Essa abordagem diminui drasticamente a variância do modelo, resultando em previsões extremamente precisas, estáveis e resistentes a ruídos e dados ausentes.');


-- =====================================================================
-- USUÁRIO SEMENTE (TESTE) E PROGRESSO INICIAL VAZIO
-- =====================================================================

-- Inserir usuário de teste padrão com senha '123456' criptografada com bcrypt
-- Hash correspondente a '123456'
INSERT INTO users (id, name, email, password, avatar_url, level, xp, streak_days, last_study_date) VALUES
(1, 'Estudante LearnAI', 'teste@example.com', '$2a$10$hB3s8vBOU9q.R1hW5x3B3.5jJm1z/DszsRGeX65cE212D1c9BvYqO', 'https://api.dicebear.com/7.x/adventurer/svg?seed=Estudante', 1, 0, 0, NULL)
ON DUPLICATE KEY UPDATE id=1;

-- Limpar e reinicializar o progresso de aulas do usuário 1 (tudo zerado para iniciar jornada do zero)
DELETE FROM user_lesson_progress WHERE user_id = 1;
DELETE FROM user_xp_history WHERE user_id = 1;


-- =====================================================================
-- ADMINISTRAÇÃO E LOGS DE AUDITORIA
-- =====================================================================

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT NOT NULL,
  action VARCHAR(255) NOT NULL,
  target_type ENUM('course', 'lesson', 'user') NOT NULL,
  target_id INT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
);

-- Inserir o admin padrão com a senha 'Admin@2024' (hashada em bcrypt)
INSERT INTO admins (id, name, email, password) VALUES
(1, 'Administrador LearnAI', 'admin@learnai.com', '$2b$10$Si0zan2YEPWDPbkrIBWRm.StweEa3SId5sB8/XwWN4.eoCkOxUide')
ON DUPLICATE KEY UPDATE id=1;
