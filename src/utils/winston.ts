/**
 * Winston Logger 配置
 * 按照 logging.mdc 规范实现
 */

import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import path from 'path';

// 日志目录
const logDir = path.join(process.cwd(), 'logs');

/**
 * 自定义日志格式
 */
const customFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss.SSS',
  }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

/**
 * 控制台格式（开发环境）
 */
const consoleFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss.SSS',
  }),
  winston.format.colorize(),
  winston.format.printf(({ timestamp, level, message, ...metadata }) => {
    let msg = `${timestamp} [${level}] ${message}`;
    if (Object.keys(metadata).length > 0) {
      msg += ` ${JSON.stringify(metadata, null, 2)}`;
    }
    return msg;
  })
);

/**
 * 所有日志的轮转配置
 * 按日期创建文件夹，保留 90 天
 * 结构：logs/20251027/app.log
 * 符号链接：logs/app-current.log -> 20251027/app.log
 */
const allLogsTransport = new DailyRotateFile({
  dirname: path.join(logDir, '%DATE%'),
  filename: 'app.log',
  datePattern: 'YYYYMMDD',
  maxFiles: '90d', // 保留 90 天
  zippedArchive: false,
  format: customFormat,
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  createSymlink: true,
  symlinkName: path.join(logDir, 'app-current.log'), // 放在 logs 根目录
});

/**
 * 错误日志的轮转配置
 * 单独存储错误日志
 * 结构：logs/20251027/error.log
 * 符号链接：logs/error-current.log -> 20251027/error.log
 */
const errorLogsTransport = new DailyRotateFile({
  dirname: path.join(logDir, '%DATE%'),
  filename: 'error.log',
  datePattern: 'YYYYMMDD',
  level: 'error',
  maxFiles: '90d', // 保留 90 天
  zippedArchive: false,
  format: customFormat,
  createSymlink: true,
  symlinkName: path.join(logDir, 'error-current.log'), // 放在 logs 根目录
});

/**
 * 创建 Winston Logger 实例
 */
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
  format: customFormat,
  transports: [
    allLogsTransport,
    errorLogsTransport,
  ],
  // 退出时处理未记录的异常
  exitOnError: false,
});

/**
 * 开发环境添加控制台输出
 */
if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: consoleFormat,
    })
  );
}

/**
 * 处理未捕获的异常和拒绝
 * 结构：logs/20251027/exceptions.log
 * 符号链接：logs/exceptions-current.log -> 20251027/exceptions.log
 */
logger.exceptions.handle(
  new DailyRotateFile({
    dirname: path.join(logDir, '%DATE%'),
    filename: 'exceptions.log',
    datePattern: 'YYYYMMDD',
    maxFiles: '90d',
    zippedArchive: false,
    createSymlink: true,
    symlinkName: path.join(logDir, 'exceptions-current.log'), // 放在 logs 根目录
  })
);

logger.rejections.handle(
  new DailyRotateFile({
    dirname: path.join(logDir, '%DATE%'),
    filename: 'rejections.log',
    datePattern: 'YYYYMMDD',
    maxFiles: '90d',
    zippedArchive: false,
    createSymlink: true,
    symlinkName: path.join(logDir, 'rejections-current.log'), // 放在 logs 根目录
  })
);

/**
 * 日志记录辅助函数（带上下文信息）
 */
export interface LogContext {
  userId?: string | number;
  requestId?: string;
  action?: string;
  ip?: string;
  [key: string]: any;
}

/**
 * DEBUG 级别日志
 */
export const debug = (message: string, context?: LogContext): void => {
  logger.debug(message, context);
};

/**
 * INFO 级别日志
 */
export const info = (message: string, context?: LogContext): void => {
  logger.info(message, context);
};

/**
 * WARN 级别日志
 */
export const warn = (message: string, context?: LogContext): void => {
  logger.warn(message, context);
};

/**
 * ERROR 级别日志
 */
export const error = (message: string, context?: LogContext): void => {
  logger.error(message, context);
};

/**
 * 敏感信息脱敏函数
 */
export const maskSensitiveData = {
  /**
   * 脱敏手机号：138****8888
   */
  phone: (phone: string): string => {
    return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
  },

  /**
   * 脱敏邮箱：abc***@example.com
   */
  email: (email: string): string => {
    const [name, domain] = email.split('@');
    const maskedName = name.substring(0, 3) + '***';
    return `${maskedName}@${domain}`;
  },

  /**
   * 脱敏身份证号：330102****1234
   */
  idCard: (idCard: string): string => {
    return idCard.replace(/(\d{6})\d{8}(\d{4})/, '$1****$2');
  },

  /**
   * 脱敏银行卡号：6222 **** **** 1234
   */
  bankCard: (card: string): string => {
    return card.replace(/(\d{4})\d{8}(\d{4})/, '$1 **** **** $2');
  },

  /**
   * 完全隐藏密码
   */
  password: (): string => {
    return '******';
  },
};

// 导出 Winston logger 实例
export default logger;

/**
 * 使用示例：
 *
 * import logger, { info, error, maskSensitiveData } from '@/utils/winston';
 *
 * // 方式 1：使用 logger 实例
 * logger.info('用户登录成功', {
 *   userId: 123,
 *   action: 'LOGIN',
 *   ip: '192.168.1.1'
 * });
 *
 * // 方式 2：使用便捷函数
 * info('用户创建成功', {
 *   userId: 456,
 *   action: 'CREATE_USER'
 * });
 *
 * // 敏感信息脱敏
 * info('用户注册', {
 *   phone: maskSensitiveData.phone('13800138000'),
 *   email: maskSensitiveData.email('user@example.com'),
 * });
 *
 * // 错误日志
 * error('数据库连接失败', {
 *   error: err.message,
 *   stack: err.stack,
 *   host: 'localhost'
 * });
 */

