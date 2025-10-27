import { Context, Next } from 'koa';
import { koaSwagger } from 'koa2-swagger-ui';
import swaggerSpec from '../config/swagger';

/**
 * Swagger UI 中间件配置
 */
export const swaggerUI = koaSwagger({
  routePrefix: '/api-docs', // Swagger UI 路径
  swaggerOptions: {
    spec: swaggerSpec,
    persistAuthorization: true, // 持久化授权信息
    displayRequestDuration: true, // 显示请求耗时
    docExpansion: 'list', // API文档展开方式: 'list', 'full', 'none'
    defaultModelsExpandDepth: '3', // 默认模型展开深度
    defaultModelExpandDepth: '3', // 默认模型属性展开深度
    filter: true, // 启用过滤功能
    showExtensions: true, // 显示扩展
    showCommonExtensions: true, // 显示通用扩展
    tryItOutEnabled: true, // 默认启用 Try it out
  } as any, // 类型定义不完整，使用 any
});

/**
 * Swagger JSON 规范输出中间件
 */
export const swaggerJSON = async (ctx: Context, next: Next) => {
  if (ctx.path === '/api-docs.json') {
    ctx.set('Content-Type', 'application/json');
    ctx.body = swaggerSpec;
  } else {
    await next();
  }
};

