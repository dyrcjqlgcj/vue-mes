/**
 * WebSocket 通用通信工具
 * 用法示例：
 * import { createWebSocket } from "@/utils/websocket";
 * const ws = createWebSocket("ws://114.55.253.105:8580", {
 *   onOpen: () => ws.send("Hello Server!"),
 *   onMessage: (msg) => console.log(msg),
 *   onClose: () => console.log("连接关闭")
 * });
 */

export interface WebSocketOptions {
  onOpen?: () => void;
  onMessage?: (data: string) => void;
  onClose?: () => void;
  onError?: (err: Event) => void;
}

export function createWebSocket(
  url: string,
  options: WebSocketOptions = {}
): WebSocket {
  const ws = new WebSocket(url);

  ws.onopen = () => {
    options.onOpen && options.onOpen();
  };

  ws.onmessage = e => {
    options.onMessage && options.onMessage(e.data);
  };

  ws.onclose = () => {
    options.onClose && options.onClose();
  };

  ws.onerror = err => {
    options.onError && options.onError(err);
  };

  return ws;
}
