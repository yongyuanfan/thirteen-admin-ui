import request from '@/utils/request'
import type { AjaxResult, ServerInfo } from '@/types'

// 获取服务信息
export function getServer(): Promise<AjaxResult<ServerInfo>> {
  return request({
    url: '/monitor/server',
    method: 'get'
  })
}
