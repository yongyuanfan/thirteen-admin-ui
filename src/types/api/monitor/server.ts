/** CPU 信息 */
export interface ServerCpu {
  /** 核心数 */
  cpuNum?: number
  /** 用户使用率 % */
  used?: number
  /** 系统使用率 % */
  sys?: number
  /** 空闲率 % */
  free?: number
}

/** 进程内存信息（GB） */
export interface ServerMem {
  total?: number
  used?: number
  free?: number
  /** 使用率 % */
  usage?: number
}

/** Go 运行时信息 */
export interface ServerGo {
  /** 已从 OS 申请的内存（MB） */
  total?: number
  /** 堆上已分配（MB） */
  used?: number
  /** 剩余（MB） */
  free?: number
  /** 使用率 % */
  usage?: number
  /** 运行时名称，固定为 go */
  name?: string
  /** Go 版本，如 go1.25.1 */
  version?: string
  /** 进程启动时间 */
  startTime?: string
  /** 运行时长 */
  runTime?: string
  /** GOROOT */
  goroot?: string
  /** 当前 goroutine 数 */
  goroutines?: number
  /** 编译器，通常为 gc */
  compiler?: string
  /** 编译目标 OS */
  goos?: string
  /** 编译目标架构 */
  goarch?: string
  /** 启动命令行 */
  cmdLine?: string
}

/** 主机系统信息 */
export interface ServerSys {
  computerName?: string
  osName?: string
  computerIp?: string
  osArch?: string
  userDir?: string
}

/** 磁盘分区信息 */
export interface ServerSysFile {
  dirName?: string
  sysTypeName?: string
  typeName?: string
  total?: string
  free?: string
  used?: string
  usage?: number
}

/** 服务监控聚合数据 */
export interface ServerInfo {
  cpu?: ServerCpu
  mem?: ServerMem
  go?: ServerGo
  sys?: ServerSys
  sysFiles?: ServerSysFile[]
}
