import { ref, reactive, onMounted, h } from "vue";
import { message } from "@/utils/message";
import { addDialog } from "@/components/ReDialog";
import editForm from "../form.vue";
import { handleTree } from "@/utils/tree";
import { useUserStoreHook } from "@/store/modules/user";
import type { FormItemProps } from "../utils/types";
import { cloneDeep } from "@pureadmin/utils";
import settingDialog from "../setting.vue";
import listDialog from "../list.vue";
import {
  getTERMINALList,
  addTERMINAL,
  updateTERMINAL,
  deleteTERMINAL,
  // getProtocolType,
  getDeptList
} from "@/api/system";

// Table column type
interface TableColumn {
  label: string;
  prop?: string;
  type?: string;
  width?: number;
  minWidth?: number;
  fixed?: string;
  slot?: string;
  reserveSelection?: boolean;
  formatter?: (row: any) => string;
}

// Device form type
interface DeviceForm {
  REGIONCODE: string;
  TERMINALCODE: string;
  LEVELNAME: string;
  LEVELID: string;
  ONLINESTATE: string;
  regionOptions: Array<{ label: string; value: string }>;
  levelOptions: Array<{ label: string; value: string }>;
}

// Protocol option type
interface ProtocolOption {
  label: string;
  value: string;
}

// Dept option type
interface DeptOption {
  label: string;
  value: string;
  disabled?: boolean;
  children?: DeptOption[];
}

// TableRef type
interface TableRef {
  value: {
    getTableRef: () => {
      clearSelection: () => void;
      getSelectionRows: () => any[];
    };
  };
}

// Selection change type
type SelectionChange = (val: any[]) => void;

// Main hook return type
import type { Ref } from "vue";

interface UseDeviceReturn {
  form: DeviceForm;
  loading: Ref<boolean>;
  columns: TableColumn[];
  dataList: Ref<any[]>;
  protocolOptions: Ref<ProtocolOption[]>;
  deptOptions: Ref<DeptOption[]>;
  onSearch: () => Promise<void>;
  fetchTerminalList: () => Promise<void>;
  resetForm: (formEl: any) => void;
  openDialog: (title?: string, row?: FormItemProps) => void;
  handleUpdate: (row: any) => void;
  handleDelete: (row: any) => Promise<void>;
  handleSelectionChange: SelectionChange;
  selectedNum: Ref<number>;
  onSelectionCancel: () => void;
  onbatchDel: () => Promise<void>;
  openConfigListDialog: (row: any) => void;
  openSettingDialog: (row: any) => void;
}

