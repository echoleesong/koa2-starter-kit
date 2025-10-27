# Koa2 Starter Kit v2 (TypeScript)

🚀 一个功能完整的 Koa2 + TypeScript + Sequelize + MySQL 项目模板

## ✨ 特性

- ✅ **TypeScript**: 完整的类型安全支持
- ✅ **Koa2**: 轻量级 Node.js Web 框架
- ✅ **Sequelize**: 强大的 ORM 支持
- ✅ **MySQL**: 可靠的关系型数据库
- ✅ **函数式编程**: 简洁的代码风格
- ✅ **分层架构**: Controller-Service-Model 清晰分层
- ✅ **统一响应格式**: 标准化的 API 响应
- ✅ **错误处理**: 完善的全局错误处理机制
- ✅ **代码规范**: ESLint + Prettier 保证代码质量
- ✅ **热重载**: 开发模式支持自动重启

## 📋 技术栈

- **运行时**: Node.js 18+
- **语言**: TypeScript 5.x
- **框架**: Koa2
- **ORM**: Sequelize 6.x
- **数据库**: MySQL 8.0+
- **工具链**: ESLint, Prettier, ts-node-dev

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 配置环境变量
创建 `.env` 文件：
```env
# 应用配置
APP_PORT=3000
NODE_ENV=development

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=koa2_db
```

### 3. 创建数据库
```sql
CREATE DATABASE koa2_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. 运行数据库迁移
```bash
npm run migrate
```

### 5. 启动开发服务器
```bash
npm run dev
```

服务器将在 `http://localhost:3000` 启动

## 📦 可用命令

```bash
# 开发模式（支持热重载）
npm run dev

# 编译 TypeScript
npm run build

# 生产模式
npm start

# 代码检查
npm run lint

# 代码格式化
npm run format

# 数据库迁移
npm run migrate

# 回滚迁移
npm run migrate:undo
```

## 📁 项目结构

```
src/
├── api/                    # API 接口层
│   └── user/              # 用户模块
│       ├── user.controller.ts  # 控制器（函数式）
│       ├── user.service.ts     # 服务层（函数式）
│       └── user.router.ts      # 路由定义
├── app.ts                 # 应用入口
├── config/                # 配置文件
├── db/                    # 数据库相关
│   ├── config.ts          # 数据库配置
│   ├── index.ts           # 数据库初始化
│   ├── models/            # 数据模型
│   │   └── user.ts
│   ├── migrations/        # 数据库迁移
│   └── seeders/           # 数据种子
├── middleware/            # 中间件
│   └── errorHandler.ts    # 全局错误处理
├── types/                 # TypeScript 类型定义
│   └── index.ts
└── utils/                 # 工具函数
```

## 🔌 API 接口

### 用户相关接口

#### 创建用户
```http
POST /users
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "nickname": "John"
}
```

#### 获取用户列表
```http
GET /users?page=1&limit=10
```

#### 获取单个用户
```http
GET /users/:id
```

#### 更新用户
```http
PATCH /users/:id
Content-Type: application/json

{
  "nickname": "New Nickname"
}
```

#### 删除用户
```http
DELETE /users/:id
```

### 响应格式

所有 API 响应遵循统一格式：

#### 成功响应
```json
{
  "success": true,
  "code": 200,
  "message": "操作成功",
  "data": { ... },
  "timestamp": "2025-10-23T10:30:00.000Z"
}
```

#### 失败响应
```json
{
  "success": false,
  "code": 400,
  "message": "错误信息",
  "data": null,
  "timestamp": "2025-10-23T10:30:00.000Z"
}
```

## 🎯 开发规范

### 1. 函数式编程
使用 `const` 定义函数，而非 class 类：
```typescript
export const createUser = async (userData: UserCreationAttributes) => {
  // ...
};
```

### 2. 类型定义
所有公共类型定义在 `src/types/index.ts`：
```typescript
interface ApiResponse<T = any> {
  success: boolean;
  code: number;
  message: string;
  data: T | null;
  timestamp: string;
}
```

### 3. 统一响应
使用 Koa2 原生方式设置响应：
```typescript
ctx.status = 200;
ctx.body = {
  success: true,
  code: 200,
  message: '操作成功',
  data: result,
  timestamp: new Date().toISOString()
};
```

### 4. 分层架构
- **Controller 层**: 处理 HTTP 请求和响应
- **Service 层**: 业务逻辑处理
- **Model 层**: 数据模型定义

## 📚 文档

- [TypeScript 迁移文档](./docs/TYPESCRIPT_MIGRATION.md)
- [API 设计规范](./.cursor/rules/api.mdc)
- [数据库规范](./.cursor/rules/database.mdc)
- [编码规范](./.cursor/rules/coding-style.mdc)

## 🔧 配置说明

### TypeScript 配置
查看 `tsconfig.json` 了解 TypeScript 编译选项。

### ESLint 配置
查看 `.eslintrc.json` 了解代码检查规则。

### Prettier 配置
查看 `.prettierrc` 了解代码格式化规则。

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

ISC License

## 👨‍💻 作者

Koa2 Starter Kit Team

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者！

---

**项目状态**: ✅ 生产就绪  
**最后更新**: 2025-10-23  
**版本**: 2.0.0 (TypeScript)

