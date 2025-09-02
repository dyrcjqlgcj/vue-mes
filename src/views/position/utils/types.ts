interface FormItemProps {
  SYSID: string;
  higherDeptOptions: Record<string, unknown>[];
  REGIONCODE: string;
  TERMINALCODE: string;
  TERMINALNAME: string;
  TERMINALADDR: string;
  LONGITUDE: string;
  LATITUDE: string;
  PROTOCOLID: string;
  LEVELID: string;
  LEVELNAME: string;
  NOTE: string;
}

interface FormProps {
  formInline: FormItemProps;
}

export type { FormItemProps, FormProps };
