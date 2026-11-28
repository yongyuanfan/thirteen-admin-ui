import { ElLoading, ElMessage } from 'element-plus'
import { saveAs } from 'file-saver'
import request from '@/utils/request'
import { blobValidate } from '@/utils/thirteen'

// 统一走 request 拦截器，自动带 access token、401 刷新与错误提示。
async function downloadBlob(url: string, params: Record<string, any>, filename: string): Promise<void> {
  const loading = ElLoading.service({ text: '正在下载数据，请稍候', background: 'rgba(0, 0, 0, 0.7)' })
  try {
    const data: any = await request.get(url, { params, responseType: 'blob' })
    if (blobValidate(data)) {
      saveAs(new Blob([data]), filename)
      return
    }
    const text = await data.text()
    const result = JSON.parse(text)
    ElMessage.error(result.msg || '下载失败')
  } catch (error) {
    console.error('[download]', error)
    ElMessage.error('下载文件出现错误，请联系管理员')
  } finally {
    loading.close()
  }
}

export default {
  name(name: string, isDelete = false) {
    const filename = decodeURIComponent(name.split('/').pop() || 'download')
    return downloadBlob('/common/download', { fileName: name, delete: isDelete }, filename)
  },
  resource(resource: string) {
    const filename = decodeURIComponent(resource.split('/').pop() || 'download')
    return downloadBlob('/common/download/resource', { resource }, filename)
  },
  zip(url: string, name: string) {
    const [path, query = ''] = url.split('?')
    const params: Record<string, string> = {}
    for (const pair of query.split('&')) {
      if (!pair) continue
      const [key, value = ''] = pair.split('=')
      params[decodeURIComponent(key)] = decodeURIComponent(value)
    }
    return downloadBlob(path, params, name)
  },
  saveAs(text: Blob, name: string, opts?: any) {
    saveAs(text, name, opts)
  }
}
