import Cookies from "js-cookie";
import { useUserStoreHook } from "@/store/modules/user";
import { storageLocal, isString, isIncludeAllChildren } from "@pureadmin/utils";

export interface DataInfo<T> {
  /** token */
  accessToken: string;
  /** `accessToken`的过期时间（时间戳） */
  expires: T;
  /** 用于调用刷新accessToken的接口时所需的token */
  refreshToken: string;
  /** 头像 */
  avatar?: string;
  /** 用户名 */
  UNAME?: string;
  /** 昵称 */
  UREALNAME?: string;
  /** 当前登录用户的角色 */
  UDWID?: Array<string>;
  /** 当前登录用户的按钮级别权限 */
  URIGHT?: Array<string>;
  /** 单位级别 */
  LEVELID?: string;
  /** 单位名称 */
  LEVELNAME?: string;
  /** 手机号 */
  IMEI?: string;
  /**
   * 唯一标识
   */
  SESSIONID?: string;
}

export const userKey = "user-info";
export const TokenKey = "authorized-token";
/**
 * 通过`multiple-tabs`是否在`cookie`中，判断用户是否已经登录系统，
 * 从而支持多标签页打开已经登录的系统后无需再登录。
 * 浏览器完全关闭后`multiple-tabs`将自动从`cookie`中销毁，
 * 再次打开浏览器需要重新登录系统
 * */
export const multipleTabsKey = "multiple-tabs";

/** 获取`token` */
export function getToken(): DataInfo<number> {
  // 此处与`TokenKey`相同，此写法解决初始化时`Cookies`中不存在`TokenKey`报错
  return Cookies.get(TokenKey)
    ? JSON.parse(Cookies.get(TokenKey))
    : storageLocal().getItem(userKey);
}

/**
 * @description 设置`token`以及一些必要信息并采用无感刷新`token`方案
 * 无感刷新：后端返回`accessToken`（访问接口使用的`token`）、`refreshToken`（用于调用刷新`accessToken`的接口时所需的`token`，`refreshToken`的过期时间（比如30天）应大于`accessToken`的过期时间（比如2小时））、`expires`（`accessToken`的过期时间）
 * 将`accessToken`、`expires`、`refreshToken`这三条信息放在key值为authorized-token的cookie里（过期自动销毁）
 * 将`avatar`、`username`、`realname`、`roles`、`permissions`、`refreshToken`、`expires`这七条信息放在key值为`user-info`的localStorage里（利用`multipleTabsKey`当浏览器完全关闭后自动销毁）
 */
export function setToken(data: DataInfo<Date>) {
  let expires = 0;
  const { accessToken, refreshToken } = data;
  const { isRemembered, loginDay } = useUserStoreHook();
  expires = new Date(data.expires).getTime(); // 如果后端直接设置时间戳，将此处代码改为expires = data.expires，然后把上面的DataInfo<Date>改成DataInfo<number>即可
  const cookieString = JSON.stringify({ accessToken, expires, refreshToken });

  expires > 0
    ? Cookies.set(TokenKey, cookieString, {
        expires: (expires - Date.now()) / 86400000
      })
    : Cookies.set(TokenKey, cookieString);

  Cookies.set(
    multipleTabsKey,
    "true",
    isRemembered
      ? {
          expires: loginDay
        }
      : {}
  );

  function setUserKey({
    avatar,
    UNAME,
    UREALNAME,
    UDWID,
    URIGHT,
    LEVELID,
    LEVELNAME,
    SESSIONID,
    IMEI
  }) {
    useUserStoreHook().SET_AVATAR(avatar);
    useUserStoreHook().SET_USERNAME(UNAME);
    useUserStoreHook().SET_NICKNAME(UREALNAME);
    useUserStoreHook().SET_ROLES(UDWID);
    useUserStoreHook().SET_PERMS(URIGHT);
    useUserStoreHook().SET_UNITLEVEL(LEVELID);
    useUserStoreHook().SET_VERIFYCODE(LEVELNAME);
    useUserStoreHook().SET_SESSIONID(SESSIONID);
    useUserStoreHook().SET_IMEI(IMEI);
    storageLocal().setItem(userKey, {
      refreshToken,
      expires,
      avatar,
      UNAME,
      UREALNAME,
      UDWID,
      URIGHT,
      LEVELID,
      LEVELNAME,
      SESSIONID,
      IMEI
    });
  }

  if (data.UNAME && data.UDWID) {
    const { UNAME, UDWID } = data;
    setUserKey({
      avatar: data?.avatar ?? "",
      UNAME,
      UREALNAME: data?.UREALNAME ?? "",
      UDWID,
      URIGHT: data?.URIGHT ?? [],
      LEVELID: data?.LEVELID ?? "",
      LEVELNAME: data?.LEVELNAME ?? "",
      SESSIONID: data?.SESSIONID ?? "",
      IMEI: data?.IMEI ?? ""
    });
  } else {
    const avatar =
      storageLocal().getItem<DataInfo<number>>(userKey)?.avatar ?? "";
    const UNAME =
      storageLocal().getItem<DataInfo<number>>(userKey)?.UNAME ?? "";
    const UREALNAME =
      storageLocal().getItem<DataInfo<number>>(userKey)?.UREALNAME ?? "";
    const UDWID =
      storageLocal().getItem<DataInfo<number>>(userKey)?.UDWID ?? [];
    const URIGHT =
      storageLocal().getItem<DataInfo<number>>(userKey)?.URIGHT ?? [];
    const LEVELID =
      storageLocal().getItem<DataInfo<number>>(userKey)?.LEVELID ?? "";
    const LEVELNAME =
      storageLocal().getItem<DataInfo<number>>(userKey)?.LEVELNAME ?? "";
    const SESSIONID =
      storageLocal().getItem<DataInfo<number>>(userKey)?.SESSIONID ?? "";
    const IMEI = storageLocal().getItem<DataInfo<number>>(userKey)?.IMEI ?? "";
    setUserKey({
      avatar,
      UNAME,
      UREALNAME,
      UDWID,
      URIGHT,
      LEVELID,
      LEVELNAME,
      SESSIONID,
      IMEI
    });
  }
}

/** 删除`token`以及key值为`user-info`的localStorage信息 */
export function removeToken() {
  Cookies.remove(TokenKey);
  Cookies.remove(multipleTabsKey);
  storageLocal().removeItem(userKey);
}

/** 格式化token（jwt格式） */
export const formatToken = (token: string): string => {
  return "Bearer " + token;
};

/** 是否有按钮级别的权限（根据登录接口返回的`permissions`字段进行判断）*/
export const hasPerms = (value: string | Array<string>): boolean => {
  if (!value) return false;
  const allPerms = "*:*:*";
  const { permissions } = useUserStoreHook();
  if (!permissions) return false;
  if (permissions.length === 1 && permissions[0] === allPerms) return true;
  const isAuths = isString(value)
    ? permissions.includes(value)
    : isIncludeAllChildren(value, permissions);
  return isAuths ? true : false;
};
