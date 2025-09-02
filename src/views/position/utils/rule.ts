import { reactive } from "vue";
import type { FormRules } from "element-plus";

/** 自定义表单规则校验 */
export const formRules = reactive(<FormRules>{
  REGIONCODE: [
    { required: true, message: "行政区号为必填项", trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (!/^\d{4}$/.test(value)) {
          callback(new Error("行政区号必须为4位数字"));
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ],
  TERMINALCODE: [
    {
      required: true,
      message: "测量点编号为必填项",
      trigger: "blur"
    }
  ],
  TERMINALNAME: [
    {
      required: true,
      message: "终端名称为必填项",
      trigger: "blur"
    }
  ],
  TERMINALADDR: [
    {
      required: true,
      message: "终端地址为必填项",
      trigger: "blur"
    }
  ],
  LONGITUDE: [
    {
      required: true,
      message: "经度为必填项",
      trigger: "blur"
    }
  ],
  LATITUDE: [
    {
      required: true,
      message: "纬度为必填项",
      trigger: "blur"
    }
  ],
  PROTOCOLID: [
    {
      required: true,
      message: "协议版本为必选项",
      trigger: "change"
    }
  ],
  LEVELID: [
    {
      required: true,
      message: "隶属单位为必选项",
      trigger: "change"
    }
  ]
  // 备注（note）不做必填校验
});
