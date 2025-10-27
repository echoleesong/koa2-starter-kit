import swaggerJSDoc from 'swagger-jsdoc';

/**
 * Swagger 配置选项
 */
const swaggerOptions: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Koa2 Starter Kit API',
      version: '2.0.0',
      description: 'Koa2 + TypeScript RESTful API 文档',
      contact: {
        name: 'API Support',
        email: 'support@example.com',
      },
    },
    servers: [
      {
        url: `http://localhost:${process.env.APP_PORT || 3000}`,
        description: '开发服务器',
      },
      {
        url: 'https://api.production.com',
        description: '生产服务器',
      },
    ],
    components: {
      schemas: {
        User: {
          type: 'object',
          required: ['username', 'email', 'password'],
          properties: {
            id: {
              type: 'integer',
              description: '用户ID',
              example: 1,
            },
            uuid: {
              type: 'string',
              format: 'uuid',
              description: '用户UUID',
              example: '550e8400-e29b-41d4-a716-446655440000',
            },
            username: {
              type: 'string',
              description: '用户名',
              minLength: 4,
              maxLength: 50,
              example: 'johndoe',
            },
            email: {
              type: 'string',
              format: 'email',
              description: '邮箱地址',
              example: 'john@example.com',
            },
            password: {
              type: 'string',
              description: '密码',
              format: 'password',
              example: 'password123',
            },
            phoneNumber: {
              type: 'string',
              description: '手机号码',
              example: '13800138000',
            },
            nickname: {
              type: 'string',
              description: '用户昵称',
              example: 'John',
            },
            avatarUrl: {
              type: 'string',
              description: '头像URL',
              example: 'https://example.com/avatar.jpg',
            },
            status: {
              type: 'string',
              enum: ['active', 'inactive', 'banned'],
              description: '用户状态',
              example: 'active',
            },
            lastLoginAt: {
              type: 'string',
              format: 'date-time',
              description: '最后登录时间',
              example: '2025-10-27T10:00:00Z',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: '创建时间',
              example: '2025-10-27T10:00:00Z',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: '更新时间',
              example: '2025-10-27T10:00:00Z',
            },
          },
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: '请求是否成功',
              example: true,
            },
            code: {
              type: 'integer',
              description: '状态码',
              example: 200,
            },
            message: {
              type: 'string',
              description: '响应消息',
              example: '操作成功',
            },
            data: {
              description: '响应数据',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              description: '响应时间戳',
              example: '2025-10-27T10:00:00Z',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            code: {
              type: 'integer',
              example: 400,
            },
            message: {
              type: 'string',
              example: '请求参数错误',
            },
            data: {
              type: 'null',
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              example: '2025-10-27T10:00:00Z',
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Users',
        description: '用户管理相关接口',
      },
      {
        name: 'Auth',
        description: '认证授权相关接口',
      },
    ],
  },
  // 指定 API 文档的源文件路径
  apis: [
    './src/api/**/*.ts',
    './src/api/**/*.js',
  ],
};

// 生成 Swagger 规范
export const swaggerSpec = swaggerJSDoc(swaggerOptions);

export default swaggerSpec;


