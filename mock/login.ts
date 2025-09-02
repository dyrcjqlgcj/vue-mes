// 根据角色动态生成路由
import { defineFakeRoute } from "vite-plugin-fake-server/client";

export default defineFakeRoute([
  {
    url: "/login",
    method: "post",
    response: ({ body }) => {
      if (body.UNAME === "admin") {
        return {
          CMDRST: "0",
          DATA: {
            //avatar: "https://avatars.githubusercontent.com/u/44761321",
            UNAME: "admin",
            UREALNAME: "小铭",
            UDWID: "3",
            levelID: "8001",
            IMEI: "123456789012345678"
            // URIGHT: "1"
            // accessToken: "eyJhbGciOiJIUzUxMiJ9.admin",
            // refreshToken: "eyJhbGciOiJIUzUxMiJ9.adminRefresh",
            // expires: "2030/10/30 00:00:00"
          }
        };
      } else {
        return {
          CMDRST: "0",
          DATA: {
            //avatar: "https://avatars.githubusercontent.com/u/52823142",
            UNAME: "common",
            UREALNAME: "小林",
            UDWID: "1",
            levelID: "8001",
            IMEI: "123456789012345678"
            // URIGHT: "1"
            // permissions: ["permission:btn:add", "permission:btn:edit"]
            // accessToken: "eyJhbGciOiJIUzUxMiJ9.common",
            // refreshToken: "eyJhbGciOiJIUzUxMiJ9.commonRefresh",
            // expires: "2030/10/30 00:00:00"
          }
        };
      }
    }
  }
]);
