import dotenv from 'dotenv';
import Koa from 'koa';
import bodyParser from 'koa-bodyparser';
import errorHandler from './middleware/errorHandler';
import requestLogger from './middleware/logger.middleware';
import { swaggerUI, swaggerJSON } from './middleware/swagger';
import db from './db';
import userRouter from './api/user/user.router';
import logger from './utils/winston';

// 加载环境变量
dotenv.config();

const app = new Koa();

// 注册中间件
app.use(errorHandler);
app.use(bodyParser());
app.use(requestLogger); // HTTP 请求日志中间件

// 注册 Swagger 文档
app.use(swaggerJSON); // Swagger JSON 规范
app.use(swaggerUI); // Swagger UI 界面

// 注册路由
app.use(userRouter.routes()).use(userRouter.allowedMethods());

const PORT = parseInt(process.env.APP_PORT || '3000', 10);
const HOST = process.env.APP_HOST || 'localhost';

/**
 * 启动应用服务器
 */
const start = async (): Promise<void> => {
  try {
    // 测试数据库连接
    await db.sequelize.authenticate();
    logger.info('数据库连接成功', {
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      action: 'DB_CONNECT',
    });

    app.listen(PORT, () => {
      const baseUrl = `http://${HOST}:${PORT}`;
      
      logger.info('服务器启动成功', {
        port: PORT,
        host: HOST,
        env: process.env.NODE_ENV || 'development',
        apiDocs: `${baseUrl}/api-docs`,
        logLevel: process.env.LOG_LEVEL || 'info',
        action: 'SERVER_START',
      });
      
      console.log('\n' + '='.repeat(60));
      console.log('🚀 服务器启动成功');
      console.log('='.repeat(60));
      console.log(`📍 服务地址:      ${baseUrl}`);
      console.log(`📚 API 文档:      ${baseUrl}/api-docs`);
      console.log(`📄 Swagger JSON:  ${baseUrl}/api-docs.json`);
      console.log(`📝 运行环境:      ${process.env.NODE_ENV || 'development'}`);
      console.log(`📊 日志级别:      ${process.env.LOG_LEVEL || 'info'}`);
      console.log(`📁 日志目录:      logs/`);
      console.log(`⏰ 启动时间:      ${new Date().toLocaleString('zh-CN')}`);
      console.log('='.repeat(60) + '\n');
      
      // 提示信息
      // console.log('💡 提示:');
      // console.log(`   - 访问 ${baseUrl}/api-docs 查看完整的 API 文档`);
      // console.log(`   - 访问 ${baseUrl}/users 测试用户接口`);
      // console.log(`   - 日志文件保存在 logs/ 目录`);
      // console.log(`   - 按 Ctrl+C 停止服务器\n`);
    });
  } catch (error: any) {
    logger.error('数据库连接失败', {
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      error: error.message,
      stack: error.stack,
      action: 'DB_CONNECT_ERROR',
    });
    console.error('❌ 无法连接到数据库:', error.message);
    process.exit(1);
  }
};

// 启动应用
start();

export default app;
