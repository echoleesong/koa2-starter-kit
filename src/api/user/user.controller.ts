import { Context } from 'koa';
import * as userService from './user.service';
import { ApiResponse, UserAttributes, PaginatedResponse } from '../../types';
import logger from '../../utils/winston';

/**
 * 创建新用户
 */
export const createUser = async (ctx: Context): Promise<void> => {
  try {
    // 1. 从请求体中获取数据
    const userData = ctx.request.body as any;

    logger.info('接收创建用户请求', {
      username: userData.username,
      ip: ctx.ip,
      action: 'CREATE_USER_REQUEST',
    });

    // 可以在这里增加参数校验层，例如使用 Joi 或 class-validator

    // 2. 调用 service 层来创建用户
    const newUser = await userService.createUser(userData);

    logger.info('用户创建接口响应', {
      userId: newUser.id,
      statusCode: 200,
      action: 'CREATE_USER_RESPONSE',
    });

    // 3. 设置成功的响应
    ctx.status = 200;
    ctx.body = {
      success: true,
      code: 200,
      message: '用户创建成功',
      data: newUser,
      timestamp: new Date().toISOString(),
    } as ApiResponse<UserAttributes>;
  } catch (error: any) {
    logger.error('用户创建接口异常', {
      error: error.message,
      username: (ctx.request.body as any)?.username,
      ip: ctx.ip,
      action: 'CREATE_USER_ERROR',
    });

    // 4. 处理 service 层抛出的错误
    ctx.status = 400;
    ctx.body = {
      success: false,
      code: 400,
      message: error.message || '创建用户失败',
      data: null,
      timestamp: new Date().toISOString(),
    } as ApiResponse;
  }
};

/**
 * 获取用户列表（分页）
 */
export const listUsers = async (ctx: Context): Promise<void> => {
  try {
    // 从查询参数中获取分页信息，并设置默认值
    const page = parseInt(ctx.query.page as string, 10) || 1;
    const limit = parseInt(ctx.query.limit as string, 10) || 10;
    const offset = (page - 1) * limit;

    const { count, rows } = await userService.findAllUsers({ limit, offset });

    ctx.status = 200;
    ctx.body = {
      success: true,
      code: 200,
      message: '查询成功',
      data: {
        total: count,
        page,
        limit,
        users: rows,
      },
      timestamp: new Date().toISOString(),
    } as ApiResponse;
  } catch (error: any) {
    console.error('查询用户列表失败', error);
    ctx.status = 500;
    ctx.body = {
      success: false,
      code: 500,
      message: '查询用户列表失败',
      data: null,
      timestamp: new Date().toISOString(),
    } as ApiResponse;
  }
};

/**
 * 根据 ID 获取单个用户
 */
export const getUserById = async (ctx: Context): Promise<void> => {
  try {
    const id = parseInt(ctx.params.id, 10);
    const user = await userService.findUserById(id);

    if (user) {
      ctx.status = 200;
      ctx.body = {
        success: true,
        code: 200,
        message: '查询成功',
        data: user,
        timestamp: new Date().toISOString(),
      } as ApiResponse<UserAttributes>;
    } else {
      ctx.status = 404;
      ctx.body = {
        success: false,
        code: 404,
        message: '用户不存在',
        data: null,
        timestamp: new Date().toISOString(),
      } as ApiResponse;
    }
  } catch {
    ctx.status = 500;
    ctx.body = {
      success: false,
      code: 500,
      message: '查询用户失败',
      data: null,
      timestamp: new Date().toISOString(),
    } as ApiResponse;
  }
};

/**
 * 根据 ID 更新用户信息
 */
export const updateUserById = async (ctx: Context): Promise<void> => {
  try {
    const id = parseInt(ctx.params.id, 10);
    const updateData = ctx.request.body as any;

    // 不允许通过此接口更新密码
    if ('password' in updateData) {
      delete updateData.password;
    }

    const updatedUser = await userService.updateUser(id, updateData);

    if (updatedUser) {
      ctx.status = 200;
      ctx.body = {
        success: true,
        code: 200,
        message: '更新成功',
        data: updatedUser,
        timestamp: new Date().toISOString(),
      } as ApiResponse<UserAttributes>;
    } else {
      ctx.status = 404;
      ctx.body = {
        success: false,
        code: 404,
        message: '用户不存在',
        data: null,
        timestamp: new Date().toISOString(),
      } as ApiResponse;
    }
  } catch {
    ctx.status = 500;
    ctx.body = {
      success: false,
      code: 500,
      message: '更新用户失败',
      data: null,
      timestamp: new Date().toISOString(),
    } as ApiResponse;
  }
};

/**
 * 根据 ID 删除用户
 */
export const deleteUserById = async (ctx: Context): Promise<void> => {
  try {
    const id = parseInt(ctx.params.id, 10);
    const success = await userService.deleteUser(id);

    if (success) {
      ctx.status = 200;
      ctx.body = {
        success: true,
        code: 200,
        message: '删除成功',
        data: null,
        timestamp: new Date().toISOString(),
      } as ApiResponse;
    } else {
      ctx.status = 404;
      ctx.body = {
        success: false,
        code: 404,
        message: '用户不存在',
        data: null,
        timestamp: new Date().toISOString(),
      } as ApiResponse;
    }
  } catch {
    ctx.status = 500;
    ctx.body = {
      success: false,
      code: 500,
      message: '删除用户失败',
      data: null,
      timestamp: new Date().toISOString(),
    } as ApiResponse;
  }
};
