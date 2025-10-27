/**
 * 日志工具模块
 * 提供统一的日志记录接口
 */

/**
 * 日志级别枚举
 */
export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

/**
 * 日志元数据接口
 */
export interface LogMeta {
  [key: string]: any;
}

/**
 * 日志配置接口
 */
export interface LoggerConfig {
  level: LogLevel;
  enableTimestamp: boolean;
  enableColors: boolean;
}

/**
 * 颜色代码映射
 */
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
};

/**
 * 日志级别权重（用于过滤）
 */
const levelWeight: Record<LogLevel, number> = {
  [LogLevel.DEBUG]: 0,
  [LogLevel.INFO]: 1,
  [LogLevel.WARN]: 2,
  [LogLevel.ERROR]: 3,
};

/**
 * 日志级别颜色映射
 */
const levelColors: Record<LogLevel, string> = {
  [LogLevel.DEBUG]: colors.cyan,
  [LogLevel.INFO]: colors.green,
  [LogLevel.WARN]: colors.yellow,
  [LogLevel.ERROR]: colors.red,
};

/**
 * Logger 类
 */
class Logger {
  private config: LoggerConfig;

  constructor(config?: Partial<LoggerConfig>) {
    this.config = {
      level: (process.env.LOG_LEVEL as LogLevel) || LogLevel.INFO,
      enableTimestamp: true,
      enableColors: process.env.NODE_ENV !== 'production',
      ...config,
    };
  }

  /**
   * 判断是否应该记录该级别的日志
   */
  private shouldLog(level: LogLevel): boolean {
    return levelWeight[level] >= levelWeight[this.config.level];
  }

  /**
   * 格式化时间戳
   */
  private formatTimestamp(): string {
    const now = new Date();
    return now.toISOString();
  }

  /**
   * 格式化日志级别
   */
  private formatLevel(level: LogLevel): string {
    const levelStr = level.toUpperCase().padEnd(5);
    if (this.config.enableColors) {
      return `${levelColors[level]}${levelStr}${colors.reset}`;
    }
    return levelStr;
  }

  /**
   * 格式化元数据
   */
  private formatMeta(meta?: LogMeta): string {
    if (!meta || Object.keys(meta).length === 0) {
      return '';
    }
    try {
      return JSON.stringify(meta, null, 2);
    } catch {
      return '[无法序列化的对象]';
    }
  }

  /**
   * 核心日志记录方法
   */
  private log(level: LogLevel, message: string, meta?: LogMeta): void {
    if (!this.shouldLog(level)) {
      return;
    }

    const parts: string[] = [];

    // 添加时间戳
    if (this.config.enableTimestamp) {
      const timestamp = this.formatTimestamp();
      if (this.config.enableColors) {
        parts.push(`${colors.dim}${timestamp}${colors.reset}`);
      } else {
        parts.push(timestamp);
      }
    }

    // 添加日志级别
    parts.push(this.formatLevel(level));

    // 添加消息
    parts.push(message);

    // 添加元数据
    if (meta) {
      const metaStr = this.formatMeta(meta);
      if (metaStr) {
        parts.push('\n' + metaStr);
      }
    }

    // 输出日志
    const logMessage = parts.join(' ');
    switch (level) {
      case LogLevel.DEBUG:
      case LogLevel.INFO:
        console.log(logMessage);
        break;
      case LogLevel.WARN:
        console.warn(logMessage);
        break;
      case LogLevel.ERROR:
        console.error(logMessage);
        break;
    }
  }

  /**
   * DEBUG 级别日志
   */
  public debug(message: string, meta?: LogMeta): void {
    this.log(LogLevel.DEBUG, message, meta);
  }

  /**
   * INFO 级别日志
   */
  public info(message: string, meta?: LogMeta): void {
    this.log(LogLevel.INFO, message, meta);
  }

  /**
   * WARN 级别日志
   */
  public warn(message: string, meta?: LogMeta): void {
    this.log(LogLevel.WARN, message, meta);
  }

  /**
   * ERROR 级别日志
   */
  public error(message: string, meta?: LogMeta): void {
    this.log(LogLevel.ERROR, message, meta);
  }

  /**
   * 设置日志级别
   */
  public setLevel(level: LogLevel): void {
    this.config.level = level;
  }

  /**
   * 获取当前日志级别
   */
  public getLevel(): LogLevel {
    return this.config.level;
  }

  /**
   * 启用/禁用时间戳
   */
  public setTimestamp(enabled: boolean): void {
    this.config.enableTimestamp = enabled;
  }

  /**
   * 启用/禁用颜色
   */
  public setColors(enabled: boolean): void {
    this.config.enableColors = enabled;
  }
}

// 创建默认 logger 实例
const logger = new Logger();

// 导出默认实例
export default logger;

// 同时导出 Logger 类，允许创建自定义实例
export { Logger };

/**
 * 便捷函数导出
 */
export const debug = (message: string, meta?: LogMeta) => logger.debug(message, meta);
export const info = (message: string, meta?: LogMeta) => logger.info(message, meta);
export const warn = (message: string, meta?: LogMeta) => logger.warn(message, meta);
export const error = (message: string, meta?: LogMeta) => logger.error(message, meta);

/**
 * 使用示例：
 *
 * import logger from './utils/logger';
 *
 * logger.info('服务器启动成功', { port: 3000 });
 * logger.warn('配置文件缺失', { file: '.env' });
 * logger.error('数据库连接失败', { error: err.message });
 *
 * // 或使用便捷函数
 * import { info, error } from './utils/logger';
 * info('用户登录', { userId: 123 });
 * error('操作失败', { reason: 'timeout' });
 */
