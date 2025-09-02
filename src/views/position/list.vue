<script setup lang="ts">
import { ref, onMounted, h } from "vue";
import { useRouter } from "vue-router";
import { GETPOSITIONLIST, DELETEPOSITION, updateAsset } from "@/api/system";
import { ElMessage } from "element-plus";
import { useUserStoreHook } from "@/store/modules/user";
import { addDialog } from "@/components/ReDialog";
import listedit from "./listedit.vue";

const props = defineProps<{
  TERMINALSYSID: string;
  TERMINALID: string;
}>();
const ownedAssets = ref<any[]>([]);
const username = useUserStoreHook()?.username;
const router = useRouter();

onMounted(async () => {
  await fetchOwnedAssets();
});

async function fetchOwnedAssets() {
  const ownRes = await GETPOSITIONLIST({
    CMD: "GETPOSITIONLIST",
    UNAME: username,
    TERMINALSYSID: props.TERMINALSYSID,
    TERMINALID: props.TERMINALID // 传递终端ID
  });
  ownedAssets.value = ownRes.DATA || [];
}

function handleAdd() {
  addDialog({
    title: "添加测量点",
    width: "60%",
    draggable: true,
    closeOnClickModal: false,
    props: {
      TERMINALSYSID: props.TERMINALSYSID,
      TERMINALID: props.TERMINALID, // 传递终端ID
      onSuccess: fetchOwnedAssets
    },
    contentRenderer: () =>
      h(listedit, {
        TERMINALSYSID: props.TERMINALSYSID,
        onSuccess: fetchOwnedAssets // 添加/修改成功后刷新列表
      })
  });
}

function handleEdit(row) {
  addDialog({
    title: "修改测量点",
    width: "60%",
    draggable: true,
    closeOnClickModal: false,
    props: {
      TERMINALSYSID: props.TERMINALSYSID,
      TERMINALID: props.TERMINALID, // 传递终端ID
      POSSYSID: row.POSSYSID,
      POSINDEX: row.POSINDEX,
      POSTYPEID: row.POSTYPEID,
      POS485ADDR: row.POS485ADDR,
      POSNETADDR: row.POSNETADDR,
      DBID: row.DBID, // 资产ID
      DF1: row.DF1,
      DF2: row.DF2,
      DF3: row.DF3,
      DF4: row.DF4,
      DF5: row.DF5,
      DF6: row.DF6,
      DF7: row.DF7,
      DF8: row.DF8,
      DF9: row.DF9,
      DF10: row.DF10,
      DF11: row.DF11,
      DF12: row.DF12,
      DF13: row.DF13,
      DF14: row.DF14,
      DF15: row.DF15,
      DF16: row.DF16,
      DF17: row.DF17,
      DF18: row.DF18,
      DF19: row.DF19,
      DF20: row.DF20
    },
    contentRenderer: () =>
      h(listedit, {
        TERMINALSYSID: props.TERMINALSYSID,
        POSSYSID: row.POSSYSID,
        POSINDEX: row.POSINDEX,
        POSTYPEID: row.POSTYPEID,
        POS485ADDR: row.POS485ADDR,
        POSNETADDR: row.POSNETADDR,
        onSuccess: fetchOwnedAssets // 修改成功后刷新列表
      })
  });
}

async function handleDelete(row) {
  const res = await DELETEPOSITION({
    CMD: "DELETEPOSITION",
    POSSYSID: row.POSSYSID,
    UNAME: username
  });
  if (res.CMDRST === "0") {
    ElMessage.success("删除成功");
    ownedAssets.value = ownedAssets.value.filter(
      item => item.POSSYSID !== row.POSSYSID
    );
  } else {
    ElMessage.error("删除失败：" + res.ERRMSG);
    return;
  }

  await updateAsset({
    CMD: "UPDATEASSET",
    DBID: row.POSTYPEID, // 资产ID
    DF1: row.DF1, // 设备ID
    DF2: row.DF2,
    DF3: row.DF3,
    DF4: row.DF4,
    DF5: row.DF5,
    DF6: "0", // 0=未安装
    DF7: row.DF7,
    DF8: row.DF8,
    DF9: row.DF9,
    DF10: "",
    DF11: "",
    DF12: row.DF12,
    DF13: row.DF13,
    DF14: row.DF14,
    DF15: row.DF15,
    DF16: row.DF16,
    DF17: row.DF17,
    DF18: row.DF18,
    DF19: row.DF19,
    DF20: row.DF20,
    UNAME: username
  });
}
</script>

<template>
  <el-button type="primary" class="mb-2" @click="handleAdd">
    添加测量点
  </el-button>
  <el-table :data="ownedAssets" row-key="POSSYSID" border height="400">
    <el-table-column prop="POSINDEX" label="测量点编号" />
    <el-table-column prop="DF1" label="设备ID" />
    <el-table-column prop="DF2" label="设备名称" />
    <el-table-column prop="DF3" label="设备型号" />
    <el-table-column prop="DF5" label="设备品牌" />
    <el-table-column prop="DF4" label="设备类型" />
    <el-table-column prop="POS485ADDR" label="485地址" />
    <el-table-column prop="POSNETADDR" label="网络地址" />
    <el-table-column prop="DF7" label="购置时间" />
    <el-table-column label="操作" width="140">
      <template #default="{ row }">
        <el-button type="primary" size="small" @click="handleEdit(row)">
          修改
        </el-button>
        <el-button type="danger" size="small" @click="handleDelete(row)">
          删除
        </el-button>
      </template>
    </el-table-column>
  </el-table>
</template>