export function useDevice(tableRef: TableRef): UseDeviceReturn {
  // 搜索表单
  const form = reactive<DeviceForm>({
    REGIONCODE: "",
    TERMINALCODE: "",
    LEVELNAME: "",
    LEVELID: "",
    ONLINESTATE: "",
    regionOptions: [],
    levelOptions: []
  });

  const loading = ref(false);
  const dataList = ref<any[]>([]);
  const formRef = ref<any>();
  const allData = ref<any[]>([]);
  const selectedNum = ref(0);
  const higherDeptOptions = ref();
  const treeData = ref([]);
  const treeLoading = ref(true);

  // 协议版本下拉数据
  const protocolOptions = ref<ProtocolOption[]>([]);
  // 隶属单位下拉数据
  const deptOptions = ref<DeptOption[]>([]);

  // 表格列
  const columns: TableColumn[] = [
    {
      label: "勾选列", // 如果需要表格多选，此处label必须设置
      type: "selection",
      fixed: "left",
      reserveSelection: true // 数据刷新后保留选项
    },
    { label: "行号", type: "index", width: 60 },
    { label: "终端ID", prop: "TERMINALID", minWidth: 100 },
    { label: "行政区号", prop: "REGIONCODE", minWidth: 100 },
    { label: "终端编号", prop: "TERMINALCODE", minWidth: 100 },
    { label: "终端名称", prop: "TERMINALNAME", minWidth: 120 },
    { label: "终端地址", prop: "TERMINALADDR", minWidth: 180 },
    {
      label: "状态",
      prop: "ONLINESTATE",
      minWidth: 80,
      formatter: (row: any) => (row.ONLINESTATE === "1" ? "在线" : "离线")
    },
    { label: "经度", prop: "LONGITUDE", minWidth: 120 },
    { label: "纬度", prop: "LATITUDE", minWidth: 120 },
    { label: "协议版本", prop: "PROTOCOLID", minWidth: 100 },
    // { label: "单位ID", prop: "LEVELID", minWidth: 0 },
    // { label: "单位名称", prop: "LEVELNAME", minWidth: 100 },
    { label: "备注", prop: "NOTE", minWidth: 120 },
    { label: "操作", slot: "operation", fixed: "right", width: 350 }
  ];

  // 打开配置列表弹窗
  function openConfigListDialog(row: any): void {
    addDialog({
      title: "配置列表",
      width: "70%",
      draggable: true,
      closeOnClickModal: false,
      props: {
        TERMINALSYSID: row.SYSID,
        TERMINALID: row.TERMINALID
      },
      contentRenderer: () =>
        h(listDialog, {
          TERMINALSYSID: row.SYSID,
          TERMINALID: row.TERMINALID
        })
    });
  }

  // 打开参数设置弹窗（分块结构，setting.vue 内部分块实现）
  function openSettingDialog(row: any): void {
    addDialog({
      title: "参数设置",
      width: "70%",
      draggable: true,
      closeOnClickModal: false,
      props: {
        TERMINALID: row.TERMINALID
      },
      contentRenderer: () =>
        h(settingDialog, {
          TERMINALSYSID: row.SYSID,
          TERMINALID: row.TERMINALID,
          TERMINALADDR: row.TERMINALADDR,
          SETPARAM1: row.SETPARAM1,
          SETPARAM2: row.SETPARAM2,
          SETPARAM3: row.SETPARAM3,
          SETPARAM4: row.SETPARAM4,
          SETPARAM5: row.SETPARAM5,
          SETPARAM6: row.SETPARAM6,
          SETPARAM7: row.SETPARAM7,
          SETPARAM8: row.SETPARAM8
        })
    });
  }

  // function formatDeptOptions(treeList: any[]): DeptOption[] {
  //   if (!treeList || !treeList.length) return [];
  //   return treeList.map(item => {
  //     return {
  //       label: item.LEVELNAME,
  //       value: item.LEVELID,
  //       disabled: item.STATUS === 0,
  //       children: formatDeptOptions(item.children)
  //     };
  //   });
  // }

  // // 获取协议类型和部门数据
  // async function fetchOptions(): Promise<void> {
  //   await new Promise(resolve => setTimeout(resolve, 100));
  //   const username = useUserStoreHook()?.username;
  //   const deptRes = await getDeptList({ CMD: "GETDEPTLIST", UNAME: username });
  //   deptOptions.value = formatDeptOptions(cloneDeep(deptRes.DATA || []));
  // }

  // 获取表格数据
  async function onSearch(): Promise<void> {
    loading.value = true;
    try {
      let filtered = allData.value;

      filtered = filtered.map(item => {
        if (item.TERMINALID && item.TERMINALID.length > 4) {
          item.REGIONCODE = item.TERMINALID.slice(0, 4);
          item.TERMINALCODE = item.TERMINALID.slice(4);
        }
        return item;
      });

      if (form.REGIONCODE) {
        filtered = filtered.filter(item => item.REGIONCODE === form.REGIONCODE);
      }
      if (form.TERMINALCODE) {
        filtered = filtered.filter(item =>
          item.TERMINALCODE.includes(form.TERMINALCODE)
        );
      }
      if (form.LEVELID) {
        filtered = filtered.filter(item => item.LEVELID === form.LEVELID);
      }

      if (form.ONLINESTATE !== "") {
        filtered = filtered.filter(
          item =>
            (form.ONLINESTATE === "1" && item.ONLINESTATE === "1") ||
            (form.ONLINESTATE === "0" && item.ONLINESTATE !== "1")
        );
      }

      dataList.value = filtered;

      const regionSet = new Set<string>();
      const levelSet = new Map<string, string>();
      (allData.value || []).forEach(item => {
        if (item.REGIONCODE) regionSet.add(item.REGIONCODE);
        if (item.LEVELID && item.LEVELNAME) {
          levelSet.set(item.LEVELID, item.LEVELNAME);
        }
      });
      form.regionOptions = Array.from(regionSet).map(code => ({
        label: code,
        value: code
      }));
      form.levelOptions = Array.from(levelSet).map(([value, label]) => ({
        label,
        value
      }));
    } catch {
      message("获取数据失败", { type: "error" });
    }
    loading.value = false;

    const username = useUserStoreHook()?.username;
    // 归属部门
    const { DATA } = await getDeptList({
      CMD: "GETDEPTLIST",
      UNAME: username
    });
    higherDeptOptions.value = handleTree(DATA);
    treeData.value = handleTree(DATA);
    treeLoading.value = false;
  }

  // 重置
  function resetForm(formEl: any): void {
    if (!formEl) return;
    form.REGIONCODE = "";
    form.TERMINALCODE = "";
    form.LEVELID = "";
    onSearch();
  }

  // 新增/编辑弹窗
  function openDialog(title = "新增", row?: FormItemProps): void {
    addDialog({
      title: `${title}终端`,
      props: {
        formInline: {
          ...(row ? cloneDeep(row) : {}),
          higherDeptOptions: cloneDeep(higherDeptOptions.value)
        },
        protocolOptions: protocolOptions.value
      },
      width: "40%",
      draggable: true,
      closeOnClickModal: false,
      contentRenderer: () =>
        h(editForm, {
          ref: formRef,
          formInline: {
            ...(row ? cloneDeep(row) : {}),
            higherDeptOptions: cloneDeep(higherDeptOptions.value)
          },
          protocolOptions: protocolOptions.value
        }),
      beforeSure: (done: () => void, { options }: any) => {
        const FormRef = formRef.value.getRef();
        const curData = options.props.formInline as FormItemProps;
        function chores() {
          message(`您${title}了终端编号为${curData.TERMINALCODE}的这条数据`, {
            type: "success"
          });
          done();
          fetchTerminalList();
        }
        FormRef.validate(async (valid: boolean) => {
          if (valid) {
            const REGIONCODE: string = curData.REGIONCODE;
            let TERMINALCODE: string = curData.TERMINALCODE || "";
            if (TERMINALCODE.length < 4) {
              TERMINALCODE = TERMINALCODE.padStart(4, "0");
            }
            const TERMINALID: string = `${REGIONCODE}${TERMINALCODE}`;

            function findDeptName(
              options: DeptOption[],
              value: string
            ): string {
              for (const item of options) {
                if (item.value === value) return item.label;
                if (item.children) {
                  const found = findDeptName(item.children, value);
                  if (found) return found;
                }
              }
              return "";
            }
            const LEVELNAME = findDeptName(deptOptions.value, curData.LEVELID);

            const note = curData.NOTE !== undefined ? curData.NOTE : "";

            const username = useUserStoreHook()?.username;
            const sendData: any = {
              ...curData,
              TERMINALID: TERMINALID,
              LEVELNAME: LEVELNAME,
              UNAME: username,
              NOTE: note,
              CMD: title === "新增" ? "ADDTERMINAL" : "UPDATETERMINAL"
            };
            if (title === "修改" && curData.SYSID) {
              sendData.SYSID = curData.SYSID;
            }
            console.log(sendData);
            delete sendData.REGIONCODE;
            delete sendData.TERMINALCODE;
            if (title === "新增") {
              const res: { CMDRST: string } = await addTERMINAL(sendData);
              if (res.CMDRST === "0") {
                localStorage.removeItem("TERMINAL_LIST_CACHE");
                chores();
              } else {
                message("新增失败", { type: "error" });
              }
            } else {
              const res: { CMDRST: string } = await updateTERMINAL(sendData);
              if (res.CMDRST === "0") {
                const idx = allData.value.findIndex(
                  (item: any) => item.SYSID === sendData.SYSID
                );
                if (idx > -1)
                  allData.value[idx] = { ...allData.value[idx], ...sendData };
                localStorage.setItem(
                  "TERMINAL_LIST_CACHE",
                  JSON.stringify(allData.value)
                );
                chores();
              } else {
                message("修改失败", { type: "error" });
              }
            }
          }
        });
      }
    });
  }

  // 取消选择
  function onSelectionCancel(): void {
    selectedNum.value = 0;
    tableRef.value.getTableRef().clearSelection();
  }

  async function onbatchDel(): Promise<void> {
    const curSelected = tableRef.value.getTableRef().getSelectionRows();
    if (!curSelected.length) {
      message("请先选择要删除的终端", { type: "warning" });
      return;
    }
    const username = useUserStoreHook()?.username;
    const results = await Promise.all(
      curSelected.map((row: any) => {
        return deleteTERMINAL({
          CMD: "DELETETERMINAL",
          SYSID: row.SYSID,
          UNAME: username
        });
      })
    );
    interface DeleteUserResult {
      CMDRST: string;
      [key: string]: any;
    }

    interface UserRow {
      SYSID: string;
      TERMINALCODE?: string;
      [key: string]: any;
    }

    const successList: UserRow[] = curSelected.filter(
      (_: UserRow, idx: number) =>
        (results[idx] as DeleteUserResult).CMDRST === "0"
    );
    interface FailUserRow {
      SYSID: string;
      TERMINALCODE?: string;
      [key: string]: any;
    }
    const failList: FailUserRow[] = curSelected.filter(
      (_: FailUserRow, idx: number) =>
        (results[idx] as DeleteUserResult).CMDRST !== "0"
    );

    if (successList.length) {
      message(
        `已删除终端编号为 ${successList.map(i => i.TERMINALCODE).join(", ")} 的数据`,
        { type: "success" }
      );
      const successIds = successList.map(i => i.SYSID);
      allData.value = allData.value.filter(
        (item: any) => !successIds.includes(item.SYSID)
      );
      localStorage.setItem(
        "TERMINAL_LIST_CACHE",
        JSON.stringify(allData.value)
      );
    }
    if (failList.length) {
      message(
        `删除失败终端编号为 ${failList.map(i => i.TERMINALCODE).join(", ")} 的数据`,
        { type: "error" }
      );
    }
    tableRef.value.getTableRef().clearSelection();
    fetchTerminalList();
  }

  function handleUpdate(row: any): void {
    openDialog("修改", row);
  }

  async function handleDelete(row: any): Promise<void> {
    const username = useUserStoreHook()?.username;
    const res = await deleteTERMINAL({
      CMD: "DELETETERMINAL",
      SYSID: row.SYSID,
      UNAME: username
    });
    if (res.CMDRST === "0") {
      message(`您删除了终端编号为${row.TERMINALCODE}的这条数据`, {
        type: "success"
      });
      allData.value = allData.value.filter(
        (item: any) => item.SYSID !== row.SYSID
      );
      localStorage.setItem(
        "TERMINAL_LIST_CACHE",
        JSON.stringify(allData.value)
      );
      fetchTerminalList();
    } else {
      message("删除失败", { type: "error" });
    }
  }

  function handleSelectionChange(val: any[]): void {
    selectedNum.value = val.length;
  }

  onMounted(async () => {
    await fetchTerminalList();
    onSearch();
  });

  // 只在页面打开/刷新时调用
  async function fetchTerminalList(): Promise<void> {
    loading.value = true;
    try {
      const cacheKey = "TERMINAL_LIST_CACHE";
      const cacheStr = localStorage.getItem(cacheKey);
      if (cacheStr) {
        const cacheData = JSON.parse(cacheStr);
        allData.value = cacheData || [];
        // fetchOptions();
        loading.value = false;
        return;
      }

      const username = useUserStoreHook()?.username;
      const res = await getTERMINALList({
        CMD: "GETTERMINALLIST",
        UNAME: username
      });
      allData.value = res.DATA || [];
      localStorage.setItem(cacheKey, JSON.stringify(allData.value));
      // fetchOptions();
    } catch {
      message("获取数据失败", { type: "error" });
    }
    loading.value = false;
  }

  return {
    form,
    loading,
    columns,
    dataList,
    protocolOptions,
    deptOptions,
    onSearch,
    fetchTerminalList,
    resetForm,
    openDialog,
    handleUpdate,
    handleDelete,
    handleSelectionChange,
    selectedNum,
    onSelectionCancel,
    onbatchDel,
    openConfigListDialog,
    openSettingDialog
  };
}
