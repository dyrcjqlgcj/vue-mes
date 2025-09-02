import { $t } from "@/plugins/i18n";
import { query } from "@/router/enums";

export default {
  path: "/query",
  redirect: "/query/index",
  meta: {
    icon: "ri/list-check",
    title: $t("menus.query"),
    // showLink: false,
    rank: query
  },
  children: [
    {
      path: "/query/index",
      name: "query",
      component: () => import("@/views/query/index.vue"),
      meta: {
        title: $t("menus.query")
      }
    }
  ]
} satisfies RouteConfigsTable;
