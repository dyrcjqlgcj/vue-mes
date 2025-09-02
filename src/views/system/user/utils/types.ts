interface FormItemProps {
  UID?: string | number;
  /** 用于判断是`新增`还是`修改` */
  title: string;
  higherDeptOptions: Record<string, unknown>[];
  UREALNAME: string;
  UNAME: string;
  UPASS: string;
  IMEI: string | number;
  STATUS: string | number;
  UDWID: string;
  LEVELNAME: string;
  LEVELID: string;
  PARENTID: string | number;
}
interface FormProps {
  formInline: FormItemProps;
}

interface RoleFormItemProps {
  username: string;
  realname: string;
  /** 角色列表 */
  roleOptions: any[];
  /** 选中的角色列表 */
  ids: Record<number, unknown>[];
}
interface RoleFormProps {
  formInline: RoleFormItemProps;
}

export type { FormItemProps, FormProps, RoleFormItemProps, RoleFormProps };
