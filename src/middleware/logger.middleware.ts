/**
 * HTTP 请求日志中间件
 * 记录所有 HTTP 请求和响应的详细信息
 */

import { Context, Next } from 'koa';
import logger from '../utils/winston';

/**
 * 生成唯一的请求 ID
 */
const generateRequestId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * 获取客户端 IP 地址
 */
const getClientIP = (ctx: Context): string => {
  return (
    (ctx.request.headers['x-forwarded-for'] as string) ||
    (ctx.request.headers['x-real-ip'] as string) ||
    ctx.request.ip ||
    ctx.ip ||
    'unknown'
  );
};

/**
 * 格式化响应体（避免记录过大的数据）
 */
const formatResponseBody = (body: any): any => {
  if (!body) return null;

  // 如果是字符串且过长，截断
  if (typeof body === 'string') {
    return body.length > 1000 ? body.substring(0, 1000) + '...' : body;
  }

  // 如果是对象，返回简化版本
  if (typeof body === 'object') {
    // 避免循环引用
    try {
      const str = JSON.stringify(body);
      return str.length > 2000 ? JSON.parse(str.substring(0, 2000) + '"}') : body;
    } catch {
      return '[无法序列化的对象]';
    }
  }

  return body;
};

/**
 * HTTP 请求日志中间件
 */
const requestLogger = async (ctx: Context, next: Next): Promise<void> => {
  const requestId = generateRequestId();
  const startTime = Date.now();

  // 记录请求信息
  const requestLog = {
    requestId,
    method: ctx.method,
    url: ctx.url,
    path: ctx.path,
    query: ctx.query,
    body: ctx.request.body,
    headers: {
      'user-agent': ctx.request.headers['user-agent'],
      'content-type': ctx.request.headers['content-type'],
    },
    ip: getClientIP(ctx),
  };

  logger.info('HTTP 请求', requestLog);

  try {
    // 执行后续中间件
    await next();

    // 计算处理时间
    const duration = Date.now() - startTime;

    // 记录响应信息
    const responseLog = {
      requestId,
      method: ctx.method,
      url: ctx.url,
      status: ctx.status,
      duration: `${duration}ms`,
      responseBody: formatResponseBody(ctx.body),
    };

    // 根据状态码选择日志级别
    if (ctx.status >= 500) {
      logger.error('HTTP 响应 [服务器错误]', responseLog);
    } else if (ctx.status >= 400) {
      logger.warn('HTTP 响应 [客户端错误]', responseLog);
    } else {
      logger.info('HTTP 响应 [成功]', responseLog);
    }
  } catch (error: any) {
    const duration = Date.now() - startTime;

    // 记录错误信息
    logger.error('HTTP 请求处理异常', {
      requestId,
      method: ctx.method,
      url: ctx.url,
      duration: `${duration}ms`,
      error: error.message,
      stack: error.stack,
    });

    // 继续抛出错误，让错误处理中间件处理
    throw error;
  }
};

export default requestLogger;

