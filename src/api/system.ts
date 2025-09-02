import { http } from "@/utils/http";

type Result = {
  CMDRST: string;
  DATA?: Array<any>;
  ERRMSG?: string;
};
type ResultStatus = {
  CMDRST: string;
  DATA?: Array<any>;
  ERRMSG?: string;
  CMDSTATE?: string;
  SENDLOG?: string;
  BACKLOG?: string;
  BACKEXPLAIN?: string;
  BACKDATA?: string;
  BACKTIME?: string;
};
type ResultCOM = {
  CMDRST: string;
  DATA?: Array<any>;
  ADDR?: string;
  AFN?: string;
  FN?: string;
  PN?: string;
  CMDINDEX?: string;
  PARAMS?: string;
  ERRMSG?: string;
};

type ResultTable = {
  success: boolean;
  data?: {
    /** 列表数据 */
    list: Array<any>;
    /** 总条目数 */
    total?: number;
    /** 每页显示条目个数 */
    pageSize?: number;
    /** 当前页数 */
    currentPage?: number;
  };
};

/** 获取系统管理-用户管理列表 */
export const getUserList = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 系统管理-用户管理-修改用户信息 */
export const updateUser = (data?: object) => {
  return http.request2<Result>("post", { data });
};

/** 系统管理-用户管理-删除用户 */
export const deleteUser = (data?: object) => {
  return http.request2<Result>("post", { data });
};

/** 系统管理-用户管理-添加用户 */
export const addUser = (data?: object) => {
  return http.request2<Result>("post", { data });
};

/** 系统管理-用户管理-获取所有角色列表 */
export const getAllRoleList = () => {
  return http.request<Result>("get", "/list-all-role");
};

/** 系统管理-用户管理-根据userId，获取对应角色id列表（userId：用户id） */
export const getRoleIds = (data?: object) => {
  return http.request<Result>("post", "/list-role-ids", { data });
};

/** 获取系统管理-角色管理列表 */
export const getRoleList = (data?: object) => {
  return http.request<ResultTable>("post", "/role", { data });
};

/** 获取系统管理-菜单管理列表 */
export const getMenuList = (data?: object) => {
  return http.request<Result>("post", "/menu", { data });
};

/** 获取系统管理-部门管理列表 */
export const getDeptList = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 系统管理-部门管理-修改部门信息 */
export const updateDept = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 系统管理-部门管理-删除部门 */
export const deleteDept = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 系统管理-部门管理-添加部门 */
export const addDept = (data?: object) => {
  return http.request2<Result>("post", { data });
};

/** 获取系统监控-在线用户列表 */
export const getOnlineLogsList = (data?: object) => {
  return http.request<ResultTable>("post", "/online-logs", { data });
};

/** 获取系统监控-登录日志列表 */
export const getLoginLogsList = (data?: object) => {
  return http.request<ResultTable>("post", "/login-logs", { data });
};

/** 获取系统监控-操作日志列表 */
export const getOperationLogsList = (data?: object) => {
  return http.request<ResultTable>("post", "/operation-logs", { data });
};

/** 获取系统监控-系统日志列表 */
export const getSystemLogsList = (data?: object) => {
  return http.request<ResultTable>("post", "/system-logs", { data });
};

/** 获取系统监控-系统日志-根据 id 查日志详情 */
export const getSystemLogsDetail = (data?: object) => {
  return http.request<Result>("post", "/system-logs-detail", { data });
};

/** 获取角色管理-权限-菜单权限 */
export const getRoleMenu = (data?: object) => {
  return http.request<Result>("post", "/role-menu", { data });
};

/** 获取角色管理-权限-菜单权限-根据角色 id 查对应菜单 */
export const getRoleMenuIds = (data?: object) => {
  return http.request<Result>("post", "/role-menu-ids", { data });
};

/** 设备管理-终端管理-获取终端列表 */
export const getTERMINALList = (data?: object) => {
  return http.request2<Result>("post", { data });
};

/** 设备管理-终端管理-获取终端在线列表*/
export const getTERMINALONLINE = (data?: object) => {
  return http.request2<Result>("post", { data });
};

/** 设备管理-终端管理-修改终端信息 */
export const updateTERMINAL = (data?: object) => {
  return http.request2<Result>("post", { data });
};

/** 设备管理-终端管理-删除终端 */
export const deleteTERMINAL = (data?: object) => {
  return http.request2<Result>("post", { data });
};

/** 设备管理-终端管理-添加终端 */
export const addTERMINAL = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 设备管理-终端管理-终端增加测量点 */
export const ADDPOSITION = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 设备管理-终端管理-终端删除测量点 */
export const DELETEPOSITION = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 设备管理-终端管理-终端修改测量点 */
export const UPDATEPOSITION = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 设备管理-终端管理-获取终端测量点列表 */
export const GETPOSITIONLIST = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 设备管理-终端管理-获取终端测量点详情 */
export const GETASSETBYID = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 设备管理-获取协议类型 */
export const getProtocolType = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 设备管理-参数设置 */
export const getParameterSetting = (data?: object) => {
  return http.request2<ResultCOM>("post", { data });
};
/** 设备管理-参数设置-下发参数状态查询 */
export const GET_TERM_RESULT = (data?: object) => {
  return http.request2<ResultStatus>("post", { data });
};
/** 设备管理-参数设置-取消下发参数 */
export const CANCLECOMMUNICATION = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 资产管理-获取资产列表 */
export const getAssetList = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 资产管理-修改资产信息 */
export const updateAsset = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 资产管理-删除资产 */
export const deleteAsset = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 资产管理-添加资产 */
export const addAsset = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 查询数据- 实时量*/
export const REPORTPOWERINFO = (data?: object) => {
  return http.request2<Result>("post", { data });
};
/** 查询数据- 终端状态*/
export const REPORTWARNINGSTATE = (data?: object) => {
  return http.request2<Result>("post", { data });
};
