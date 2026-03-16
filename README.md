# Integração com Spring Boot (Backend)

Este documento descreve a estrutura necessária para implementar o backend em Spring Boot (Java) que irá substituir a camada de mock atual da aplicação Angular.

## 1. Estrutura de Banco de Dados (Tabelas)

### Tabela: `users`
| Coluna | Tipo | Restrições |
| :--- | :--- | :--- |
| `id` | VARCHAR/UUID | PRIMARY KEY |
| `email` | VARCHAR(150) | UNIQUE, NOT NULL |
| `password` | VARCHAR(255) | NOT NULL (Bcrypt) |
| `created_at` | TIMESTAMP | NOT NULL |

### Tabela: `shopping_lists`
| Coluna | Tipo | Restrições |
| :--- | :--- | :--- |
| `id` | VARCHAR/UUID | PRIMARY KEY |
| `name` | VARCHAR(100) | NOT NULL |
| `category_id` | VARCHAR(50) | NOT NULL |
| `user_id` | VARCHAR/UUID | FOREIGN KEY (users.id), NOT NULL |
| `status` | VARCHAR(20) | NOT NULL (Enum: 'OPEN', 'FINISHED') |
| `total_value` | DECIMAL(10,2) | NOT NULL DEFAULT 0.00 |
| `created_at` | TIMESTAMP | NOT NULL |

### Tabela: `shopping_items`
| Coluna | Tipo | Restrições |
| :--- | :--- | :--- |
| `id` | VARCHAR/UUID | PRIMARY KEY |
| `list_id` | VARCHAR/UUID | FOREIGN KEY (shopping_lists.id) ON DELETE CASCADE, NOT NULL |
| `name` | VARCHAR(100) | NOT NULL |
| `quantity` | INT | NOT NULL DEFAULT 1 |
| `unit_price` | DECIMAL(10,2) | NOT NULL DEFAULT 0.00 |
| `total_price` | DECIMAL(10,2) | NOT NULL DEFAULT 0.00 |
| `purchased` | BOOLEAN | NOT NULL DEFAULT FALSE |
| `created_at` | TIMESTAMP | NOT NULL |

---

## 2. Classes de Domínio (JPA Entities)

```java
@Entity
@Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String email;
    private String password;
    private LocalDateTime createdAt;
    // Getters, Setters
}

@Entity
@Table(name = "shopping_lists")
public class ShoppingList {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    private String name;
    private String categoryId;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;
    
    @Enumerated(EnumType.STRING)
    private ListStatus status; // OPEN, FINISHED
    
    private BigDecimal totalValue;
    private LocalDateTime createdAt;
    
    @OneToMany(mappedBy = "shoppingList", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ShoppingItem> items = new ArrayList<>();
    // Getters, Setters
}

@Entity
@Table(name = "shopping_items")
public class ShoppingItem {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "list_id")
    private ShoppingList shoppingList;
    
    private String name;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal totalPrice;
    private Boolean purchased;
    private LocalDateTime createdAt;
    // Getters, Setters
}
```

---

## 3. Endpoints da API REST (Controllers)

### Autenticação (`/api/auth`)
- `POST /api/auth/register` - Recebe `{ email, password }`, retorna `{ token, user }`
- `POST /api/auth/login` - Recebe `{ email, password }`, retorna `{ token, user }`

### Listas de Compras (`/api/lists`)
*Todos os endpoints abaixo exigem o header `Authorization: Bearer <token>`*

- `GET /api/lists` - Retorna todas as listas do usuário autenticado.
- `GET /api/lists/{id}` - Retorna uma lista específica com seus itens.
- `POST /api/lists` - Cria uma nova lista. Recebe `{ name, categoryId }`.
- `PUT /api/lists/{id}` - Atualiza nome/categoria. Recebe `{ name, categoryId }`.
- `PATCH /api/lists/{id}/status` - Atualiza o status. Recebe `{ status: 'OPEN' | 'FINISHED' }`.
- `DELETE /api/lists/{id}` - Exclui a lista e seus itens.

### Itens da Lista (`/api/lists/{listId}/items`)
*Todos os endpoints abaixo exigem o header `Authorization: Bearer <token>`*

- `POST /api/lists/{listId}/items` - Adiciona um item. Recebe `{ name, quantity, unitPrice }`.
- `PUT /api/lists/{listId}/items/{itemId}` - Atualiza um item. Recebe `{ name, quantity, unitPrice }`.
- `PATCH /api/lists/{listId}/items/{itemId}/toggle` - Alterna o status `purchased` (true/false).
- `DELETE /api/lists/{listId}/items/{itemId}` - Exclui o item.

---

## 4. Configuração de Segurança (Spring Security)

1. **Dependências:** `spring-boot-starter-security`, `java-jwt` (ou `jjwt`).
2. **Filtro JWT:** Criar um `OncePerRequestFilter` para interceptar requisições, extrair o token do header `Authorization`, validar a assinatura e definir o `SecurityContextHolder`.
3. **CORS:** Configurar o Spring para permitir requisições da origem do Angular (ex: `http://localhost:3000` ou `http://localhost:4200`). Permitir os métodos `GET, POST, PUT, PATCH, DELETE, OPTIONS` e o header `Authorization`.
4. **Senhas:** Usar `BCryptPasswordEncoder` para salvar e validar senhas.
