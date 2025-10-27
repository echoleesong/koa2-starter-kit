import { Context, Next } from 'koa';
import { ApiResponse } from '../types';
import logger from '../utils/winston';

/**
 * 全局错误处理中间件
 */
const errorHandler = async (ctx: Context, next: Next): Promise<void> => {
  try {
    await next();
  } catch (err: any) {
    const status = err.status || 500;
    const message = err.message || 'Internal Server Error';

    // 记录错误日志
    logger.error('请求处理失败', {
      method: ctx.method,
      url: ctx.url,
      status,
      error: message,
      stack: err.stack,
      userId: ctx.state.user?.id,
      ip: ctx.ip,
      userAgent: ctx.headers['user-agent'],
    });

    ctx.status = status;
    ctx.body = {
      success: false,
      code: status,
      message,
      data: process.env.NODE_ENV === 'development' ? { stack: err.stack } : null,
      timestamp: new Date().toISOString(),
    } as ApiResponse;
  }
};

export default errorHandler;
