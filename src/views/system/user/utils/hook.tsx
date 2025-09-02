import "./reset.css";
import editForm from "../form/index.vue";
// import { zxcvbn } from "@zxcvbn-ts/core";
import { handleTree } from "@/utils/tree";
import { message } from "@/utils/message";
// import { usePublicHooks } from "../../hooks";
import { addDialog } from "@/components/ReDialog";
import type { PaginationProps } from "@pureadmin/table";
import { cloneDeep } from "@pureadmin/utils";
import type { FormItemProps } from "../utils/types";
import { addUser, updateUser, deleteUser } from "@/api/system";
import { useUserStoreHook } from "@/store/modules/user";
import {
  getKeyList,
  // isAllEmpty,
  // hideTextAtIndex,
  deviceDetection
} from "@pureadmin/utils";
import {
  // getRoleIds,
  getDeptList,
  getUserList
} from "@/api/system";

import {
  type Ref,
  h,
  ref,
  // toRaw,
  // watch,
  computed,
  reactive,
  onMounted
} from "vue";

export function useUser(tableRef: Ref, treeRef: Ref) {
  const form = reactive({
    // 左侧部门树的id
    LEVELID: "",
    username: "",
    // phone: "",
    STATUS: ""
  });
  const formRef = ref();
  const dataList = ref([]);
  const loading = ref(true);
  // const switchLoadMap = ref({});
  // const { switchStyle } = usePublicHooks();
  const higherDeptOptions = ref();
  const treeData = ref([]);
  const treeLoading = ref(true);
  const selectedNum = ref(0);
  const pagination = reactive<PaginationProps>({
    total: 0,
    pageSize: 10,
    currentPage: 1,
    background: true
  });
  const columns: TableColumnList = [
    {
      label: "勾选列", // 如果需要表格多选，此处label必须设置
      type: "selection",
      fixed: "left",
      reserveSelection: true // 数据刷新后保留选项
    },
    {
      label: "用户编号",
      prop: "UID",
      width: 90
    },
    {
      label: "姓名",
      prop: "UREALNAME",
      minWidth: 130
    },
    {
      label: "用户名",
      prop: "UNAME",
      minWidth: 130
    },
    {
      label: "用户权限",
      prop: "UDWID",
      minWidth: 90,
      cellRenderer: ({ row, props }) => (
        <el-tag
          size={props.size}
          type={row.UDWID === "1" ? "danger" : null}
          effect="plain"
        >
          {row.UDWID === "1" ? "运维人员" : "普通人员"}
        </el-tag>
      )
    },
    {
      label: "所属单位",
      prop: "LEVELNAME",
      minWidth: 90
    },
    // {
    //   label: "手机号码",
    //   prop: "phone",
    //   minWidth: 90,
    //   formatter: ({ phone }) => hideTextAtIndex(phone, { start: 3, end: 6 })
    // },
    {
      label: "状态",
      prop: "STATUS",
      minWidth: 90,
      cellRenderer: ({ row, props }) => (
        <el-tag size={props.size} type={row.STATUS === 1 ? "success" : "info"}>
          {row.STATUS === 1 ? "启用" : "停用"}
        </el-tag>
      )
    },
    // {
    //   label: "创建时间",
    //   minWidth: 90,
    //   prop: "createTime",
    //   formatter: ({ createTime }) =>
    //     dayjs(createTime).format("YYYY-MM-DD HH:mm:ss")
    // },
    {
      label: "操作",
      fixed: "right",
      width: 180,
      slot: "operation"
    }
  ];
  const buttonClass = computed(() => {
    return [
      "h-[20px]!",
      "reset-margin",
      "text-gray-500!",
      "dark:text-white!",
      "dark:hover:text-primary!"
    ];
  });

  const roleOptions = ref([]);

  function handleUpdate(row) {
    console.log(row);
  }

  async function handleDelete(row) {
    const res = await deleteUser({
      CMD: "DELETEUSER",
      UNAME: row.UNAME,
      UID: row.UID
    });
    if (res.CMDRST === "0") {
      message(`已删除用户名为${row.UNAME}的这条数据`, { type: "success" });
      onSearch();
    } else {
      message("删除失败", { type: "error" });
    }
  }

  function handleSizeChange(val: number) {
    console.log(`${val} items per page`);
  }

  function handleCurrentChange(val: number) {
    console.log(`current page: ${val}`);
  }

  /** 当CheckBox选择项发生变化时会触发该事件 */
  function handleSelectionChange(val) {
    selectedNum.value = val.length;
    // 重置表格高度
    tableRef.value.setAdaptive();
  }

  /** 取消选择 */
  function onSelectionCancel() {
    selectedNum.value = 0;
    // 用于多选表格，清空用户的选择
    tableRef.value.getTableRef().clearSelection();
  }

  /** 批量删除 */
  async function onbatchDel() {
    // 获取当前选中的行
    const curSelected = tableRef.value.getTableRef().getSelectionRows();
    if (!curSelected.length) {
      message("请先选择要删除的用户", { type: "warning" });
      return;
    }
    // 并发删除
    const results = await Promise.all(
      curSelected.map(row => {
        return deleteUser({ CMD: "DELETEUSER", UNAME: row.UNAME });
      })
    );
    interface DeleteUserResult {
      CMDRST: string;
      [key: string]: any;
    }

    interface UserRow {
      UNAME: string;
      [key: string]: any;
    }

    const successList: UserRow[] = curSelected.filter(
      (_: UserRow, idx: number) =>
        (results[idx] as DeleteUserResult).CMDRST === "0"
    );
    interface FailUserRow {
      UNAME: string;
      [key: string]: any;
    }
    const failList: FailUserRow[] = curSelected.filter(
      (_: FailUserRow, idx: number) =>
        (results[idx] as DeleteUserResult).CMDRST !== "0"
    );

    if (successList.length) {
      message(`已删除用户名为 ${getKeyList(successList, "UNAME")} 的数据`, {
        type: "success"
      });
    }
    if (failList.length) {
      message(`删除失败用户名为 ${getKeyList(failList, "UNAME")} 的数据`, {
        type: "error"
      });
    }
    tableRef.value.getTableRef().clearSelection();
    onSearch();
  }

  async function onSearch() {
    loading.value = true;
    const res = await getUserList({
      CMD: "GETUSERLIST"
    });
    const data = res?.DATA;
    let list = Array.isArray(data)
      ? data.map(item => ({
          ...item,
          SORT: Number(item.SORT),
          STATUS: Number(item.STATUS)
        }))
      : [];

    // 前端过滤
    if (form.username && form.username.trim()) {
      list = list.filter(item => item.UNAME?.includes(form.username.trim()));
    }
    if (form.STATUS && form.STATUS !== "") {
      list = list.filter(item => String(item.STATUS) === String(form.STATUS));
    }
    // 其他条件同理

    dataList.value = list;
    setTimeout(() => {
      loading.value = false;
    }, 500);
  }

  const resetForm = formEl => {
    if (!formEl) return;
    formEl.resetFields();
    form.LEVELID = "";
    treeRef.value.onTreeReset();
    onSearch();
  };

  function onTreeSelect({ id, selected }) {
    form.LEVELID = selected ? id : "";
    onSearch();
  }

  // function formatHigherDeptOptions(treeList) {
  //   // 根据返回数据的status字段值判断追加是否禁用disabled字段，返回处理后的树结构，用于上级部门级联选择器的展示（实际开发中也是如此，不可能前端需要的每个字段后端都会返回，这时需要前端自行根据后端返回的某些字段做逻辑处理）
  //   if (!treeList || !treeList.length) return;
  //   const newTreeList = [];
  //   for (let i = 0; i < treeList.length; i++) {
  //     treeList[i].disabled = treeList[i].STATUS === 0 ? true : false;
  //     formatHigherDeptOptions(treeList[i].children);
  //     newTreeList.push(treeList[i]);
  //   }
  //   return newTreeList;
  // }

  function openDialog(title = "新增", row?: FormItemProps) {
    addDialog({
      title: `${title}用户`,
      props: {
        formInline: {
          ...(row ? cloneDeep(row) : {}),
          title,
          higherDeptOptions: cloneDeep(higherDeptOptions.value)
        }
      },
      width: "46%",
      draggable: true,
      fullscreen: deviceDetection(),
      fullscreenIcon: true,
      closeOnClickModal: false,
      contentRenderer: () =>
        h(editForm, {
          ref: formRef,
          formInline: {
            ...(row ? cloneDeep(row) : {}),
            title,
            higherDeptOptions: cloneDeep(higherDeptOptions.value)
          }
        }),
      beforeSure: (done, {}) => {
        const FormRef = formRef.value.getRef();
        // const curData = options.props.formInline as FormItemProps;
        const curData = formRef.value.newFormInline;
        function chores() {
          message(`您${title}了用户名称为${curData.UNAME}的这条数据`, {
            type: "success"
          });
          done();
          onSearch();
        }
        FormRef.validate(async valid => {
          if (valid) {
            if (title === "新增") {
              const sendData = {
                CMD: "ADDUSER",
                UREALNAME: curData.UREALNAME,
                UNAME: curData.UNAME,
                UPASS: curData.UPASS,
                LEVELID: curData.LEVELID,
                IMEI: curData.IMEI,
                LEVELNAME: curData.LEVELNAME,
                UDWID: curData.UDWID,
                STATUS: String(curData.STATUS)
              };
              const res = await addUser(sendData);
              if (res.CMDRST === "0") {
                chores();
              } else {
                message("新增失败", { type: "error" });
              }
            } else {
              const sendData = {
                CMD: "UPDATEUSER",
                UID: curData.UID,
                UNAME: curData.UNAME,
                UPASS: curData.UPASS,
                IMEI: curData.IMEI,
                LEVELID: curData.LEVELID,
                LEVELNAME: curData.LEVELNAME,
                UDWID: curData.UDWID,
                STATUS: String(curData.STATUS)
              };
              const res = await updateUser(sendData);
              if (res.CMDRST === "0") {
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

  onMounted(async () => {
    treeLoading.value = true;
    onSearch();

    const username = useUserStoreHook()?.username;
    // 归属部门
    const { DATA } = await getDeptList({
      CMD: "GETDEPTLIST",
      UNAME: username
    });
    higherDeptOptions.value = handleTree(DATA);
    treeData.value = handleTree(DATA);
    treeLoading.value = false;

    // 角色列表
    roleOptions.value = [
      { label: "普通人员", value: "0" },
      { label: "运维人员", value: "1" },
      { label: "超级管理员", value: "3" }
    ];

    // console.log("treeData", JSON.stringify(treeData.value, null, 2));
  });

  return {
    form,
    loading,
    columns,
    dataList,
    treeData,
    treeLoading,
    selectedNum,
    pagination,
    buttonClass,
    deviceDetection,
    onSearch,
    resetForm,
    onbatchDel,
    openDialog,
    onTreeSelect,
    handleUpdate,
    handleDelete,
    handleSizeChange,
    onSelectionCancel,
    handleCurrentChange,
    handleSelectionChange
  };
}
