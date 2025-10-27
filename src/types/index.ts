import { Context } from 'koa';
import { Model, Optional } from 'sequelize';

/**
 * API 响应标准格式
 */
export interface ApiResponse<T = any> {
  success: boolean;
  code: number;
  message: string;
  data: T | null;
  timestamp: string;
}

/**
 * 用户状态枚举
 */
export type UserStatus = 'active' | 'inactive' | 'banned';

/**
 * 用户模型属性
 */
export interface UserAttributes {
  id: number;
  uuid: string;
  username: string;
  email: string;
  password: string;
  phoneNumber?: string;
  nickname: string;
  avatarUrl?: string;
  status: UserStatus;
  lastLoginAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
}

/**
 * 创建用户时的可选字段
 * 使用 Sequelize Optional 类型工具使某些字段变为可选
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface UserCreationAttributes
  extends Optional<
    UserAttributes,
    'id' | 'uuid' | 'nickname' | 'status' | 'avatarUrl' | 'phoneNumber'
  > {}

/**
 * 用户模型实例方法
 */
export interface UserInstanceMethods {
  comparePassword(password: string): Promise<boolean>;
}

/**
 * 用户模型实例
 */
export interface UserInstance
  extends Model<UserAttributes, UserCreationAttributes>,
    UserAttributes,
    UserInstanceMethods {}

/**
 * Koa Context 扩展
 */
export interface AppContext extends Context {
  user?: UserAttributes;
  session?: Record<string, any>;
}

/**
 * 分页查询参数
 */
export interface PaginationQuery {
  page?: number;
  limit?: number;
}

/**
 * 分页响应数据
 */
export interface PaginatedResponse<T> {
  total: number;
  page: number;
  limit: number;
  items: T[];
}

/**
 * 数据库配置接口
 */
export interface DatabaseConfig {
  username: string;
  password: string;
  database: string;
  host: string;
  port: number;
  dialect: 'mysql' | 'postgres' | 'sqlite' | 'mariadb' | 'mssql';
  logging?: boolean | ((sql: string) => void);
  pool?: {
    max: number;
    min: number;
    acquire: number;
    idle: number;
  };
  timezone?: string;
  use_env_variable?: string;
}

/**
 * 环境配置接口
 */
export interface EnvConfig {
  development: DatabaseConfig;
  test: DatabaseConfig;
  production: DatabaseConfig;
}
