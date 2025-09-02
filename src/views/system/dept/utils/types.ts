interface FormItemProps {
  higherDeptOptions: Record<string, unknown>[];
  PARENTID: string;
  LEVELNAME: string;
  LEVELID: string;
  SORT: number;
  STATUS: number;
}
interface FormProps {
  formInline: FormItemProps;
}

export type { FormItemProps, FormProps };
