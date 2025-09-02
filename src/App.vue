<template>
  <el-config-provider :locale="currentLocale">
    <router-view />
    <ReDialog />
    <ReDrawer />
  </el-config-provider>
</template>

<script lang="ts">
import { defineComponent, onMounted, onBeforeUnmount } from "vue";
import { checkVersion } from "version-rocket";
import { ElConfigProvider } from "element-plus";
import { ReDialog } from "@/components/ReDialog";
import { ReDrawer } from "@/components/ReDrawer";
import en from "element-plus/es/locale/lang/en";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import plusEn from "plus-pro-components/es/locale/lang/en";
import plusZhCn from "plus-pro-components/es/locale/lang/zh-cn";
import { createWebSocket } from "@/websocket/websocket";

let ws: WebSocket | null = null;
let heartbeatTimer: any = null;

function startHeartbeat() {
  heartbeatTimer = setInterval(() => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "ping" }));
    }
  }, 30000); // 每30秒发一次
}

function stopHeartbeat() {
  if (heartbeatTimer) clearInterval(heartbeatTimer);
}

export default defineComponent({
  name: "app",
  components: {
    ElConfigProvider,
    ReDialog,
    ReDrawer
  },
  setup() {
    onMounted(() => {
      ws = createWebSocket("ws://114.55.253.105:8580", {
        // onOpen: () => ws?.send("Hello Server!"),
        onMessage: msg => {
          console.log("Server response:", msg);
          const data = JSON.parse(msg);
          if (data.CMD === "WARNINGSTATE") {
            const cacheKey = "TERMINAL_LIST_CACHE";
            const cacheStr = localStorage.getItem(cacheKey);
            if (cacheStr) {
              const cacheArr = JSON.parse(cacheStr);
              const idx = cacheArr.findIndex(
                (item: any) =>
                  String(item.TERMINALID) === String(data.TERMINALID)
              );
              if (idx > -1) cacheArr[idx].WARNINGSTATE = data.WARNINGSTATE;
              localStorage.setItem(cacheKey, JSON.stringify(cacheArr));
              window.dispatchEvent(new Event("warningStateUpdated"));
            }
          } else if (data.CMD === "ONLINE") {
            const cacheKey = "TERMINAL_LIST_CACHE";
            const cacheStr = localStorage.getItem(cacheKey);
            if (cacheStr) {
              const cacheArr = JSON.parse(cacheStr);
              const idx = cacheArr.findIndex(
                (item: any) =>
                  String(item.TERMINALID) === String(data.TERMINALID)
              );
              if (idx > -1) cacheArr[idx].ONLINESTATE = "1"; // 设为在线
              localStorage.setItem(cacheKey, JSON.stringify(cacheArr));
              window.dispatchEvent(new Event("onlineStateUpdated"));
            }
          } else if (data.CMD === "OFFLINE") {
            const cacheKey = "TERMINAL_LIST_CACHE";
            const cacheStr = localStorage.getItem(cacheKey);
            if (cacheStr) {
              const cacheArr = JSON.parse(cacheStr);
              const idx = cacheArr.findIndex(
                (item: any) =>
                  String(item.TERMINALID) === String(data.TERMINALID)
              );
              if (idx > -1) cacheArr[idx].ONLINESTATE = "0"; // 设为离线
              localStorage.setItem(cacheKey, JSON.stringify(cacheArr));
              window.dispatchEvent(new Event("onlineStateUpdated"));
            }
          } else if (data.CMD === "COMMUNICATION") {
            // console.log("COMMUNICATION:", data);
          } else {
            console.warn("Unknown message type:", data);
          }
        }
        // onClose: () => console.log("WebSocket closed"),
        // onError: err => console.error("WebSocket error", err)
      });
    });
    onBeforeUnmount(() => {
      ws?.close();
      ws = null;
    });
    return {};
  },
  computed: {
    currentLocale() {
      return this.$storage.locale?.locale === "zh"
        ? { ...zhCn, ...plusZhCn }
        : { ...en, ...plusEn };
    }
  },
  beforeCreate() {
    const { version, name: title } = __APP_INFO__.pkg;
    const { VITE_PUBLIC_PATH, MODE } = import.meta.env;
    // https://github.com/guMcrey/version-rocket/blob/main/README.zh-CN.md#api
    if (MODE === "production") {
      // 版本实时更新检测，只作用于线上环境
      checkVersion(
        // config
        {
          // 5分钟检测一次版本
          pollingTime: 300000,
          localPackageVersion: version,
          originVersionFileUrl: `${location.origin}${VITE_PUBLIC_PATH}version.json`
        },
        // options
        {
          title,
          description: "检测到新版本",
          buttonText: "立即更新"
        }
      );
    }
  }
});
</script>
